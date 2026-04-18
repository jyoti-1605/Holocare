import mongoose from 'mongoose';

const vitalSchema = new mongoose.Schema({
  heart_rate: Number,
  bp_systolic: Number,
  bp_diastolic: Number,
  oxygen_saturation: Number,
  temperature: Number,
  glucose: Number,
  respiratory_rate: Number,
}, { _id: false });

const vitalHistorySchema = new mongoose.Schema({
  time: String,
  heart_rate: Number,
  bp_systolic: Number,
  bp_diastolic: Number,
  oxygen_saturation: Number,
  temperature: Number,
  glucose: Number,
  respiratory_rate: Number,
}, { _id: false });

const organConditionSchema = new mongoose.Schema({
  severity: { type: String, enum: ['normal', 'moderate', 'critical'], default: 'normal' },
  condition: String,
  shortName: String,
  source_type: String,
  ai_updated: Boolean,
  last_updated: String,
  ai_note: String,
}, { _id: false });

const labValueSchema = new mongoose.Schema({
  name: String,
  value: Number,
  unit: String,
  normal: String,
  status: { type: String, enum: ['normal', 'low', 'high', 'critical'] },
  trend: { type: String, enum: ['stable', 'rising', 'falling'] },
  source_type: String,
  ai_updated: Boolean,
  last_updated: String,
}, { _id: false });

const medicationSchema = new mongoose.Schema({
  name: String,
  dosage: String,
  frequency: String,
  status: { type: String, default: 'active' },
  organ_system: String,
  prescribed_by: String,
  start_date: String,
}, { _id: false });

const timelineSchema = new mongoose.Schema({
  event_type: String,
  event_date: String,
  title: String,
  description: String,
  performed_by: String,
  icon: String,
  source_type: String,
  ai_updated: Boolean,
}, { _id: false });

const alertSchema = new mongoose.Schema({
  severity: { type: String, enum: ['critical', 'warning', 'info'] },
  message: String,
  time: String,
  source_type: String,
}, { _id: false });

const scanSchema = new mongoose.Schema({
  type: String,
  organ: String,
  date: String,
  ai_description: String,
  doctor_notes: String,
  thumbnail_color: String,
}, { _id: false });

const patientSchema = new mongoose.Schema({
  // Core identifiers
  patient_id: { type: String, required: true },  // P-001 etc.
  hc_id: { type: String, unique: true, sparse: true },         // HC-0001 etc.

  // Demographics
  name: { type: String, required: true },
  age: Number,
  gender: String,
  blood_group: String,
  weight: Number,
  height: Number,
  bmi: Number,
  status: { type: String, enum: ['critical', 'moderate', 'stable'], default: 'stable' },

  // Ward info
  ward: String,
  bed_number: String,
  department: String,
  primary_diagnosis: String,
  secondary_conditions: [String],
  admitting_doctor: String,
  admission_date: String,
  emergency_contact: String,
  allergies: [String],
  surgical_history: [String],

  // Avatar
  avatar_initials: String,
  avatar_color: String,

  // Vitals
  vitals: vitalSchema,
  vitals_history: [vitalHistorySchema],

  // Organ conditions (stored as Map for dynamic keys)
  organ_conditions: {
    type: Map,
    of: organConditionSchema,
    default: {},
  },

  // Clinical data
  lab_values: [labValueSchema],
  medications: [medicationSchema],
  timeline: [timelineSchema],
  alerts: [alertSchema],
  scans: [scanSchema],

  // AI data
  ai_summary: String,
  ai_followups: [String],
  ai_risk_alerts: [String],
  voice_overview: String,
  organ_narrations: {
    type: Map,
    of: String,
    default: {},
  },

  active_alerts_count: { type: Number, default: 0 },

  // Patient profile fields (for patient portal auth)
  contact: String,
  email: String,
  registered_on: String,

}, { timestamps: true });

// Indexes
patientSchema.index({ patient_id: 1 });
patientSchema.index({ hc_id: 1 });
patientSchema.index({ status: 1 });

// Virtual to convert organ_conditions Map to plain object for JSON responses
patientSchema.set('toJSON', {
  transform: (doc, ret) => {
    // Convert Maps to plain objects
    if (ret.organ_conditions instanceof Map) {
      ret.organ_conditions = Object.fromEntries(ret.organ_conditions);
    }
    if (ret.organ_narrations instanceof Map) {
      ret.organ_narrations = Object.fromEntries(ret.organ_narrations);
    }
    // Use patient_id as 'id' for frontend compatibility
    ret.id = ret.patient_id;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('Patient', patientSchema);
