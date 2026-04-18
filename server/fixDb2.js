import mongoose from 'mongoose';
import 'dotenv/config';
import Patient from './models/Patient.js';

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Dropping index and renaming id to patient_id in DB...');
  try {
    await mongoose.connection.collection('patients').dropIndex('id_1');
  } catch(e) {}
  try {
    await mongoose.connection.collection('patients').dropIndex('patient_id_1');
  } catch(e) {}
  
  await mongoose.connection.collection('patients').updateMany(
    { id: { $exists: true } },
    { $rename: { 'id': 'patient_id' } }
  );
  console.log('Done renaming!');
  process.exit(0);
};

run();
