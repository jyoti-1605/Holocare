import mongoose from 'mongoose';
import 'dotenv/config';
import Patient from './models/Patient.js';

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const patients = await Patient.find({});
  console.log('Patients in DB:', patients.map(p => ({
    patient_id: p.patient_id,
    hc_id: p.hc_id,
    name: p.name
  })));
  process.exit(0);
};

run();
