// ============================================================
// HoloCare AI — Complete Mock Data for all 6 Patients
// ============================================================

const today = new Date();
const daysAgo = (n) => {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return d.toISOString();
};

// Organ severity map for 3D model coloring
export const ORGAN_SEVERITY_COLORS = {
  critical: '#ff4757',
  moderate: '#ffb347',
  normal: '#00ff88',
};

export const PATIENTS = [
  // ─────────────────────────────────────────────
  // PATIENT 1 — RAJ KUMAR (CRITICAL)
  // ─────────────────────────────────────────────
  {
    id: 'P-001',
    name: 'Raj Kumar',
    age: 54,
    gender: 'Male',
    blood_group: 'B+',
    weight: 78,
    height: 172,
    bmi: 26.4,
    status: 'critical',
    ward: 'ICU',
    bed_number: '3',
    department: 'Nephrology',
    primary_diagnosis: 'Acute Kidney Injury Stage 3',
    secondary_conditions: ['Type 2 Diabetes Mellitus', 'Hypertension'],
    admitting_doctor: 'Dr. Anand Sharma',
    admission_date: daysAgo(4),
    emergency_contact: 'Sunita Kumar — +91 98765 43210',
    allergies: ['Penicillin', 'NSAIDs', 'Contrast Dye'],
    surgical_history: ['Appendectomy (2015)'],
    avatar_initials: 'RK',
    avatar_color: '#ff4757',
    vitals: {
      heart_rate: 94, bp_systolic: 165, bp_diastolic: 98,
      oxygen_saturation: 96, temperature: 37.8, glucose: 340, respiratory_rate: 18,
    },
    vitals_history: generateVitalsHistory(94, 165, 98, 96, 37.8, 340, 18),
    organ_conditions: {
      brain: { severity: 'normal', condition: 'No neurological abnormality', shortName: 'Brain' },
      heart: { severity: 'moderate', condition: 'Hypertensive Heart Disease — LVH', shortName: 'Heart' },
      left_lung: { severity: 'moderate', condition: 'Mild Pulmonary Edema', shortName: 'Left Lung' },
      right_lung: { severity: 'moderate', condition: 'Mild Pulmonary Congestion', shortName: 'Right Lung' },
      liver: { severity: 'normal', condition: 'Hepatic function within limits', shortName: 'Liver' },
      left_kidney: { severity: 'critical', condition: 'Acute Kidney Injury Stage 3 — On Dialysis', shortName: 'Left Kidney' },
      right_kidney: { severity: 'critical', condition: 'Acute Kidney Injury Stage 3 — On Dialysis', shortName: 'Right Kidney' },
      stomach: { severity: 'normal', condition: 'No GI abnormality', shortName: 'Stomach' },
      pancreas: { severity: 'moderate', condition: 'Type 2 DM — Insulin Resistance', shortName: 'Pancreas' },
      intestines: { severity: 'normal', condition: 'No bowel abnormality', shortName: 'Intestines' },
      spine: { severity: 'normal', condition: 'No spinal pathology', shortName: 'Spine' },
      thyroid: { severity: 'normal', condition: 'Euthyroid state', shortName: 'Thyroid' },
      bladder: { severity: 'moderate', condition: 'Oliguria secondary to AKI', shortName: 'Bladder' },
    },
    lab_values: [
      { name: 'Creatinine', value: 3.2, unit: 'mg/dL', normal: '0.7–1.3', status: 'critical', trend: 'rising' },
      { name: 'BUN', value: 68, unit: 'mg/dL', normal: '7–20', status: 'critical', trend: 'rising' },
      { name: 'eGFR', value: 18, unit: 'mL/min', normal: '>60', status: 'critical', trend: 'falling' },
      { name: 'Potassium', value: 5.8, unit: 'mEq/L', normal: '3.5–5.0', status: 'high', trend: 'rising' },
      { name: 'Sodium', value: 138, unit: 'mEq/L', normal: '136–145', status: 'normal', trend: 'stable' },
      { name: 'Glucose', value: 340, unit: 'mg/dL', normal: '70–100', status: 'critical', trend: 'rising' },
      { name: 'HbA1c', value: 9.2, unit: '%', normal: '<5.7', status: 'high', trend: 'stable' },
      { name: 'Hemoglobin', value: 10.8, unit: 'g/dL', normal: '13.5–17.5', status: 'low', trend: 'falling' },
    ],
    medications: [
      { name: 'Insulin Glargine', dosage: '20 units', frequency: 'Once daily at bedtime', status: 'active', organ_system: 'Endocrine', prescribed_by: 'Dr. Anand Sharma', start_date: daysAgo(4) },
      { name: 'Amlodipine', dosage: '10 mg', frequency: 'Once daily', status: 'active', organ_system: 'Cardiovascular', prescribed_by: 'Dr. Anand Sharma', start_date: daysAgo(4) },
      { name: 'Furosemide', dosage: '40 mg IV', frequency: 'Twice daily', status: 'active', organ_system: 'Renal', prescribed_by: 'Dr. Anand Sharma', start_date: daysAgo(3) },
      { name: 'Haemodialysis', dosage: '4 hours/session', frequency: 'Daily', status: 'active', organ_system: 'Renal', prescribed_by: 'Dr. Anand Sharma', start_date: daysAgo(3) },
      { name: 'Sodium Bicarbonate', dosage: '650 mg', frequency: 'Three times daily', status: 'active', organ_system: 'Renal', prescribed_by: 'Dr. Anand Sharma', start_date: daysAgo(2) },
    ],
    timeline: [
      { event_type: 'admission', event_date: daysAgo(4), title: 'Emergency Admission — ICU', description: 'Patient admitted with severe fatigue, reduced urine output, and dyspnea. Initial creatinine 2.8 mg/dL.', performed_by: 'Dr. Anand Sharma', icon: 'bed' },
      { event_type: 'lab', event_date: daysAgo(4), title: 'Urgent Lab Panel Ordered', description: 'CBC, BMP, kidney function, and HbA1c ordered. Results confirmed AKI Stage 3 and severe hyperglycemia.', performed_by: 'Lab Team', icon: 'flask' },
      { event_type: 'diagnosis', event_date: daysAgo(3), title: 'AKI Stage 3 Confirmed', description: 'Creatinine peaked at 3.9 mg/dL. Meeting Stage 3 AKI criteria. Nephrology team consulted.', performed_by: 'Dr. Anand Sharma', icon: 'stethoscope' },
      { event_type: 'procedure', event_date: daysAgo(3), title: 'Dialysis Initiated', description: 'Haemodialysis catheter placed in right internal jugular vein. First 4-hour session completed successfully.', performed_by: 'Dr. Priya Menon (Nephrology)', icon: 'activity' },
      { event_type: 'scan', event_date: daysAgo(3), title: 'Chest X-Ray Performed', description: 'Mild pulmonary edema visible. Consistent with fluid overload secondary to renal failure.', performed_by: 'Radiology Team', icon: 'scan' },
      { event_type: 'medication', event_date: daysAgo(2), title: 'Glucose Management Adjusted', description: 'Insulin sliding scale optimized. Target glucose 140–180 mg/dL. Endocrinology input received.', performed_by: 'Dr. Anand Sharma', icon: 'pill' },
      { event_type: 'note', event_date: daysAgo(1), title: 'ICU Progress Note', description: 'Post-dialysis creatinine improved to 3.2. Glucose still elevated. Patient alert and cooperative. Fluid balance negative 800 mL.', performed_by: 'Nursing Staff, ICU', icon: 'notepad' },
      { event_type: 'lab', event_date: daysAgo(0), title: 'Morning Labs', description: 'Creatinine 3.2, BUN 68, Potassium 5.8. Monitoring closely. Second dialysis session planned for afternoon.', performed_by: 'Lab Team', icon: 'flask' },
    ],
    alerts: [
      { severity: 'critical', message: 'Creatinine critically elevated at 3.2 mg/dL — Dialysis session in progress', time: '1h ago' },
      { severity: 'critical', message: 'Blood glucose dangerously high: 340 mg/dL — Insulin protocol active', time: '2h ago' },
      { severity: 'warning', message: 'Potassium 5.8 mEq/L — Hyperkalemia risk, dietary restriction ordered', time: '3h ago' },
    ],
    scans: [
      { type: 'XRAY', organ: 'Chest', date: daysAgo(3), ai_description: 'Mild pulmonary edema visible. Peri-hilar haziness with Kerley B lines noted bilaterally. Consistent with fluid overload secondary to renal failure. Cardiac silhouette mildly enlarged.', doctor_notes: 'Monitor fluid balance closely. Repeat after 48h dialysis.', thumbnail_color: '#1a2744' },
    ],
    ai_summary: 'Raj Kumar, a 54-year-old male, is critically ill in the ICU with Acute Kidney Injury Stage 3 superimposed on longstanding Type 2 Diabetes and Hypertension. Creatinine is critically elevated at 3.2 mg/dL, eGFR at 18, and blood glucose at 340. He is currently on active haemodialysis. Bilateral pulmonary edema on chest X-ray indicates fluid overload. Urgent priorities: glycaemic control, fluid balance, and prevention of hyperkalemia-related arrhythmias.',
    ai_followups: ['Repeat creatinine and BUN post-dialysis', 'Endocrinology review for DM management', 'Echocardiogram to assess cardiac function', 'Nutritional assessment for renal diet', 'Target daily fluid balance -1L'],
    ai_risk_alerts: ['Hyperkalemia — cardiac arrhythmia risk', 'Fluid overload — pulmonary congestion', 'Severe hyperglycemia — DKA risk'],
    voice_overview: 'Patient Raj Kumar, fifty-four year old male. ICU Bed 3. Critical status. Acute Kidney Injury Stage 3 with creatinine at 3.2, triple the upper limit. Blood glucose dangerously elevated at 340. Currently on active dialysis. Bilateral pulmonary edema noted. Highest priority: renal replacement therapy and glycaemic control.',
    organ_narrations: {
      left_kidney: 'Left kidney severely compromised. Stage 3 Acute Kidney Injury. Creatinine 3.2, eGFR only 18. Active dialysis ongoing. Monitor potassium closely — currently 5.8, approaching dangerous territory for arrhythmia.',
      right_kidney: 'Right kidney equally affected by AKI Stage 3. Both kidneys failing. Haemodialysis catheter in situ. Target: reduce creatinine below 2 over next 72 hours.',
      heart: 'Hypertensive heart disease with suspected left ventricular hypertrophy. Blood pressure 165 over 98 despite antihypertensives. Amlodipine 10mg active. Echocardiogram pending.',
      left_lung: 'Mild pulmonary edema bilateral. Confirmed on chest X-ray with peri-hilar haziness. Fluid overload secondary to renal failure. Oxygen saturation 96%, being monitored closely.',
      right_lung: 'Mild pulmonary congestion right-sided. Consistent with fluid overload from renal failure. Oxygen saturation adequate at 96 percent. Furosemide actively diuresing.',
      pancreas: 'Pancreas implicated in Type 2 Diabetes. HbA1c at 9.2 percent indicating long-term poor glycaemic control. Fasting glucose 340. Insulin Glargine 20 units bedtime. Endocrinology input recommended.',
      bladder: 'Oliguria secondary to AKI. Urine output critically reduced. Foley catheter in situ for accurate measurement. Target urine output above 30 mL per hour post-dialysis.',
    },
    active_alerts_count: 3,
  },

  // ─────────────────────────────────────────────
  // PATIENT 2 — PRIYA SHARMA (MODERATE)
  // ─────────────────────────────────────────────
  {
    id: 'P-002',
    name: 'Priya Sharma',
    age: 38,
    gender: 'Female',
    blood_group: 'O+',
    weight: 58,
    height: 163,
    bmi: 21.8,
    status: 'moderate',
    ward: 'General Ward',
    bed_number: '7',
    department: 'Internal Medicine',
    primary_diagnosis: 'Severe Iron Deficiency Anaemia',
    secondary_conditions: ['Hypothyroidism'],
    admitting_doctor: 'Dr. Meera Patel',
    admission_date: daysAgo(2),
    emergency_contact: 'Rohit Sharma — +91 87654 32109',
    allergies: ['Sulfa Drugs'],
    surgical_history: ['Caesarean Section (2019)'],
    avatar_initials: 'PS',
    avatar_color: '#ffb347',
    vitals: {
      heart_rate: 102, bp_systolic: 108, bp_diastolic: 70,
      oxygen_saturation: 98, temperature: 36.4, glucose: 92, respiratory_rate: 20,
    },
    vitals_history: generateVitalsHistory(102, 108, 70, 98, 36.4, 92, 20),
    organ_conditions: {
      brain: { severity: 'normal', condition: 'No neurological abnormality', shortName: 'Brain' },
      heart: { severity: 'normal', condition: 'Compensatory tachycardia — anemia-related', shortName: 'Heart' },
      left_lung: { severity: 'normal', condition: 'Clear bilaterally', shortName: 'Left Lung' },
      right_lung: { severity: 'normal', condition: 'Clear bilaterally', shortName: 'Right Lung' },
      liver: { severity: 'normal', condition: 'Normal hepatic function', shortName: 'Liver' },
      left_kidney: { severity: 'normal', condition: 'Normal renal function', shortName: 'Left Kidney' },
      right_kidney: { severity: 'normal', condition: 'Normal renal function', shortName: 'Right Kidney' },
      stomach: { severity: 'normal', condition: 'Mild gastric intolerance with iron therapy', shortName: 'Stomach' },
      pancreas: { severity: 'normal', condition: 'Normal endocrine function', shortName: 'Pancreas' },
      intestines: { severity: 'moderate', condition: 'Iron malabsorption suspected — Coeliac workup pending', shortName: 'Intestines' },
      spine: { severity: 'normal', condition: 'No spinal pathology', shortName: 'Spine' },
      thyroid: { severity: 'moderate', condition: 'Hypothyroidism — TSH 8.4, subclinical', shortName: 'Thyroid' },
      bladder: { severity: 'normal', condition: 'Normal urinary function', shortName: 'Bladder' },
    },
    lab_values: [
      { name: 'Hemoglobin', value: 7.2, unit: 'g/dL', normal: '12–16', status: 'critical', trend: 'rising' },
      { name: 'MCV', value: 72, unit: 'fL', normal: '80–100', status: 'low', trend: 'stable' },
      { name: 'Serum Ferritin', value: 8, unit: 'ng/mL', normal: '12–150', status: 'low', trend: 'stable' },
      { name: 'TIBC', value: 480, unit: 'μg/dL', normal: '240–370', status: 'high', trend: 'stable' },
      { name: 'Reticulocyte Count', value: 1.8, unit: '%', normal: '0.5–1.5', status: 'high', trend: 'rising' },
      { name: 'TSH', value: 8.4, unit: 'mIU/L', normal: '0.4–4.0', status: 'high', trend: 'stable' },
      { name: 'Free T4', value: 0.6, unit: 'ng/dL', normal: '0.8–1.8', status: 'low', trend: 'stable' },
      { name: 'Iron Level', value: 28, unit: 'μg/dL', normal: '60–170', status: 'low', trend: 'rising' },
    ],
    medications: [
      { name: 'Ferrous Sulfate', dosage: '200 mg', frequency: 'Three times daily with meals', status: 'active', organ_system: 'Haematology', prescribed_by: 'Dr. Meera Patel', start_date: daysAgo(2) },
      { name: 'Levothyroxine', dosage: '50 mcg', frequency: 'Once daily, fasting', status: 'active', organ_system: 'Endocrine', prescribed_by: 'Dr. Meera Patel', start_date: daysAgo(1) },
      { name: 'Folic Acid', dosage: '5 mg', frequency: 'Once daily', status: 'active', organ_system: 'Haematology', prescribed_by: 'Dr. Meera Patel', start_date: daysAgo(2) },
      { name: 'Vitamin C', dosage: '500 mg', frequency: 'Twice daily with iron', status: 'active', organ_system: 'General', prescribed_by: 'Dr. Meera Patel', start_date: daysAgo(2) },
    ],
    timeline: [
      { event_type: 'admission', event_date: daysAgo(2), title: 'Emergency Admission', description: 'Patient presented with extreme fatigue, exertional breathlessness, and palpitations for 3 weeks. Pallor marked. BP 108/70.', performed_by: 'Dr. Meera Patel', icon: 'bed' },
      { event_type: 'lab', event_date: daysAgo(2), title: 'CBC Done — Critical Hb 7.2', description: 'Complete blood count reveals Hemoglobin 7.2 g/dL, MCV 72 (microcytic, hypochromic). Iron deficiency pattern confirmed.', performed_by: 'Lab Team', icon: 'flask' },
      { event_type: 'diagnosis', event_date: daysAgo(1), title: 'Iron Deficiency Anaemia + Hypothyroidism', description: 'Ferritin 8, TIBC 480 confirming severe iron deficiency. TSH 8.4 indicating hypothyroidism. Both conditions being treated concurrently.', performed_by: 'Dr. Meera Patel', icon: 'stethoscope' },
      { event_type: 'medication', event_date: daysAgo(1), title: 'Treatment Protocol Started', description: 'Ferrous Sulfate 200mg TDS, Folic acid 5mg, Vitamin C 500mg for absorption, Levothyroxine 50mcg initiated.', performed_by: 'Dr. Meera Patel', icon: 'pill' },
      { event_type: 'note', event_date: daysAgo(0), title: 'Morning Review', description: 'Patient feels slightly better. Heart rate improving. Hb on trajectory — expect +1 g/dL per week with iron. Transfusion threshold Hb <6.5 (not yet needed).', performed_by: 'Dr. Meera Patel', icon: 'notepad' },
    ],
    alerts: [
      { severity: 'warning', message: 'Hemoglobin critically low at 7.2 g/dL — transfusion threshold approaching', time: '4h ago' },
      { severity: 'info', message: 'TSH elevated at 8.4 — Levothyroxine initiated today', time: '6h ago' },
    ],
    scans: [],
    ai_summary: 'Priya Sharma, 38-year-old female, admitted with severe iron deficiency anaemia (Hb 7.2 g/dL) and concurrent hypothyroidism (TSH 8.4). Microcytic hypochromic picture with depleted ferritin stores. Currently receiving iron supplementation with Vitamin C for absorption enhancement and Levothyroxine for thyroid. Expected Hb recovery 1 g/dL/week. Monitor for transfusion threshold of 6.5.',
    ai_followups: ['Repeat CBC in 72 hours', 'Coeliac antibodies (Anti-TTG) to rule out malabsorption', 'IV Iron infusion if oral therapy inadequate', 'Gynaecology consult for menstrual blood loss assessment', 'Repeat TSH in 6 weeks'],
    ai_risk_alerts: ['Anaemia-induced cardiac stress — tachycardia HR 102', 'Transfusion may be needed if Hb drops below 6.5'],
    voice_overview: 'Patient Priya Sharma, 38 year old female. General Ward Bed 7. Moderate status. Severe iron deficiency anaemia with hemoglobin at 7.2, critically low. Concurrent hypothyroidism with TSH at 8.4. On iron supplementation and Levothyroxine. Not yet at transfusion threshold. Monitor closely.',
    organ_narrations: {
      thyroid: 'Thyroid gland showing subclinical to overt hypothyroidism. TSH 8.4, Free T4 0.6, both abnormal. Levothyroxine 50 micrograms initiated today fasting. Expect TSH normalisation in 6 to 8 weeks. Symptoms of fatigue may overlap with anaemia.',
      intestines: 'Intestinal iron absorption impaired. High TIBC at 480 with very low ferritin of 8. Coeliac disease workup pending. Vitamin C co-administration to enhance non-haem iron absorption. Consider IV iron infusion if oral therapy response is inadequate.',
      heart: 'Compensatory tachycardia — heart rate 102 beats per minute. Expected in severe anaemia as heart increases cardiac output to compensate for reduced oxygen-carrying capacity. Should normalise as haemoglobin rises. No intrinsic cardiac pathology.',
    },
    active_alerts_count: 2,
  },

  // ─────────────────────────────────────────────
  // PATIENT 3 — ARJUN MEHTA (CRITICAL)
  // ─────────────────────────────────────────────
  {
    id: 'P-003',
    name: 'Arjun Mehta',
    age: 67,
    gender: 'Male',
    blood_group: 'A+',
    weight: 82,
    height: 168,
    bmi: 29.1,
    status: 'critical',
    ward: 'Cardiac ICU',
    bed_number: '1',
    department: 'Cardiology',
    primary_diagnosis: 'Acute Myocardial Infarction (STEMI)',
    secondary_conditions: ['Hyperlipidaemia', 'Type 2 Diabetes'],
    admitting_doctor: 'Dr. Rajiv Nair',
    admission_date: daysAgo(3),
    emergency_contact: 'Kavita Mehta — +91 91234 56789',
    allergies: ['Beta-blockers (relative)'],
    surgical_history: ['CABG (2018)', 'Hernia repair (2010)'],
    avatar_initials: 'AM',
    avatar_color: '#ff4757',
    vitals: {
      heart_rate: 88, bp_systolic: 100, bp_diastolic: 65,
      oxygen_saturation: 92, temperature: 37.2, glucose: 180, respiratory_rate: 22,
    },
    vitals_history: generateVitalsHistory(88, 100, 65, 92, 37.2, 180, 22),
    organ_conditions: {
      brain: { severity: 'normal', condition: 'No stroke, NIHSS 0', shortName: 'Brain' },
      heart: { severity: 'critical', condition: 'STEMI — Post-PCI, LAD territory infarct', shortName: 'Heart' },
      left_lung: { severity: 'moderate', condition: 'Pleural effusion, mild', shortName: 'Left Lung' },
      right_lung: { severity: 'normal', condition: 'Clear bilaterally', shortName: 'Right Lung' },
      liver: { severity: 'normal', condition: 'No hepatic involvement', shortName: 'Liver' },
      left_kidney: { severity: 'normal', condition: 'Normal renal function', shortName: 'Left Kidney' },
      right_kidney: { severity: 'normal', condition: 'Normal renal function', shortName: 'Right Kidney' },
      stomach: { severity: 'normal', condition: 'No GI abnormality', shortName: 'Stomach' },
      pancreas: { severity: 'normal', condition: 'Mild glucose elevation, DM', shortName: 'Pancreas' },
      intestines: { severity: 'normal', condition: 'No bowel abnormality', shortName: 'Intestines' },
      spine: { severity: 'normal', condition: 'No spinal pathology', shortName: 'Spine' },
      thyroid: { severity: 'normal', condition: 'Euthyroid', shortName: 'Thyroid' },
      bladder: { severity: 'normal', condition: 'No urinary symptoms', shortName: 'Bladder' },
    },
    lab_values: [
      { name: 'Troponin I', value: 45.2, unit: 'ng/mL', normal: '<0.04', status: 'critical', trend: 'falling' },
      { name: 'CK-MB', value: 180, unit: 'U/L', normal: '<25', status: 'critical', trend: 'falling' },
      { name: 'LDL Cholesterol', value: 210, unit: 'mg/dL', normal: '<100', status: 'high', trend: 'stable' },
      { name: 'HDL Cholesterol', value: 32, unit: 'mg/dL', normal: '>40', status: 'low', trend: 'stable' },
      { name: 'BNP', value: 890, unit: 'pg/mL', normal: '<100', status: 'critical', trend: 'falling' },
      { name: 'D-Dimer', value: 1.8, unit: 'mg/L', normal: '<0.5', status: 'high', trend: 'stable' },
      { name: 'Glucose', value: 180, unit: 'mg/dL', normal: '70–100', status: 'high', trend: 'stable' },
    ],
    medications: [
      { name: 'Aspirin', dosage: '325 mg', frequency: 'Once daily', status: 'active', organ_system: 'Cardiovascular', prescribed_by: 'Dr. Rajiv Nair', start_date: daysAgo(3) },
      { name: 'Clopidogrel', dosage: '75 mg', frequency: 'Once daily', status: 'active', organ_system: 'Cardiovascular', prescribed_by: 'Dr. Rajiv Nair', start_date: daysAgo(3) },
      { name: 'Atorvastatin', dosage: '80 mg', frequency: 'Once daily at night', status: 'active', organ_system: 'Cardiovascular', prescribed_by: 'Dr. Rajiv Nair', start_date: daysAgo(3) },
      { name: 'Heparin Infusion', dosage: 'Weight-based protocol', frequency: 'Continuous IV', status: 'active', organ_system: 'Cardiovascular', prescribed_by: 'Dr. Rajiv Nair', start_date: daysAgo(3) },
      { name: 'Metoprolol', dosage: '25 mg', frequency: 'Twice daily', status: 'active', organ_system: 'Cardiovascular', prescribed_by: 'Dr. Rajiv Nair', start_date: daysAgo(2) },
      { name: 'Nitroglycerin', dosage: 'PRN sublingual', frequency: 'As needed for chest pain', status: 'active', organ_system: 'Cardiovascular', prescribed_by: 'Dr. Rajiv Nair', start_date: daysAgo(3) },
    ],
    timeline: [
      { event_type: 'admission', event_date: daysAgo(3), title: 'Emergency Admission — STEMI Alert', description: 'Patient rushed in with crushing substernal chest pain, radiation to left arm, diaphoresis. ECG confirmed anterior STEMI. Door-to-balloon time 48 minutes.', performed_by: 'Dr. Rajiv Nair', icon: 'bed' },
      { event_type: 'procedure', event_date: daysAgo(3), title: 'Emergency PCI + Stent Placement', description: 'Emergent cardiac catheterization. 100% LAD occlusion found and treated. Drug-eluting stent placed successfully. TIMI III flow achieved.', performed_by: 'Dr. Rajiv Nair', icon: 'activity' },
      { event_type: 'lab', event_date: daysAgo(3), title: 'Cardiac Enzymes Elevated', description: 'Troponin I peaked at 67.4 ng/mL (now trending down at 45.2). CK-MB 180. BNP 890 — heart failure marker elevated.', performed_by: 'Lab Team', icon: 'flask' },
      { event_type: 'scan', event_date: daysAgo(2), title: 'Post-PCI Chest X-Ray', description: 'Stent visible in LAD territory. Mild pleural effusion on left side. Lung fields show mild congestion.', performed_by: 'Radiology Team', icon: 'scan' },
      { event_type: 'note', event_date: daysAgo(2), title: 'Cardiac ICU Day 2', description: 'Patient hemodynamically stable post-PCI. BP 100/65. Troponin trending down. Echo ordered for functional assessment. Dual antiplatelet and statin therapy ongoing.', performed_by: 'Dr. Rajiv Nair', icon: 'notepad' },
      { event_type: 'procedure', event_date: daysAgo(1), title: 'Echocardiogram Scheduled', description: 'Bedside echo performed. EF estimated 40–45%. Anterior wall motion abnormality confirmed. Medical management optimised.', performed_by: 'Dr. Rajiv Nair', icon: 'activity' },
    ],
    alerts: [
      { severity: 'critical', message: 'Cardiac enzymes elevated — Troponin I 45.2 ng/mL (post-PCI trending down)', time: '2h ago' },
      { severity: 'critical', message: 'Oxygen saturation 92% — Supplemental O2 4L/min via face mask', time: '3h ago' },
      { severity: 'warning', message: 'BNP 890 pg/mL — signs of cardiac failure, monitor fluid balance', time: '5h ago' },
    ],
    scans: [
      { type: 'XRAY', organ: 'Chest (Post-PCI)', date: daysAgo(2), ai_description: 'Stent visible in LAD territory. Mild pleural effusion left side. Mild bilateral pulmonary congestion. Cardiac silhouette upper normal. No pneumothorax.', doctor_notes: 'Post-stent result satisfactory. Monitor effusion. Repeat echo in 48h.', thumbnail_color: '#1a1a30' },
    ],
    ai_summary: 'Arjun Mehta, 67-year-old male, presented with anterior STEMI — 100% LAD occlusion treated with emergency PCI and drug-eluting stent. Post-procedure hemodynamically stable with Troponin trending down. Ejection fraction estimated 40–45% — moderate systolic dysfunction. At risk for post-MI heart failure. Dual antiplatelet therapy and high-intensity statin are critical long-term.',
    ai_followups: ['Repeat echocardiogram in 5 days', 'Cardiac rehabilitation enrollment', 'LDL target <70 mg/dL — statin uptitration', 'Cardiology follow-up at 2 weeks post-discharge', 'Patient education: smoking cessation, diet, activity'],
    ai_risk_alerts: ['Post-MI cardiogenic shock risk', 'LV remodelling risk — EF 40–45%', 'Hypotension BP 100/65 — close monitoring'],
    voice_overview: 'Patient Arjun Mehta, 67 year old male. Cardiac ICU Bed 1, critical status. Anterior STEMI treated with emergency PCI — drug-eluting stent placed in LAD. Troponin trending down from peak 67 to 45. Ejection fraction 40 to 45 percent. Blood pressure low at 100 over 65. Oxygen saturation 92 percent on supplemental oxygen.',
    organ_narrations: {
      heart: 'Critical cardiac event. Anterior STEMI with complete LAD occlusion. Emergency PCI performed — drug-eluting stent placed. Troponin I still elevated at 45.2, trending down from peak. Ejection fraction 40 to 45 percent — moderate dysfunction. BNP 890 indicating early heart failure. Dual antiplatelet therapy essential for stent patency.',
      left_lung: 'Mild pleural effusion left side confirmed on chest X-ray post-PCI. Likely reactive to cardiac event and fluid shifts. Oxygen saturation 92 percent — supplemental oxygen 4 litres per minute. Monitor for worsening. Diuresis may be required if effusion enlarges.',
    },
    active_alerts_count: 3,
  },

  // ─────────────────────────────────────────────
  // PATIENT 4 — SUNITA PATEL (MODERATE)
  // ─────────────────────────────────────────────
  {
    id: 'P-004',
    name: 'Sunita Patel',
    age: 45,
    gender: 'Female',
    blood_group: 'AB+',
    weight: 64,
    height: 158,
    bmi: 25.6,
    status: 'moderate',
    ward: 'Hepatology Ward',
    bed_number: '4',
    department: 'Gastroenterology',
    primary_diagnosis: 'Liver Cirrhosis (Child-Pugh B)',
    secondary_conditions: ['Portal Hypertension', 'Mild Ascites'],
    admitting_doctor: 'Dr. Priya Krishnan',
    admission_date: daysAgo(5),
    emergency_contact: 'Rakesh Patel — +91 99887 76655',
    allergies: ['Contrast Media'],
    surgical_history: ['Cholecystectomy (2016)'],
    avatar_initials: 'SP',
    avatar_color: '#ffb347',
    vitals: {
      heart_rate: 78, bp_systolic: 145, bp_diastolic: 92,
      oxygen_saturation: 98, temperature: 37.0, glucose: 105, respiratory_rate: 16,
    },
    vitals_history: generateVitalsHistory(78, 145, 92, 98, 37.0, 105, 16),
    organ_conditions: {
      brain: { severity: 'normal', condition: 'No hepatic encephalopathy — oriented x3', shortName: 'Brain' },
      heart: { severity: 'normal', condition: 'Normal cardiac function', shortName: 'Heart' },
      left_lung: { severity: 'normal', condition: 'Clear bilateral lung fields', shortName: 'Left Lung' },
      right_lung: { severity: 'normal', condition: 'Clear bilaterally', shortName: 'Right Lung' },
      liver: { severity: 'moderate', condition: 'Cirrhosis Child-Pugh B — nodular, echogenic', shortName: 'Liver' },
      left_kidney: { severity: 'normal', condition: 'Normal renal function', shortName: 'Left Kidney' },
      right_kidney: { severity: 'normal', condition: 'Normal renal function', shortName: 'Right Kidney' },
      stomach: { severity: 'moderate', condition: 'Small oesophageal varices found on endoscopy', shortName: 'Stomach' },
      pancreas: { severity: 'normal', condition: 'No pancreatic pathology', shortName: 'Pancreas' },
      intestines: { severity: 'moderate', condition: 'Portal hypertensive gastropathy, mild ascites', shortName: 'Intestines' },
      spine: { severity: 'normal', condition: 'No spinal pathology', shortName: 'Spine' },
      thyroid: { severity: 'normal', condition: 'Euthyroid', shortName: 'Thyroid' },
      bladder: { severity: 'normal', condition: 'Normal urinary function', shortName: 'Bladder' },
    },
    lab_values: [
      { name: 'ALT', value: 145, unit: 'U/L', normal: '7–56', status: 'high', trend: 'stable' },
      { name: 'AST', value: 132, unit: 'U/L', normal: '10–40', status: 'high', trend: 'stable' },
      { name: 'Bilirubin (Total)', value: 3.8, unit: 'mg/dL', normal: '0.1–1.2', status: 'high', trend: 'stable' },
      { name: 'Albumin', value: 2.8, unit: 'g/dL', normal: '3.5–5.0', status: 'low', trend: 'stable' },
      { name: 'PT/INR', value: 1.8, unit: '', normal: '0.8–1.2', status: 'high', trend: 'stable' },
      { name: 'GGT', value: 220, unit: 'U/L', normal: '<55', status: 'high', trend: 'stable' },
      { name: 'Platelet Count', value: 88, unit: 'K/μL', normal: '150–400', status: 'low', trend: 'stable' },
    ],
    medications: [
      { name: 'Propranolol', dosage: '40 mg', frequency: 'Twice daily', status: 'active', organ_system: 'GI/Cardiovascular', prescribed_by: 'Dr. Priya Krishnan', start_date: daysAgo(5) },
      { name: 'Spironolactone', dosage: '100 mg', frequency: 'Once daily', status: 'active', organ_system: 'Renal', prescribed_by: 'Dr. Priya Krishnan', start_date: daysAgo(5) },
      { name: 'Lactulose', dosage: '20 mL', frequency: 'Three times daily', status: 'active', organ_system: 'GI', prescribed_by: 'Dr. Priya Krishnan', start_date: daysAgo(4) },
      { name: 'Vitamin K', dosage: '10 mg IV', frequency: 'Once daily x 3 days', status: 'active', organ_system: 'Haematology', prescribed_by: 'Dr. Priya Krishnan', start_date: daysAgo(3) },
    ],
    timeline: [
      { event_type: 'admission', event_date: daysAgo(5), title: 'Admission — Abdominal Distension + Jaundice', description: 'Patient admitted with 2-week history of progressive abdominal distension, jaundice, and fatigue. Known alcohol history.', performed_by: 'Dr. Priya Krishnan', icon: 'bed' },
      { event_type: 'scan', event_date: daysAgo(4), title: 'Ultrasound Abdomen', description: 'Echogenic liver with nodular surface consistent with cirrhosis. Mild ascites present. Splenomegaly noted (span 14 cm). Portal vein diameter 14mm — dilated.', performed_by: 'Radiology Team', icon: 'scan' },
      { event_type: 'procedure', event_date: daysAgo(3), title: 'Upper GI Endoscopy', description: 'Small oesophageal varices (Grade I) found. No active bleeding. Propranolol for variceal prophylaxis. Repeat endoscopy in 6 months.', performed_by: 'Dr. Priya Krishnan', icon: 'activity' },
      { event_type: 'note', event_date: daysAgo(2), title: 'Nutrition Consult', description: 'Dietician review — protein-adequate, sodium-restricted diet. 1500 kcal/day. Small frequent meals. No raw seafood. Zinc supplementation added.', performed_by: 'Nutrition Team', icon: 'notepad' },
      { event_type: 'note', event_date: daysAgo(0), title: 'Day 5 — Stable', description: 'Patient clinically stable. No fresh ascites on examination. Liver enzymes plateau. Albumin borderline. Plan: discharge in 2–3 days with close follow-up.', performed_by: 'Dr. Priya Krishnan', icon: 'notepad' },
    ],
    alerts: [
      { severity: 'warning', message: 'INR 1.8 elevated — bleeding risk, vitamin K administered', time: '8h ago' },
      { severity: 'info', message: 'Platelet count 88K — thrombocytopaenia secondary to splenomegaly', time: '10h ago' },
    ],
    scans: [
      { type: 'ULTRASOUND', organ: 'Abdomen', date: daysAgo(4), ai_description: 'Echogenic liver with nodular surface consistent with cirrhosis. Mild ascites present. Splenomegaly (span 14 cm). Portal vein 14mm — dilated, consistent with portal hypertension. No focal hepatic lesion identified.', doctor_notes: 'Monitor ascites. AFP to rule out HCC. Next US in 6 months.', thumbnail_color: '#1a2030' },
    ],
    ai_summary: 'Sunita Patel, 45-year-old female, admitted with decompensated liver cirrhosis Child-Pugh B secondary to alcohol. Ultrasound confirms nodular cirrhosis, mild ascites, and splenomegaly with dilated portal vein. Grade I oesophageal varices found on endoscopy. LFTs elevated — ALT 145, AST 132, Bilirubin 3.8. Coagulopathy present (INR 1.8). Currently stable on medical management.',
    ai_followups: ['AFP tumour marker to screen HCC', 'MELD score calculation for transplant listing', 'Repeat LFTs in 48 hours', 'Alcohol cessation support mandatory', 'Repeat endoscopy in 6 months'],
    ai_risk_alerts: ['Variceal bleeding risk — Grade I varices', 'Coagulopathy — INR 1.8', 'Hepatic encephalopathy risk'],
    voice_overview: 'Patient Sunita Patel, 45 year old female. Hepatology Ward Bed 4, moderate status. Liver cirrhosis Child-Pugh B. Ultrasound confirms nodular liver, mild ascites, and splenomegaly. Grade I oesophageal varices found on endoscopy. Bilirubin 3.8, INR 1.8 indicating impaired synthetic function. Currently stable on Propranolol, Spironolactone, and Lactulose.',
    organ_narrations: {
      liver: 'Liver shows moderate to severe cirrhotic changes. Nodular echogenic surface on ultrasound. ALT 145 and AST 132, both significantly elevated. Bilirubin 3.8 indicating impaired bilirubin processing. Albumin low at 2.8, reflecting reduced synthetic function. Child-Pugh B classification. MELD score estimation pending for transplant listing consideration.',
      stomach: 'Oesophageal varices Grade one found on upper GI endoscopy. Propranolol 40 milligrams twice daily as primary prophylaxis to reduce portal pressure and variceal bleed risk. No active bleeding at time of scope. Portal hypertensive gastropathy also noted.',
      intestines: 'Portal hypertension causing raised intra-portal pressure with resultant mild ascites. Spironolactone 100 milligrams managing ascites through aldosterone blockade. Lactulose three times daily to prevent hepatic encephalopathy via ammonia excretion. Low sodium diet critical.',
    },
    active_alerts_count: 2,
  },

  // ─────────────────────────────────────────────
  // PATIENT 5 — VIKRAM SINGH (STABLE)
  // ─────────────────────────────────────────────
  {
    id: 'P-005',
    name: 'Vikram Singh',
    age: 29,
    gender: 'Male',
    blood_group: 'O-',
    weight: 74,
    height: 178,
    bmi: 23.4,
    status: 'stable',
    ward: 'Surgical Ward',
    bed_number: '12',
    department: 'General Surgery',
    primary_diagnosis: 'Post-Laparoscopic Appendectomy (Day 3)',
    secondary_conditions: [],
    admitting_doctor: 'Dr. Suresh Kumar',
    admission_date: daysAgo(3),
    emergency_contact: 'Ritika Singh — +91 95432 10987',
    allergies: [],
    surgical_history: ['Laparoscopic Appendectomy (Day 0 of this admission)'],
    avatar_initials: 'VS',
    avatar_color: '#00ff88',
    vitals: {
      heart_rate: 72, bp_systolic: 118, bp_diastolic: 76,
      oxygen_saturation: 99, temperature: 37.1, glucose: 95, respiratory_rate: 14,
    },
    vitals_history: generateVitalsHistory(72, 118, 76, 99, 37.1, 95, 14),
    organ_conditions: {
      brain: { severity: 'normal', condition: 'Fully alert and oriented', shortName: 'Brain' },
      heart: { severity: 'normal', condition: 'Normal sinus rhythm', shortName: 'Heart' },
      left_lung: { severity: 'normal', condition: 'Clear bilaterally', shortName: 'Left Lung' },
      right_lung: { severity: 'normal', condition: 'Clear bilaterally', shortName: 'Right Lung' },
      liver: { severity: 'normal', condition: 'Normal hepatic function', shortName: 'Liver' },
      left_kidney: { severity: 'normal', condition: 'Normal renal function', shortName: 'Left Kidney' },
      right_kidney: { severity: 'normal', condition: 'Normal renal function', shortName: 'Right Kidney' },
      stomach: { severity: 'normal', condition: 'Tolerating oral diet', shortName: 'Stomach' },
      pancreas: { severity: 'normal', condition: 'Normal endocrine function', shortName: 'Pancreas' },
      intestines: { severity: 'normal', condition: 'Post-appendectomy — bowel sounds present, tolerating solids', shortName: 'Intestines' },
      spine: { severity: 'normal', condition: 'Ambulatory, no spinal issues', shortName: 'Spine' },
      thyroid: { severity: 'normal', condition: 'Euthyroid', shortName: 'Thyroid' },
      bladder: { severity: 'normal', condition: 'Normal urinary function', shortName: 'Bladder' },
    },
    lab_values: [
      { name: 'WBC', value: 11.2, unit: 'K/μL', normal: '4.5–11.0', status: 'high', trend: 'falling' },
      { name: 'CRP', value: 45, unit: 'mg/L', normal: '<10', status: 'high', trend: 'falling' },
      { name: 'Hemoglobin', value: 13.8, unit: 'g/dL', normal: '13.5–17.5', status: 'normal', trend: 'stable' },
      { name: 'Neutrophils', value: 7.8, unit: 'K/μL', normal: '1.8–7.5', status: 'high', trend: 'falling' },
      { name: 'Platelets', value: 285, unit: 'K/μL', normal: '150–400', status: 'normal', trend: 'stable' },
    ],
    medications: [
      { name: 'Cefazolin', dosage: '1 g IV', frequency: 'Every 8 hours', status: 'active', organ_system: 'General (Antibiotic)', prescribed_by: 'Dr. Suresh Kumar', start_date: daysAgo(3) },
      { name: 'Paracetamol', dosage: '1 g IV/PO', frequency: 'Every 6 hours', status: 'active', organ_system: 'General (Analgesia)', prescribed_by: 'Dr. Suresh Kumar', start_date: daysAgo(3) },
      { name: 'Tramadol', dosage: '50 mg', frequency: 'Every 8 hours PRN', status: 'active', organ_system: 'General (Analgesia)', prescribed_by: 'Dr. Suresh Kumar', start_date: daysAgo(3) },
    ],
    timeline: [
      { event_type: 'admission', event_date: daysAgo(3), title: 'Emergency Admission — Acute Abdomen', description: 'Patient arrived with severe right iliac fossa pain for 18 hours, nausea, vomiting, fever 38.2°C. Clinical Alvarado score 8.', performed_by: 'Dr. Suresh Kumar', icon: 'bed' },
      { event_type: 'scan', event_date: daysAgo(3), title: 'Ultrasound Confirmed Appendicitis', description: 'Ultrasound abdomen: non-compressible appendix 8mm diameter, periappendiceal fat stranding. Acute appendicitis confirmed. Booked for emergency OR.', performed_by: 'Radiology Team', icon: 'scan' },
      { event_type: 'procedure', event_date: daysAgo(3), title: 'Emergency Laparoscopic Appendectomy', description: 'Laparoscopic appendectomy performed under GA. Suppurative appendicitis found, no perforation. 3-port technique. Specimen sent to histology.', performed_by: 'Dr. Suresh Kumar', icon: 'activity' },
      { event_type: 'note', event_date: daysAgo(2), title: 'Post-Op Day 1 — Recovery Good', description: 'Patient recovering well. Mild port site pain managed with analgesia. Tolerating sips of water. WBC trending down. Apyrexial.', performed_by: 'Dr. Suresh Kumar', icon: 'notepad' },
      { event_type: 'note', event_date: daysAgo(1), title: 'Day 2 — Tolerating Diet', description: 'Advancing to soft diet. Ambulating independently. CRP falling. IV antibiotics continuing. Port sites clean.', performed_by: 'Nursing Staff', icon: 'notepad' },
      { event_type: 'note', event_date: daysAgo(0), title: 'Day 3 — Discharge Planned Tomorrow', description: 'Patient excellent. Full diet tolerated. Walking well. Switch to oral antibiotics. Discharge planned tomorrow morning. Follow-up in 1 week for wound review.', performed_by: 'Dr. Suresh Kumar', icon: 'notepad' },
    ],
    alerts: [],
    scans: [
      { type: 'ULTRASOUND', organ: 'Abdomen', date: daysAgo(3), ai_description: 'Non-compressible appendix 8mm diameter with periappendiceal fat stranding consistent with acute appendicitis. No perforation. No free fluid. Visualised appendix tip inflamed.', doctor_notes: 'Confirmed appendicitis. Proceed to emergency OR.', thumbnail_color: '#0f2020' },
    ],
    ai_summary: 'Vikram Singh, 29-year-old male, admitted with acute appendicitis. Emergency laparoscopic appendectomy performed successfully — suppurative appendicitis, no perforation. Post-operative Day 3, recovering excellently. WBC and CRP trending down. Tolerating full diet, ambulating well. Planned for discharge tomorrow with oral antibiotics and outpatient follow-up.',
    ai_followups: ['Discharge tomorrow morning', 'Oral antibiotics 5 days (Cephalexin 500mg TDS)', 'Wound review in 7 days', 'Histology results follow-up in 2 weeks', 'Activity restrictions: no heavy lifting 4 weeks'],
    ai_risk_alerts: [],
    voice_overview: 'Patient Vikram Singh, 29 year old male. Surgical Ward Bed 12, stable. Post-laparoscopic appendectomy Day 3 — recovering excellently. Vitals all normal. WBC and CRP trending down. Tolerating full diet and ambulating independently. Discharge planned tomorrow. No active concerns.',
    organ_narrations: {
      intestines: 'Bowel sounds present and active. Tolerating solid diet Day 3 post-appendectomy. Laparoscopic appendectomy was for suppurative appendicitis without perforation. Wound sites clean. No signs of anastomotic leak or ileus. Normal bowel function resuming.',
    },
    active_alerts_count: 0,
  },

  // ─────────────────────────────────────────────
  // PATIENT 6 — MEENA IYER (CRITICAL)
  // ─────────────────────────────────────────────
  {
    id: 'P-006',
    name: 'Meena Iyer',
    age: 72,
    gender: 'Female',
    blood_group: 'B-',
    weight: 52,
    height: 155,
    bmi: 21.6,
    status: 'critical',
    ward: 'Respiratory ICU',
    bed_number: '2',
    department: 'Pulmonology',
    primary_diagnosis: 'Severe Community-Acquired Pneumonia',
    secondary_conditions: ['COPD Exacerbation', 'Type 2 Respiratory Failure'],
    admitting_doctor: 'Dr. Kavitha Menon',
    admission_date: daysAgo(2),
    emergency_contact: 'Suresh Iyer — +91 98765 12340',
    allergies: ['Amoxicillin', 'Aspirin'],
    surgical_history: ['Hysterectomy (2005)'],
    avatar_initials: 'MI',
    avatar_color: '#ff4757',
    vitals: {
      heart_rate: 108, bp_systolic: 132, bp_diastolic: 84,
      oxygen_saturation: 88, temperature: 38.9, glucose: 115, respiratory_rate: 28,
    },
    vitals_history: generateVitalsHistory(108, 132, 84, 88, 38.9, 115, 28),
    organ_conditions: {
      brain: { severity: 'normal', condition: 'Alert, mildly confused — hypoxia related', shortName: 'Brain' },
      heart: { severity: 'moderate', condition: 'Cor pulmonale — right heart strain from hypoxia', shortName: 'Heart' },
      left_lung: { severity: 'critical', condition: 'Severe pneumonia — bilateral consolidation', shortName: 'Left Lung' },
      right_lung: { severity: 'critical', condition: 'Severe pneumonia — right lower lobe most affected', shortName: 'Right Lung' },
      liver: { severity: 'normal', condition: 'Normal hepatic function', shortName: 'Liver' },
      left_kidney: { severity: 'normal', condition: 'Normal renal function', shortName: 'Left Kidney' },
      right_kidney: { severity: 'normal', condition: 'Normal renal function', shortName: 'Right Kidney' },
      stomach: { severity: 'normal', condition: 'PPI prophylaxis, tolerating NG feeds', shortName: 'Stomach' },
      pancreas: { severity: 'normal', condition: 'Normal endocrine function', shortName: 'Pancreas' },
      intestines: { severity: 'normal', condition: 'No bowel abnormality', shortName: 'Intestines' },
      spine: { severity: 'normal', condition: 'No spinal pathology', shortName: 'Spine' },
      thyroid: { severity: 'normal', condition: 'Euthyroid', shortName: 'Thyroid' },
      bladder: { severity: 'normal', condition: 'Foley catheter in situ — monitoring UO', shortName: 'Bladder' },
    },
    lab_values: [
      { name: 'WBC', value: 18.4, unit: 'K/μL', normal: '4.5–11.0', status: 'critical', trend: 'stable' },
      { name: 'CRP', value: 210, unit: 'mg/L', normal: '<10', status: 'critical', trend: 'stable' },
      { name: 'Procalcitonin', value: 3.2, unit: 'ng/mL', normal: '<0.1', status: 'critical', trend: 'stable' },
      { name: 'PaO2', value: 58, unit: 'mmHg', normal: '75–100', status: 'low', trend: 'stable' },
      { name: 'PaCO2', value: 52, unit: 'mmHg', normal: '35–45', status: 'high', trend: 'stable' },
      { name: 'pH', value: 7.31, unit: '', normal: '7.35–7.45', status: 'low', trend: 'stable' },
      { name: 'Lactate', value: 2.8, unit: 'mmol/L', normal: '<2.0', status: 'high', trend: 'stable' },
    ],
    medications: [
      { name: 'Meropenem', dosage: '1 g IV', frequency: 'Every 8 hours', status: 'active', organ_system: 'Respiratory (Antibiotic)', prescribed_by: 'Dr. Kavitha Menon', start_date: daysAgo(2) },
      { name: 'Azithromycin', dosage: '500 mg IV', frequency: 'Once daily', status: 'active', organ_system: 'Respiratory (Antibiotic)', prescribed_by: 'Dr. Kavitha Menon', start_date: daysAgo(2) },
      { name: 'Methylprednisolone', dosage: '40 mg IV', frequency: 'Every 12 hours', status: 'active', organ_system: 'Respiratory (Steroid)', prescribed_by: 'Dr. Kavitha Menon', start_date: daysAgo(1) },
      { name: 'Salbutamol Nebulisation', dosage: '2.5 mg', frequency: 'Every 4 hours via nebuliser', status: 'active', organ_system: 'Respiratory (Bronchodilator)', prescribed_by: 'Dr. Kavitha Menon', start_date: daysAgo(2) },
      { name: 'Oxygen Therapy', dosage: '4 L/min via Venturi mask', frequency: 'Continuous', status: 'active', organ_system: 'Respiratory', prescribed_by: 'Dr. Kavitha Menon', start_date: daysAgo(2) },
      { name: 'Ipratropium Bromide', dosage: '500 mcg', frequency: 'Every 6 hours via nebuliser', status: 'active', organ_system: 'Respiratory (Bronchodilator)', prescribed_by: 'Dr. Kavitha Menon', start_date: daysAgo(1) },
    ],
    timeline: [
      { event_type: 'admission', event_date: daysAgo(2), title: 'Emergency Admission — Respiratory Distress', description: 'Patient admitted with 3-day history of productive cough, high fever 39.2°C, progressive dyspnoea. SpO2 84% on room air. CURB-65 score 4.', performed_by: 'Dr. Kavitha Menon', icon: 'bed' },
      { event_type: 'scan', event_date: daysAgo(2), title: 'Chest X-Ray — Bilateral Consolidation', description: 'Bilateral patchy consolidations consistent with severe CAP. Right lower lobe most severely affected. Hyperinflated lungs consistent with COPD background.', performed_by: 'Radiology Team', icon: 'scan' },
      { event_type: 'lab', event_date: daysAgo(2), title: 'Sepsis Markers Critical', description: 'WBC 18.4, CRP 210, Procalcitonin 3.2 — confirming bacterial pneumonia with sepsis. Blood cultures x2 sent. ABG: PaO2 58, PaCO2 52 — type 2 respiratory failure.', performed_by: 'Lab Team', icon: 'flask' },
      { event_type: 'medication', event_date: daysAgo(2), title: 'IV Antibiotics + O2 Therapy Started', description: 'Meropenem + Azithromycin dual antibiotic cover. Oxygen 4L/min Venturi mask. Salbutamol nebulisation started for bronchospasm.', performed_by: 'Dr. Kavitha Menon', icon: 'pill' },
      { event_type: 'procedure', event_date: daysAgo(1), title: 'Escalated to Respiratory ICU', description: 'No improvement on ward. Respiratory rate 28, SpO2 88% on 4L O2. Escalated to Respiratory ICU. Pulmonology consulted. CPAP considered.', performed_by: 'Dr. Kavitha Menon', icon: 'activity' },
      { event_type: 'medication', event_date: daysAgo(1), title: 'Steroids Added', description: 'Methylprednisolone 40mg BD added for COPD exacerbation and inflammatory response. Ipratropium added to nebulisation regimen.', performed_by: 'Dr. Kavitha Menon', icon: 'pill' },
      { event_type: 'note', event_date: daysAgo(0), title: 'Respiratory ICU Review', description: 'SpO2 now 88% on 4L O2 (improved from 84%). Fever persisting 38.9°C. Blood culture final report pending. RR 28, still elevated. CPAP threshold: SpO2 <85% sustained.', performed_by: 'Dr. Kavitha Menon', icon: 'notepad' },
    ],
    alerts: [
      { severity: 'critical', message: 'SpO2 critically low at 88% on 4L O2 — CPAP being considered', time: '30 min ago' },
      { severity: 'critical', message: 'Fever 38.9°C — infection markers critically elevated (CRP 210, PCT 3.2)', time: '1h ago' },
      { severity: 'critical', message: 'Respiratory rate 28/min — elevated, close monitoring required', time: '2h ago' },
      { severity: 'warning', message: 'Type 2 respiratory failure — PaO2 58, PaCO2 52, pH 7.31 (acidotic)', time: '4h ago' },
    ],
    scans: [
      { type: 'XRAY', organ: 'Chest', date: daysAgo(2), ai_description: 'Bilateral patchy consolidations consistent with severe community-acquired pneumonia. Right lower lobe most severely affected with dense alveolar opacification. Hyperinflated lungs consistent with COPD background. Increased AP diameter. No pneumothorax. Cardiomegaly right-sided.', doctor_notes: 'Severe CAP on background COPD. Consider CPAP if SpO2 drops below 85%.', thumbnail_color: '#151520' },
    ],
    ai_summary: 'Meena Iyer, 72-year-old female, critically ill in Respiratory ICU with severe community-acquired pneumonia (CURB-65 score 4) on background COPD. Bilateral pneumonic consolidation with right lower lobe most affected. Type 2 respiratory failure: PaO2 58, PaCO2 52. SpO2 88% on 4L O2. Sepsis markers critically elevated. On dual IV antibiotics, steroids, bronchodilators. CPAP threshold approaching.',
    ai_followups: ['Serial ABGs every 6 hours', 'Consider CPAP/NIV if SpO2 < 85%', 'Blood culture results — sensitivity-guided antibiotic switch', 'Repeat CXR in 48 hours', 'Physiotherapy for airway clearance'],
    ai_risk_alerts: ['Impending respiratory failure — NIV imminent', 'Sepsis — SOFA score elevated', 'CO2 retention worsening — monitor pH'],
    voice_overview: 'Patient Meena Iyer, 72 year old female. Respiratory ICU Bed 2, critical status. Severe community-acquired pneumonia with COPD exacerbation. Oxygen saturation critically low at 88 percent on 4 litres oxygen. Fever 38.9 degrees. Respiratory rate 28. Type 2 respiratory failure on ABG. CPAP threshold approaching. Dual antibiotic coverage with steroids and bronchodilators active.',
    organ_narrations: {
      left_lung: 'Left lung shows bilateral patchy consolidation on chest X-ray. Severe pneumonia with alveolar opacification. PaO2 critically low at 58. On Meropenem and Azithromycin dual antibiotic coverage. Salbutamol and Ipratropium nebulisations four-hourly. Consider CPAP if saturations drop below 85 percent.',
      right_lung: 'Right lower lobe most severely affected. Dense consolidation on chest X-ray. Background COPD causing hyperinflation and CO2 retention — PaCO2 52 mmHg. pH 7.31 indicating respiratory acidosis. Steroids added to reduce inflammatory burden. Monitor for requirement of non-invasive ventilation.',
      heart: 'Right heart strain secondary to severe hypoxia — cor pulmonale pattern. Heart rate 108 beats per minute. Tachycardia driven by hypoxia, fever, and sympathetic activation. No primary cardiac pathology. Treat the lung — resolve the cardiac findings.',
    },
    active_alerts_count: 4,
  },
];

