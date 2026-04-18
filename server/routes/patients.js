import { Router } from 'express';
import Patient from '../models/Patient.js';
import { verifyToken, requireHospital } from '../middleware/auth.js';

const router = Router();

// ─── GET /api/patients ───────────────────────────────────────
// List all patients (hospital only)
router.get('/', verifyToken, async (req, res) => {
  try {
    const patients = await Patient.find().sort({ status: 1, name: 1 });
    res.json({ success: true, patients });
  } catch (err) {
    console.error('Get patients error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch patients' });
  }
});

// ─── GET /api/patients/profile/:hcId ─────────────────────────
// Get patient by HC-ID (for patient portal)
router.get('/profile/:hcId', verifyToken, async (req, res) => {
  try {
    const hcId = req.params.hcId.toUpperCase();
    const patient = await Patient.findOne({ hc_id: hcId });

    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    // If patient is requesting, verify they own this record
    if (req.user.role === 'patient' && req.user.hc_id !== hcId) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, patient });
  } catch (err) {
    console.error('Get patient profile error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch patient' });
  }
});

// ─── GET /api/patients/:id ───────────────────────────────────
// Get single patient by patient_id (P-001, etc.)
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const patient = await Patient.findOne({ patient_id: req.params.id });

    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    res.json({ success: true, patient });
  } catch (err) {
    console.error('Get patient error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch patient' });
  }
});

// ─── POST /api/patients ──────────────────────────────────────
// Admit new patient (hospital only)
router.post('/', verifyToken, requireHospital, async (req, res) => {
  try {
    const patientData = req.body;

    // Generate next patient_id
    const lastPatient = await Patient.findOne().sort({ createdAt: -1 });
    const lastNum = lastPatient
      ? parseInt(lastPatient.patient_id.replace('P-', ''), 10)
      : 6;
    const newId = `P-${String(lastNum + 1).padStart(3, '0')}`;

    // Generate HC-ID
    const lastHcNum = lastPatient && lastPatient.hc_id
      ? parseInt(lastPatient.hc_id.replace('HC-', ''), 10)
      : 6;
    const newHcId = `HC-${String(lastHcNum + 1).padStart(4, '0')}`;

    // Build organ conditions (all normal initially)
    const organs = [
      'brain', 'heart', 'left_lung', 'right_lung', 'liver',
      'left_kidney', 'right_kidney', 'stomach', 'pancreas',
      'intestines', 'spine', 'thyroid', 'bladder',
    ];
    const organConditions = {};
    organs.forEach((o) => {
      organConditions[o] = {
        severity: 'normal',
        condition: 'Under assessment',
        shortName: o.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
      };
    });

    const bmi = (patientData.weight / ((patientData.height / 100) ** 2)).toFixed(1);

    const newPatient = await Patient.create({
      patient_id: newId,
      hc_id: newHcId,
      name: patientData.name,
      age: patientData.age,
      gender: patientData.gender,
      blood_group: patientData.blood_group || '',
      weight: patientData.weight,
      height: patientData.height,
      bmi: parseFloat(bmi),
      status: 'stable',
      ward: patientData.ward || 'General Ward',
      bed_number: patientData.bed_number || '',
      department: patientData.department || 'General Medicine',
      primary_diagnosis: patientData.primary_diagnosis || patientData.admission_reason || '',
      secondary_conditions: patientData.secondary_conditions || [],
      admitting_doctor: patientData.admitting_doctor || req.user.doctor || 'On-duty Physician',
      admission_date: new Date().toISOString(),
      emergency_contact: patientData.emergency_contact || '',
      allergies: patientData.allergies || [],
      surgical_history: patientData.surgical_history || [],
      avatar_initials: patientData.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
      avatar_color: '#00d4ff',
      vitals: {
        heart_rate: 72, bp_systolic: 120, bp_diastolic: 80,
        oxygen_saturation: 98, temperature: 37.0, glucose: 95, respiratory_rate: 16,
      },
      vitals_history: [],
      organ_conditions: organConditions,
      lab_values: [],
      medications: patientData.current_medications || [],
      timeline: [{
        event_type: 'admission',
        event_date: new Date().toISOString(),
        title: 'Patient Admitted',
        description: patientData.admission_reason || 'New patient admission.',
        performed_by: patientData.admitting_doctor || req.user.doctor || 'On-duty Physician',
        icon: 'bed',
      }],
      alerts: [],
      scans: [],
      ai_summary: `${patientData.name} has been newly admitted. Full assessment and digital twin initialization in progress. Please upload lab reports and scans to populate the AI analysis.`,
      ai_followups: ['Complete baseline lab panel', 'Imaging as clinically indicated', 'Initial nurse assessment'],
      ai_risk_alerts: [],
      voice_overview: `New patient ${patientData.name}, ${patientData.age} year old ${patientData.gender}. Admitted to ${patientData.department}. Full assessment in progress.`,
      organ_narrations: {},
      active_alerts_count: 0,
      contact: patientData.contact || '',
      email: patientData.email || '',
      registered_on: new Date().toISOString(),
    });

    res.status(201).json({ success: true, patient: newPatient });
  } catch (err) {
    console.error('Admit patient error:', err);
    res.status(500).json({ success: false, message: 'Failed to admit patient' });
  }
});

// ─── PUT /api/patients/:id ───────────────────────────────────
// Update patient data (e.g., after AI report processing)
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const updates = req.body;
    const patient = await Patient.findOne({ patient_id: req.params.id });

    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    // Apply updates
    Object.keys(updates).forEach((key) => {
      if (key === 'organ_conditions' && typeof updates[key] === 'object') {
        // Merge organ conditions
        const existing = patient.organ_conditions instanceof Map
          ? Object.fromEntries(patient.organ_conditions)
          : (patient.organ_conditions || {});
        const merged = { ...existing, ...updates[key] };
        patient.organ_conditions = merged;
      } else if (key === 'organ_narrations' && typeof updates[key] === 'object') {
        const existing = patient.organ_narrations instanceof Map
          ? Object.fromEntries(patient.organ_narrations)
          : (patient.organ_narrations || {});
        const merged = { ...existing, ...updates[key] };
        patient.organ_narrations = merged;
      } else if (key !== '_id' && key !== 'patient_id') {
        patient[key] = updates[key];
      }
    });

    await patient.save();
    res.json({ success: true, patient });
  } catch (err) {
    console.error('Update patient error:', err);
    res.status(500).json({ success: false, message: 'Failed to update patient' });
  }
});

// ─── GET /api/patients/alerts/all ────────────────────────────
// Get all alerts across all patients
router.get('/alerts/all', verifyToken, async (req, res) => {
  try {
    const patients = await Patient.find({}, 'patient_id name alerts');
    const allAlerts = patients.flatMap((p) =>
      (p.alerts || []).map((a) => ({
        ...a.toObject?.() || a,
        patient_id: p.patient_id,
        patient_name: p.name,
      }))
    ).sort((a, b) => {
      const order = { critical: 0, warning: 1, info: 2 };
      return (order[a.severity] ?? 2) - (order[b.severity] ?? 2);
    });

    res.json({ success: true, alerts: allAlerts });
  } catch (err) {
    console.error('Get alerts error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch alerts' });
  }
});

export default router;
