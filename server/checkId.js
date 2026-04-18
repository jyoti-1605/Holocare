import mongoose from 'mongoose';
import 'dotenv/config';
import Patient from './models/Patient.js';

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const patient = await mongoose.connection.collection('patients').findOne({ hc_id: 'HC-0001' });
  console.log('Patient raw id:', patient.id);
  console.log('Patient raw patient_id:', patient.patient_id);
  process.exit(0);
};

run();