// ─────────────────────────────────────────────
// HELPER: Generate 24-hour vitals history
// ─────────────────────────────────────────────
function generateVitalsHistory(hr, sysBase, diaBase, o2, temp, glucose, rr) {
  const data = [];
  for (let i = 23; i >= 0; i--) {
    const t = new Date();
    t.setHours(t.getHours() - i);
    data.push({
      time: `${t.getHours().toString().padStart(2, '0')}:00`,
      heart_rate: Math.round(hr + (Math.random() - 0.5) * 12),
      bp_systolic: Math.round(sysBase + (Math.random() - 0.5) * 10),
      bp_diastolic: Math.round(diaBase + (Math.random() - 0.5) * 6),
      oxygen_saturation: Math.min(100, Math.round(o2 + (Math.random() - 0.5) * 4)),
      temperature: parseFloat((temp + (Math.random() - 0.5) * 0.4).toFixed(1)),
      glucose: Math.round(glucose + (Math.random() - 0.5) * 20),
      respiratory_rate: Math.round(rr + (Math.random() - 0.5) * 4),
    });
  }
  return data;
}

// ─────────────────────────────────────────────
// COMPUTED STATS for dashboard
// ─────────────────────────────────────────────
export const HOSPITAL_STATS = {
  total_admitted: 6,
  critical_patients: 3,
  discharges_today: 2,
  pending_alerts: PATIENTS.reduce((sum, p) => sum + p.active_alerts_count, 0),
};

