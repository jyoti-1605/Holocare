import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import 'dotenv/config';
import Hospital from './models/Hospital.js';
import Patient from './models/Patient.js';
import OTP from './models/OTP.js';
import ConsentGrant from './models/ConsentGrant.js';
import Report from './models/Report.js';

const hospitalCreds = [
  { id: 'HOSP-001', password: 'demo123', name: 'City General Hospital', doctor: 'Dr. Sarah Chen', role: 'Chief of Medicine' },
  { id: 'HOSP-002', password: 'admin123', name: 'Apollo Medical Center', doctor: 'Dr. Rajiv Nair', role: 'Head of Cardiology' },
];

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  }
};

const seedDatabase = async () => {
  await connectDB();

  try {
    console.log('Clearing existing data...');
    await Hospital.deleteMany({});
    await OTP.deleteMany({});
    await ConsentGrant.deleteMany({});
    await Report.deleteMany({});
    
    // We intentionally DO NOT clear patients here so we don't lose them if we re-run,
    // but if we want a fresh state, we could. Let's ask the user or just do it for dev.
    const patientCount = await Patient.countDocuments();
    if (patientCount === 0) {
      console.log('No patients found. Please migrate PATIENTS array from frontend if needed.');
    } else {
        console.log(`Found ${patientCount} existing patients.`);
    }

    console.log('Seeding hospitals...');
    for (const cred of hospitalCreds) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(cred.password, salt);

      await Hospital.create({
        hospital_id: cred.id,
        password: hashedPassword,
        name: cred.name,
        doctor: cred.doctor,
        role: cred.role,
      });
    }

    console.log('✅ Database seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  }
};

seedDatabase();
