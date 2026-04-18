import mongoose from 'mongoose';

const consentGrantSchema = new mongoose.Schema({
  hospital_id: { type: String, required: true },
  patient_hc_id: { type: String, required: true },
  grantedAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
  revoked: { type: Boolean, default: false },
}, { timestamps: true });

// Index for fast lookups
consentGrantSchema.index({ hospital_id: 1, patient_hc_id: 1 });
consentGrantSchema.index({ expiresAt: 1 });

export default mongoose.model('ConsentGrant', consentGrantSchema);
