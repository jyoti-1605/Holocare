import fs from 'fs';
import path from 'path';
import 'dotenv/config';
import jwt from 'jsonwebtoken';

const testFile = path.resolve('./test-report.txt');

// Generate a valid patient token
const token = jwt.sign({
  role: 'patient',
  hc_id: 'HC-0001',
  patient_id: 'P-001',
  name: 'Demo Patient'
}, process.env.JWT_SECRET, { expiresIn: '1h' });

async function testUpload() {
  const formData = new FormData();
  
  // Node.js 18+ FormData supports Blob/File. For simple scripts, we can use a Blob
  const blob = new Blob([fs.readFileSync(testFile)], { type: 'text/plain' });
  formData.append('report', blob, 'test-report.txt');
  formData.append('patientId', 'P-001');

  console.log('Sending request to API...');
  
  try {
    const res = await fetch('http://localhost:5000/api/reports/analyze', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    const data = await res.json();
    console.log(JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error:', err);
  }
}

testUpload();
