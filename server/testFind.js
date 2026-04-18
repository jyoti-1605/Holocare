import mongoose from 'mongoose';
import 'dotenv/config';
import Patient from './models/Patient.js';

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  try {
    const patient = await Patient.findOne({ id: 'P-001' });
    console.log('Found via findOne({ id: "P-001" }):', !!patient);
    const patient2 = await Patient.findOne({ hc_id: 'HC-0001' });
    console.log('Found via findOne({ hc_id: "HC-0001" }):', !!patient2);
  } catch(e) {
    console.error(e);
  }
  process.exit(0);
};

run();
