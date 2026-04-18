import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema({
  patient_id: { type: String, required: true },   // P-001 etc.
  patient_hc_id: String,                           // HC-0001 etc.
  fileName: { type: String, required: true },
  reportType: String,
  filePath: String,                                // Local path to uploaded file
  mimeType: String,

  // AI analysis results
  aiResult: {
    success: Boolean,
    reportType: String,
    processedAt: String,
    source_type: { type: String, default: 'ai_generated' },
    conditions: [mongoose.Schema.Types.Mixed],
    lab_values: [mongoose.Schema.Types.Mixed],
    alerts: [mongoose.Schema.Types.Mixed],
    timeline_event: mongoose.Schema.Types.Mixed,
    ai_summary: String,
    organs_affected: [String],
  },

  uploadedAt: { type: Date, default: Date.now },
  uploadedBy: String,  // 'patient' or hospital_id
}, { timestamps: true });

reportSchema.index({ patient_id: 1 });
reportSchema.index({ patient_hc_id: 1 });

export default mongoose.model('Report', reportSchema);
