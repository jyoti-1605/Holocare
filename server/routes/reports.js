import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import Patient from '../models/Patient.js';
import Report from '../models/Report.js';
import { verifyToken } from '../middleware/auth.js';
import { analyzeReport } from '../services/geminiService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter: (req, file, cb) => {
    const allowed = [
      'application/pdf',
      'image/jpeg', 'image/png', 'image/webp', 'image/gif',
      'text/plain',
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${file.mimetype} not supported. Use PDF, images, or text.`));
    }
  },
});

const router = Router();

// ─── POST /api/reports/analyze ───────────────────────────────
// Upload report file → Gemini AI analysis → save to DB
router.post('/analyze', verifyToken, upload.single('report'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const { patientId } = req.body; // patient_id (P-001)
    if (!patientId) {
      return res.status(400).json({ success: false, message: 'Patient ID required' });
    }

    const patient = await Patient.findOne({ patient_id: patientId });
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    console.log(`[HoloCare AI] Analyzing report: ${req.file.originalname} for patient ${patientId}`);

    // Run Gemini AI analysis
    const aiResult = await analyzeReport(req.file);

    // Save report to DB
    const report = await Report.create({
      patient_id: patientId,
      patient_hc_id: patient.hc_id,
      fileName: req.file.originalname,
      reportType: aiResult.reportType,
      filePath: req.file.path,
      mimeType: req.file.mimetype,
      aiResult,
      uploadedBy: req.user.role === 'patient' ? 'patient' : req.user.hospital_id,
    });

    // Apply AI results to patient record
    if (aiResult.success) {
      // Update organ conditions
      if (aiResult.conditions?.length) {
        const existing = patient.organ_conditions instanceof Map
          ? Object.fromEntries(patient.organ_conditions)
          : (patient.organ_conditions || {});

        aiResult.conditions.forEach((c) => {
          if (existing[c.organ]) {
            existing[c.organ] = {
              ...existing[c.organ],
              severity: c.severity,
              condition: c.condition,
              source_type: 'ai_generated',
              ai_updated: true,
              last_updated: aiResult.processedAt,
              ai_note: c.ai_note || 'Updated via AI from latest uploaded report',
            };
          }
        });
        patient.organ_conditions = existing;
      }

      // Merge lab values
      if (aiResult.lab_values?.length) {
        const existingLabs = [...(patient.lab_values || [])];
        aiResult.lab_values.forEach((newLab) => {
          const idx = existingLabs.findIndex((l) => l.name === newLab.name);
          if (idx >= 0) {
            existingLabs[idx] = { ...existingLabs[idx], ...newLab };
          } else {
            existingLabs.push(newLab);
          }
        });
        patient.lab_values = existingLabs;
      }

      // Add timeline event
      if (aiResult.timeline_event) {
        patient.timeline = [aiResult.timeline_event, ...(patient.timeline || [])];
      }

      // Update AI summary
      if (aiResult.ai_summary) {
        patient.ai_summary = `[AI UPDATE from ${aiResult.reportType}] ${aiResult.ai_summary}\n\n---\n${patient.ai_summary || ''}`;
      }

      // Add alerts
      if (aiResult.alerts?.length) {
        const newAlerts = aiResult.alerts.map((a) => ({
          ...a,
          source_type: 'ai_generated',
          time: 'just now',
        }));
        patient.alerts = [...newAlerts, ...(patient.alerts || [])];
        patient.active_alerts_count = (patient.active_alerts_count || 0) + newAlerts.length;
      }

      await patient.save();
    }

    res.json({
      success: true,
      report: {
        _id: report._id,
        fileName: report.fileName,
        reportType: report.reportType,
        uploadedAt: report.uploadedAt,
      },
      aiResult,
    });
  } catch (err) {
    console.error('Report analysis error:', err);
    res.status(500).json({ success: false, message: err.message || 'Failed to analyze report' });
  }
});

// ─── GET /api/reports/patient/:id ────────────────────────────
// Get all reports for a patient
router.get('/patient/:id', verifyToken, async (req, res) => {
  try {
    const reports = await Report.find({ patient_id: req.params.id })
      .sort({ uploadedAt: -1 })
      .select('-filePath');

    res.json({ success: true, reports });
  } catch (err) {
    console.error('Get reports error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch reports' });
  }
});

export default router;
