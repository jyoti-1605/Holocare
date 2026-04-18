import mongoose from 'mongoose';
import 'dotenv/config';
import Patient from './models/Patient.js';

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const patient = await Patient.findOne({ hc_id: 'HC-0001' }).lean();
  console.log('Patient doc:', JSON.stringify(patient, null, 2));
  process.exit(0);
};

run();