// ─────────────────────────────────────────────
// LIVE ALERTS FEED (All patients combined)
// ─────────────────────────────────────────────
export const ALL_ALERTS = PATIENTS.flatMap((p) =>
  p.alerts.map((a) => ({ ...a, patient_id: p.id, patient_name: p.name }))
).sort((a, b) => {
  const order = { critical: 0, warning: 1, info: 2 };
  return (order[a.severity] ?? 2) - (order[b.severity] ?? 2);
});

export const ORGAN_LABELS = {
  brain: 'Brain',
  heart: 'Heart',
  left_lung: 'Left Lung',
  right_lung: 'Right Lung',
  liver: 'Liver',
  left_kidney: 'Left Kidney',
  right_kidney: 'Right Kidney',
  stomach: 'Stomach',
  pancreas: 'Pancreas',
  intestines: 'Intestines',
  spine: 'Spine',
  thyroid: 'Thyroid',
  bladder: 'Bladder',
};

// ─────────────────────────────────────────────
// PATIENT AUTH PROFILES
// Maps HC-XXXX patient IDs to existing patients
// In a real system these would be database records
// ─────────────────────────────────────────────
export const PATIENT_PROFILES = [
  {
    hc_id: 'HC-0001',
    patient_id: 'P-001',
    name: 'Raj Kumar',
    contact: '+91 98765 43210',
    email: 'raj.kumar@example.com',
    registered_on: daysAgo(30),
    avatar_initials: 'RK',
    avatar_color: '#ff4757',
  },
  {
    hc_id: 'HC-0002',
    patient_id: 'P-002',
    name: 'Priya Sharma',
    contact: '+91 87654 32109',
    email: 'priya.sharma@example.com',
    registered_on: daysAgo(15),
    avatar_initials: 'PS',
    avatar_color: '#ffb347',
  },
  {
    hc_id: 'HC-0003',
    patient_id: 'P-003',
    name: 'Arjun Mehta',
    contact: '+91 91234 56789',
    email: 'arjun.mehta@example.com',
    registered_on: daysAgo(10),
    avatar_initials: 'AM',
    avatar_color: '#ff4757',
  },
  {
    hc_id: 'HC-0004',
    patient_id: 'P-004',
    name: 'Sunita Patel',
    contact: '+91 99887 76655',
    email: 'sunita.patel@example.com',
    registered_on: daysAgo(20),
    avatar_initials: 'SP',
    avatar_color: '#ffb347',
  },
  {
    hc_id: 'HC-0005',
    patient_id: 'P-005',
    name: 'Vikram Singh',
    contact: '+91 95432 10987',
    email: 'vikram.singh@example.com',
    registered_on: daysAgo(7),
    avatar_initials: 'VS',
    avatar_color: '#00ff88',
  },
  {
    hc_id: 'HC-0006',
    patient_id: 'P-006',
    name: 'Meena Iyer',
    contact: '+91 98765 12340',
    email: 'meena.iyer@example.com',
    registered_on: daysAgo(5),
    avatar_initials: 'MI',
    avatar_color: '#ff4757',
  },
];

