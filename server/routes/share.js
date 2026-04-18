import { Router } from 'express';
import jwt from 'jsonwebtoken';
import Patient from '../models/Patient.js';
import { verifyToken } from '../middleware/auth.js';

const router = Router();

// ─── POST /api/share/generate ────────────────────────────────
// Generate a secure share token (30 min expiry)
router.post('/generate', verifyToken, async (req, res) => {
  try {
    const { patientId } = req.body;  // HC-ID
    if (!patientId) {
      return res.status(400).json({ success: false, message: 'Patient ID required' });
    }

    const patient = await Patient.findOne({ hc_id: patientId.toUpperCase() });
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    // Generate JWT-based share token (30 min)
    const token = jwt.sign(
      {
        pid: patient.hc_id,
        type: 'share',
        exp: Math.floor(Date.now() / 1000) + 30 * 60,
      },
      process.env.JWT_SECRET
    );

    const shareUrl = `${process.env.CLIENT_URL}/shared/${token}`;

    res.json({
      success: true,
      token,
      shareUrl,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    });
  } catch (err) {
    console.error('Generate share token error:', err);
    res.status(500).json({ success: false, message: 'Failed to generate share link' });
  }
});

// ─── GET /api/share/verify/:token ────────────────────────────
// Verify and decode share token
router.get('/verify/:token', async (req, res) => {
  try {
    const { token } = req.params;

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.type !== 'share') {
      return res.status(400).json({ success: false, message: 'Invalid token type' });
    }

    const patient = await Patient.findOne({ hc_id: decoded.pid });
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    res.json({
      success: true,
      patientId: decoded.pid,
      patient_id: patient.patient_id,
      expiresAt: new Date(decoded.exp * 1000).toISOString(),
    });
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(400).json({ success: false, message: 'Share link has expired' });
    }
    return res.status(400).json({ success: false, message: 'Invalid or expired share link' });
  }
});

export default router;
