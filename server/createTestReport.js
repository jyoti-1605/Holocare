import fs from 'fs';
import path from 'path';

const testFile = path.resolve('./test-report.txt');
fs.writeFileSync(testFile, 'Patient: HC-0001\nDiagnosis: Patient reported chest pain and shortness of breath. The ECG shows mild ST-segment irregularities, indicating possible cardiac stress. Blood tests reveal elevated Troponin I levels at 0.08 ng/mL (Normal <0.04). All other vitals are stable.');

console.log('Created test report at', testFile);
