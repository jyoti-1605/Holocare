import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema({
  identifier: { type: String, required: true },  // HC-ID or phone number
  code: { type: String, required: true },
  type: {
    type: String,
    enum: ['patient_login', 'consent', 'share_access'],
    required: true,
  },
  hospital_id: String,  // For consent OTPs — which hospital requested
  expiresAt: { type: Date, required: true },
  verified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

// Auto-delete expired OTPs (TTL index)
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
otpSchema.index({ identifier: 1, type: 1 });

export default mongoose.model('OTP', otpSchema);
