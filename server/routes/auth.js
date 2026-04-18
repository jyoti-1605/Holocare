import { Router } from 'express';
import bcrypt from 'bcryptjs';
import Patient from '../models/Patient.js';
import Hospital from '../models/Hospital.js';
import OTP from '../models/OTP.js';
import { generateToken, verifyToken } from '../middleware/auth.js';

const router = Router();

// ─── Generate 6-digit OTP ────────────────────────────────────
const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

// ─── POST /api/auth/patient/request-otp ──────────────────────
router.post('/patient/request-otp', async (req, res) => {
  try {
    const { identifier } = req.body;   // HC-ID or phone
    if (!identifier) {
      return res.status(400).json({ success: false, message: 'Patient ID or phone required' });
    }

    const id = identifier.trim().toUpperCase();

    // Find patient by hc_id or contact
    const patient = await Patient.findOne({
      $or: [
        { hc_id: id },
        { contact: identifier.trim() },
      ],
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: `No patient found with ID "${identifier}". Try HC-0001 through HC-0006.`,
      });
    }

    // Generate OTP and store in DB
    const code = generateOtp();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 min

    // Remove any existing OTPs for this identifier
    await OTP.deleteMany({ identifier: patient.hc_id, type: 'patient_login' });

    await OTP.create({
      identifier: patient.hc_id,
      code,
      type: 'patient_login',
      expiresAt,
    });

    console.log(`[HoloCare AI] Patient OTP for ${patient.hc_id}: ${code}`);

    res.json({
      success: true,
      message: 'OTP sent successfully',
      hc_id: patient.hc_id,
      // In development, send OTP in response for demo purposes
      ...(process.env.NODE_ENV === 'development' && { devOtpHint: code }),
    });
  } catch (err) {
    console.error('Request OTP error:', err);
    res.status(500).json({ success: false, message: 'Failed to send OTP' });
  }
});

// ─── POST /api/auth/patient/verify-otp ───────────────────────
router.post('/patient/verify-otp', async (req, res) => {
  try {
    const { identifier, code } = req.body;
    if (!identifier || !code) {
      return res.status(400).json({ success: false, message: 'Identifier and OTP code required' });
    }

    const id = identifier.trim().toUpperCase();

    // Find the OTP record
    const otpRecord = await OTP.findOne({
      identifier: id,
      type: 'patient_login',
      verified: false,
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res.status(400).json({ success: false, message: 'No OTP requested. Please request an OTP first.' });
    }

    if (new Date() > otpRecord.expiresAt) {
      await OTP.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    if (code.trim() !== otpRecord.code) {
      return res.status(400).json({ success: false, message: 'Incorrect OTP. Please try again.' });
    }

    // Mark as verified
    otpRecord.verified = true;
    await otpRecord.save();

    // Get patient profile
    const patient = await Patient.findOne({ hc_id: id });

    // Generate JWT for patient
    const token = generateToken({
      role: 'patient',
      hc_id: patient.hc_id,
      patient_id: patient.patient_id,
      name: patient.name,
    }, '1h');

    res.json({
      success: true,
      message: 'OTP verified successfully',
      token,
      patient: {
        hc_id: patient.hc_id,
        patient_id: patient.patient_id,
        name: patient.name,
        contact: patient.contact,
        email: patient.email,
        avatar_initials: patient.avatar_initials,
        avatar_color: patient.avatar_color,
        registered_on: patient.registered_on,
      },
    });
  } catch (err) {
    console.error('Verify OTP error:', err);
    res.status(500).json({ success: false, message: 'Failed to verify OTP' });
  }
});

// ─── POST /api/auth/hospital/login ───────────────────────────
router.post('/hospital/login', async (req, res) => {
  try {
    const { hospitalId, password } = req.body;
    if (!hospitalId || !password) {
      return res.status(400).json({ success: false, message: 'Hospital ID and password required' });
    }

    const id = hospitalId.trim().toUpperCase();
    const hospital = await Hospital.findOne({ hospital_id: id });

    if (!hospital) {
      return res.status(401).json({
        success: false,
        message: 'Invalid Hospital ID or password. Try HOSP-001 / demo123',
      });
    }

    const isMatch = await bcrypt.compare(password.trim(), hospital.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid Hospital ID or password. Try HOSP-001 / demo123',
      });
    }

    // Generate JWT for hospital
    const token = generateToken({
      role: 'hospital',
      hospital_id: hospital.hospital_id,
      name: hospital.name,
      doctor: hospital.doctor,
      hospitalRole: hospital.role,
    }, '8h');

    console.log(`[HoloCare AI] Hospital logged in: ${hospital.hospital_id}`);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: hospital.hospital_id,
        name: hospital.name,
        doctor: hospital.doctor,
        role: hospital.role,
      },
    });
  } catch (err) {
    console.error('Hospital login error:', err);
    res.status(500).json({ success: false, message: 'Login failed' });
  }
});

// ─── GET /api/auth/me ────────────────────────────────────────
router.get('/me', verifyToken, async (req, res) => {
  try {
    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ hc_id: req.user.hc_id });
      if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

      return res.json({
        success: true,
        role: 'patient',
        user: {
          hc_id: patient.hc_id,
          patient_id: patient.patient_id,
          name: patient.name,
          contact: patient.contact,
          email: patient.email,
          avatar_initials: patient.avatar_initials,
          avatar_color: patient.avatar_color,
        },
      });
    }

    if (req.user.role === 'hospital') {
      return res.json({
        success: true,
        role: 'hospital',
        user: {
          id: req.user.hospital_id,
          name: req.user.name,
          doctor: req.user.doctor,
          role: req.user.hospitalRole,
        },
      });
    }

    res.status(400).json({ success: false, message: 'Unknown role' });
  } catch (err) {
    console.error('Auth me error:', err);
    res.status(500).json({ success: false, message: 'Failed to get user' });
  }
});

export default router;
