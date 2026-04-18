import { Router } from 'express';
import Patient from '../models/Patient.js';
import OTP from '../models/OTP.js';
import ConsentGrant from '../models/ConsentGrant.js';
import { verifyToken, requireHospital } from '../middleware/auth.js';

const router = Router();

const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

// Access duration: 30 minutes
const ACCESS_DURATION_MS = 30 * 60 * 1000;

// ─── POST /api/consent/request-otp ───────────────────────────
// Hospital requests patient consent OTP
router.post('/request-otp', verifyToken, requireHospital, async (req, res) => {
  try {
    const { patientHcId } = req.body;
    if (!patientHcId) {
      return res.status(400).json({ success: false, message: 'Patient HC-ID required' });
    }

    const id = patientHcId.trim().toUpperCase();
    const patient = await Patient.findOne({ hc_id: id });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: `Patient "${patientHcId}" not found. Try HC-0001 through HC-0006.`,
      });
    }

    const code = generateOtp();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    // Remove old consent OTPs for this pair
    await OTP.deleteMany({
      identifier: id,
      type: 'consent',
      hospital_id: req.user.hospital_id,
    });

    await OTP.create({
      identifier: id,
      code,
      type: 'consent',
      hospital_id: req.user.hospital_id,
      expiresAt,
    });

    console.log(`[HoloCare AI] Consent OTP for patient ${id}: ${code}`);

    res.json({
      success: true,
      message: 'Consent OTP sent to patient',
      patientHcId: id,
      ...(process.env.NODE_ENV === 'development' && { devOtpHint: code }),
    });
  } catch (err) {
    console.error('Consent request OTP error:', err);
    res.status(500).json({ success: false, message: 'Failed to send consent OTP' });
  }
});

// ─── POST /api/consent/verify-otp ────────────────────────────
// Verify consent OTP → create access grant
router.post('/verify-otp', verifyToken, requireHospital, async (req, res) => {
  try {
    const { patientHcId, code } = req.body;
    if (!patientHcId || !code) {
      return res.status(400).json({ success: false, message: 'Patient HC-ID and OTP code required' });
    }

    const id = patientHcId.trim().toUpperCase();

    const otpRecord = await OTP.findOne({
      identifier: id,
      type: 'consent',
      hospital_id: req.user.hospital_id,
      verified: false,
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res.status(400).json({ success: false, message: 'No OTP requested. Please request access first.' });
    }

    if (new Date() > otpRecord.expiresAt) {
      await OTP.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({ success: false, message: 'OTP expired. Please request a new one.' });
    }

    if (code.trim() !== otpRecord.code) {
      return res.status(400).json({ success: false, message: 'Incorrect OTP. Patient did not approve this code.' });
    }

    // Mark verified
    otpRecord.verified = true;
    await otpRecord.save();

    // Create consent grant
    const now = new Date();
    const grant = await ConsentGrant.create({
      hospital_id: req.user.hospital_id,
      patient_hc_id: id,
      grantedAt: now,
      expiresAt: new Date(now.getTime() + ACCESS_DURATION_MS),
    });

    // Find linked patient
    const patient = await Patient.findOne({ hc_id: id });

    res.json({
      success: true,
      message: 'Access granted',
      grant: {
        patient_hc_id: id,
        patient_id: patient?.patient_id,
        grantedAt: grant.grantedAt,
        expiresAt: grant.expiresAt,
      },
    });
  } catch (err) {
    console.error('Consent verify error:', err);
    res.status(500).json({ success: false, message: 'Failed to verify consent' });
  }
});

// ─── GET /api/consent/grants ─────────────────────────────────
// Get active grants for current hospital
router.get('/grants', verifyToken, requireHospital, async (req, res) => {
  try {
    const grants = await ConsentGrant.find({
      hospital_id: req.user.hospital_id,
      expiresAt: { $gt: new Date() },
      revoked: false,
    });

    const grantsObj = {};
    grants.forEach((g) => {
      grantsObj[g.patient_hc_id] = {
        grantedAt: g.grantedAt.getTime(),
        expiresAt: g.expiresAt.getTime(),
      };
    });

    res.json({ success: true, grants: grantsObj });
  } catch (err) {
    console.error('Get grants error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch grants' });
  }
});

// ─── DELETE /api/consent/revoke/:hcId ────────────────────────
// Revoke access to a patient
router.delete('/revoke/:hcId', verifyToken, async (req, res) => {
  try {
    const hcId = req.params.hcId.toUpperCase();

    await ConsentGrant.updateMany(
      { patient_hc_id: hcId, revoked: false },
      { $set: { revoked: true } }
    );

    res.json({ success: true, message: `Access to ${hcId} revoked` });
  } catch (err) {
    console.error('Revoke access error:', err);
    res.status(500).json({ success: false, message: 'Failed to revoke access' });
  }
});

export default router;
