import mongoose from 'mongoose';
import 'dotenv/config';
import Patient from './models/Patient.js';

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Renaming id to patient_id in DB...');
  await mongoose.connection.collection('patients').updateMany(
    { id: { $exists: true } },
    { $rename: { 'id': 'patient_id' } }
  );
  console.log('Done!');
  process.exit(0);
};

run();
