import mongoose from 'mongoose';

const hospitalSchema = new mongoose.Schema({
  hospital_id: { type: String, required: true, unique: true },  // HOSP-001
  password: { type: String, required: true },                    // bcrypt hashed
  name: { type: String, required: true },
  doctor: String,
  role: String,
}, { timestamps: true });

hospitalSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('Hospital', hospitalSchema);
