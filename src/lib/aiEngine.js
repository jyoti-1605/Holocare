// ============================================================
// HoloCare AI — Mock AI Report Parser Engine
// Simulates Claude API report parsing without a real backend.
// All extracted data is tagged source_type: 'ai_generated'
// ============================================================

// Organ keyword maps for smart extraction
const ORGAN_KEYWORDS = {
  heart: ['cardiac', 'heart', 'coronary', 'troponin', 'ecg', 'ekg', 'myocardial', 'stemi', 'nstemi', 'arrhythmia', 'ejection fraction', 'ef ', 'lvh', 'bnp', 'atrial', 'ventricular', 'palpitation', 'chest pain'],
  left_lung: ['lung', 'pulmonary', 'pneumonia', 'consolidation', 'pleural', 'respiratory', 'bronchitis', 'copd', 'asthma', 'o2', 'oxygen', 'spo2', 'breath', 'spirometry', 'fev'],
  right_lung: ['lung', 'pulmonary', 'pneumonia', 'consolidation', 'pleural', 'respiratory', 'bronchitis', 'copd', 'asthma'],
  liver: ['liver', 'hepatic', 'hepatitis', 'alt', 'ast', 'bilirubin', 'cirrhosis', 'fatty liver', 'ggt', 'albumin', 'jaundice', 'alk phos'],
  left_kidney: ['kidney', 'renal', 'creatinine', 'egfr', 'bun', 'nephro', 'proteinuria', 'dialysis', 'ckd', 'aki'],
  right_kidney: ['kidney', 'renal', 'creatinine', 'egfr', 'bun', 'nephro'],
  brain: ['brain', 'neuro', 'stroke', 'seizure', 'headache', 'migraine', 'cognitive', 'mri brain', 'ct head', 'nihss', 'encephalopathy'],
  pancreas: ['pancreas', 'pancreatic', 'diabetes', 'hba1c', 'glucose', 'insulin', 'amylase', 'lipase', 'dm type'],
  thyroid: ['thyroid', 'tsh', 't3', 't4', 'hypothyroid', 'hyperthyroid', 'thyroxine', 'levothyroxine', 'goitre'],
  stomach: ['stomach', 'gastric', 'gerd', 'ulcer', 'h pylori', 'endoscopy', 'esophag', 'oesophag', 'varices', 'nausea', 'vomiting'],
  intestines: ['intestin', 'bowel', 'colon', 'ibs', 'crohn', 'colitis', 'ascites', 'portal', 'celiac', 'coeliac', 'diarr'],
  spine: ['spine', 'spinal', 'lumbar', 'disc', 'vertebra', 'scoliosis', 'back pain', 'l4', 'l5', 's1'],
  bladder: ['bladder', 'urinary', 'uti', 'urine', 'oliguria', 'catheter', 'urethra', 'incontinence'],
};

// Lab value patterns
const LAB_PATTERNS = [
  { name: 'Hemoglobin', keywords: ['hemoglobin', 'hb', 'haemoglobin'], unit: 'g/dL', normal: '12–17', criticalLow: 8, high: 17 },
  { name: 'Creatinine', keywords: ['creatinine', 'cr '], unit: 'mg/dL', normal: '0.7–1.3', criticalHigh: 3, high: 1.3 },
  { name: 'Blood Glucose', keywords: ['glucose', 'fasting glucose', 'blood sugar', 'rbs', 'fbs'], unit: 'mg/dL', normal: '70–100', criticalHigh: 300, high: 126 },
  { name: 'HbA1c', keywords: ['hba1c', 'glycated haemoglobin', 'a1c'], unit: '%', normal: '<5.7', criticalHigh: 10, high: 6.5 },
  { name: 'TSH', keywords: ['tsh', 'thyroid stimulating'], unit: 'mIU/L', normal: '0.4–4.0', criticalHigh: 10, high: 4 },
  { name: 'ALT', keywords: ['alt', 'alanine aminotransferase', 'sgpt'], unit: 'U/L', normal: '7–56', criticalHigh: 200, high: 56 },
  { name: 'AST', keywords: ['ast', 'aspartate aminotransferase', 'sgot'], unit: 'U/L', normal: '10–40', criticalHigh: 200, high: 40 },
  { name: 'Troponin I', keywords: ['troponin'], unit: 'ng/mL', normal: '<0.04', criticalHigh: 1, high: 0.04 },
  { name: 'WBC', keywords: ['wbc', 'white blood cell', 'leucocyte', 'leukocyte'], unit: 'K/μL', normal: '4.5–11.0', criticalHigh: 20, high: 11 },
  { name: 'CRP', keywords: ['crp', 'c-reactive protein'], unit: 'mg/L', normal: '<10', criticalHigh: 100, high: 10 },
  { name: 'Potassium', keywords: ['potassium', 'k+', 'serum potassium'], unit: 'mEq/L', normal: '3.5–5.0', criticalLow: 3, criticalHigh: 6, high: 5 },
  { name: 'Sodium', keywords: ['sodium', 'na+', 'serum sodium'], unit: 'mEq/L', normal: '136–145', criticalLow: 125, high: 145 },
  { name: 'LDL Cholesterol', keywords: ['ldl', 'low density lipoprotein', 'bad cholesterol'], unit: 'mg/dL', normal: '<100', criticalHigh: 250, high: 100 },
  { name: 'BNP', keywords: ['bnp', 'brain natriuretic peptide', 'nt-probnp'], unit: 'pg/mL', normal: '<100', criticalHigh: 500, high: 100 },
];

// Report type detection by filename / MIME
const detectReportType = (filename) => {
  const name = filename.toLowerCase();
  if (name.includes('ecg') || name.includes('ekg')) return 'ECG Report';
  if (name.includes('echo') || name.includes('cardiac')) return 'Cardiac Report';
  if (name.includes('blood') || name.includes('cbc') || name.includes('lab')) return 'Blood Test Report';
  if (name.includes('xray') || name.includes('x-ray') || name.includes('chest')) return 'Chest X-Ray Report';
  if (name.includes('mri')) return 'MRI Scan';
  if (name.includes('ct')) return 'CT Scan';
  if (name.includes('urine') || name.includes('urology')) return 'Urology Report';
  if (name.includes('thyroid') || name.includes('tsh')) return 'Thyroid Function Test';
  if (name.includes('liver') || name.includes('lft')) return 'Liver Function Test';
  if (name.includes('diabetes') || name.includes('hba1c') || name.includes('glucose')) return 'Diabetes Panel';
  if (name.includes('kidney') || name.includes('renal') || name.includes('kft')) return 'Kidney Function Test';
  return 'General Health Report';
};

// Simulate different report findings based on report type
const REPORT_SCENARIOS = {
  'ECG Report': {
    organs: ['heart'],
    conditions: [{ organ: 'heart', severity: 'moderate', condition: 'ECG shows ST-segment changes — rate 88 bpm, mild LVH pattern' }],
    labs: [{ name: 'Troponin I', value: 0.08, unit: 'ng/mL', normal: '<0.04', status: 'high', trend: 'stable' }],
    summary: 'ECG analysis shows mild ST-segment irregularities and left ventricular hypertrophy pattern. Troponin mildly elevated. Recommend cardiology follow-up.',
    alerts: [{ severity: 'warning', message: 'ECG: ST-segment changes detected — cardiac evaluation recommended' }],
  },
  'Cardiac Report': {
    organs: ['heart'],
    conditions: [{ organ: 'heart', severity: 'moderate', condition: 'Echocardiogram: EF 50%, mild diastolic dysfunction, no wall motion abnormality' }],
    labs: [{ name: 'BNP', value: 180, unit: 'pg/mL', normal: '<100', status: 'high', trend: 'stable' }],
    summary: 'Cardiac evaluation reveals mildly reduced ejection fraction at 50% with early diastolic dysfunction. BNP elevated at 180 pg/mL suggesting early cardiac stress.',
    alerts: [{ severity: 'info', message: 'Cardiac function: EF 50% — diastolic dysfunction identified' }],
  },
  'Blood Test Report': {
    organs: ['left_kidney', 'pancreas'],
    conditions: [
      { organ: 'left_kidney', severity: 'moderate', condition: 'Mild renal impairment — Creatinine mildly elevated' },
      { organ: 'pancreas', severity: 'moderate', condition: 'Pre-diabetic range — HbA1c 6.2%' },
    ],
    labs: [
      { name: 'Creatinine', value: 1.6, unit: 'mg/dL', normal: '0.7–1.3', status: 'high', trend: 'stable' },
      { name: 'HbA1c', value: 6.2, unit: '%', normal: '<5.7', status: 'high', trend: 'stable' },
      { name: 'Hemoglobin', value: 11.4, unit: 'g/dL', normal: '12–17', status: 'low', trend: 'stable' },
    ],
    summary: 'Blood panel shows mildly elevated creatinine (1.6) suggesting early renal stress. HbA1c at 6.2% indicates pre-diabetes. Hemoglobin borderline low at 11.4 — monitor for anemia.',
    alerts: [{ severity: 'warning', message: 'AI Alert: Creatinine mildly elevated (1.6 mg/dL) — kidney function monitoring advised' }],
  },
  'Chest X-Ray Report': {
    organs: ['left_lung', 'right_lung'],
    conditions: [
      { organ: 'left_lung', severity: 'moderate', condition: 'AI Scan Analysis: Mild left basal haziness — possible early congestion' },
      { organ: 'right_lung', severity: 'normal', condition: 'Right lung clear bilaterally — no active consolidation' },
    ],
    labs: [{ name: 'WBC', value: 12.4, unit: 'K/μL', normal: '4.5–11.0', status: 'high', trend: 'stable' }],
    summary: 'AI chest X-ray analysis identifies mild left basal haziness possibly indicating early pulmonary congestion. Right lung appears clear. WBC mildly elevated suggesting subclinical infection.',
    alerts: [{ severity: 'info', message: 'AI Scan: Mild left basal haziness detected — respiratory evaluation advised' }],
  },
  'Liver Function Test': {
    organs: ['liver'],
    conditions: [{ organ: 'liver', severity: 'moderate', condition: 'LFT elevated — ALT 88, AST 72, mildly deranged liver function' }],
    labs: [
      { name: 'ALT', value: 88, unit: 'U/L', normal: '7–56', status: 'high', trend: 'stable' },
      { name: 'AST', value: 72, unit: 'U/L', normal: '10–40', status: 'high', trend: 'stable' },
      { name: 'Bilirubin (Total)', value: 1.8, unit: 'mg/dL', normal: '0.1–1.2', status: 'high', trend: 'stable' },
    ],
    summary: 'Liver function panel shows mildly elevated transaminases (ALT 88, AST 72) and total bilirubin 1.8 mg/dL. Consistent with early hepatic stress. Alcohol and hepatotoxic drug review recommended.',
    alerts: [{ severity: 'warning', message: 'AI: Liver enzymes elevated (ALT 88, AST 72) — hepatology review advised' }],
  },
  'Thyroid Function Test': {
    organs: ['thyroid'],
    conditions: [{ organ: 'thyroid', severity: 'moderate', condition: 'Subclinical Hypothyroidism — TSH elevated, normal Free T4' }],
    labs: [
      { name: 'TSH', value: 6.8, unit: 'mIU/L', normal: '0.4–4.0', status: 'high', trend: 'stable' },
      { name: 'Free T4', value: 0.9, unit: 'ng/dL', normal: '0.8–1.8', status: 'normal', trend: 'stable' },
    ],
    summary: 'Thyroid function test reveals subclinical hypothyroidism with TSH elevated at 6.8 mIU/L. Free T4 remains within normal limits. Monitor or initiate low-dose Levothyroxine as clinically indicated.',
    alerts: [{ severity: 'info', message: 'AI: TSH 6.8 mIU/L — subclinical hypothyroidism detected' }],
  },
  'Kidney Function Test': {
    organs: ['left_kidney', 'right_kidney', 'bladder'],
    conditions: [
      { organ: 'left_kidney', severity: 'moderate', condition: 'CKD Stage 2 pattern — eGFR 68, mild proteinuria' },
      { organ: 'right_kidney', severity: 'moderate', condition: 'CKD Stage 2 pattern — bilateral mild renal impairment' },
      { organ: 'bladder', severity: 'normal', condition: 'No urological abnormality detected' },
    ],
    labs: [
      { name: 'Creatinine', value: 1.5, unit: 'mg/dL', normal: '0.7–1.3', status: 'high', trend: 'stable' },
      { name: 'BUN', value: 28, unit: 'mg/dL', normal: '7–20', status: 'high', trend: 'stable' },
      { name: 'eGFR', value: 68, unit: 'mL/min', normal: '>60', status: 'normal', trend: 'stable' },
    ],
    summary: 'Kidney function assessment shows mildly elevated creatinine (1.5) and BUN (28). eGFR at 68 — early CKD Stage 2 pattern. Proteinuria noted. Annual nephrology review recommended.',
    alerts: [{ severity: 'info', message: 'AI: eGFR 68 — early CKD Stage 2 pattern detected' }],
  },
  'Diabetes Panel': {
    organs: ['pancreas'],
    conditions: [{ organ: 'pancreas', severity: 'moderate', condition: 'Type 2 Diabetes — HbA1c 7.8%, glycaemic control suboptimal' }],
    labs: [
      { name: 'HbA1c', value: 7.8, unit: '%', normal: '<5.7', status: 'high', trend: 'stable' },
      { name: 'Blood Glucose', value: 182, unit: 'mg/dL', normal: '70–100', status: 'high', trend: 'stable' },
    ],
    summary: 'Diabetes panel shows HbA1c at 7.8% indicating suboptimal glycaemic control over past 3 months. Fasting glucose 182 mg/dL — above target. Medication review and lifestyle modification recommended.',
    alerts: [{ severity: 'warning', message: 'AI: HbA1c 7.8% — diabetes management review needed' }],
  },
  'General Health Report': {
    organs: ['heart', 'left_lung'],
    conditions: [
      { organ: 'heart', severity: 'normal', condition: 'Cardiovascular status within normal limits' },
      { organ: 'left_lung', severity: 'normal', condition: 'Respiratory function appears adequate' },
    ],
    labs: [
      { name: 'Hemoglobin', value: 13.2, unit: 'g/dL', normal: '12–17', status: 'normal', trend: 'stable' },
      { name: 'WBC', value: 8.4, unit: 'K/μL', normal: '4.5–11.0', status: 'normal', trend: 'stable' },
    ],
    summary: 'General health check shows largely normal parameters. Hemoglobin and WBC within reference ranges. Routine annual follow-up recommended.',
    alerts: [],
  },
};

// ─────────────────────────────────────────────────────────────
// MAIN PARSE FUNCTION
// Simulates AI analysis of an uploaded report
// ─────────────────────────────────────────────────────────────
export const parseReport = async (file) => {
  const reportType = detectReportType(file.name);

  // Simulate async AI processing delay (2.5 seconds)
  await new Promise((resolve) => setTimeout(resolve, 2500));

  const scenario = REPORT_SCENARIOS[reportType] || REPORT_SCENARIOS['General Health Report'];
  const now = new Date().toISOString();

  // Tag everything as ai_generated
  const taggedConditions = scenario.conditions.map((c) => ({
    ...c,
    source_type: 'ai_generated',
    ai_updated: true,
    last_updated: now,
    ai_note: 'Updated via AI from latest uploaded report',
  }));

  const taggedLabs = scenario.labs.map((l) => ({
    ...l,
    source_type: 'ai_generated',
    ai_updated: true,
    last_updated: now,
  }));

  const taggedAlerts = scenario.alerts.map((a) => ({
    ...a,
    source_type: 'ai_generated',
    time: 'just now',
    patient_id: null, // filled by caller
  }));

  return {
    success: true,
    reportType,
    fileName: file.name,
    processedAt: now,
    source_type: 'ai_generated',

    conditions: taggedConditions,
    lab_values: taggedLabs,
    alerts: taggedAlerts,

    timeline_event: {
      event_type: 'lab',
      event_date: now,
      title: `AI Report Processed: ${reportType}`,
      description: `Report "${file.name}" uploaded by patient and automatically analysed by AI. ${taggedConditions.length} organ update(s), ${taggedLabs.length} lab value(s) extracted.`,
      performed_by: 'HoloCare AI Engine',
      icon: 'flask',
      source_type: 'ai_generated',
      ai_updated: true,
    },

    ai_summary: scenario.summary,
    ai_badge: true,
    organs_affected: scenario.organs,
  };
};

// ─────────────────────────────────────────────────────────────
// GENERATE SECURE SHARE TOKEN
// ─────────────────────────────────────────────────────────────
export const generateShareToken = (patientId) => {
  const payload = {
    pid: patientId,
    exp: Date.now() + 30 * 60 * 1000, // 30 min
    rand: Math.random().toString(36).slice(2),
  };
  return btoa(JSON.stringify(payload));
};

export const verifyShareToken = (token) => {
  try {
    const payload = JSON.parse(atob(token));
    if (Date.now() > payload.exp) return null;
    return payload.pid;
  } catch {
    return null;
  }
};

// ─────────────────────────────────────────────────────────────
// SIMPLE QR CODE SVG GENERATOR
// Generates a visual QR-like grid from URL hash (not a real QR)
// ─────────────────────────────────────────────────────────────
export const generateQRCode = (url) => {
  const size = 21;
  const seed = url.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);

  // Seeded pseudo-random for deterministic output
  const rand = (i, j) => {
    const n = Math.sin(seed * (i + 1) * (j + 1) * 9301 + 49297) * 233280;
    return (n - Math.floor(n)) > 0.5;
  };

  // Fixed finder patterns (top-left, top-right, bottom-left corners)
  const finderPattern = (row, col, r, c) => {
    const inTopLeft = r < 8 && c < 8;
    const inTopRight = r < 8 && c >= size - 8;
    const inBottomLeft = r >= size - 8 && c < 8;
    if (!inTopLeft && !inTopRight && !inBottomLeft) return null;
    const lr = inTopLeft ? r : inTopRight ? r : r - (size - 8);
    const lc = inTopLeft ? c : inTopRight ? c - (size - 8) : c;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };

  const cells = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const fp = finderPattern(r, c, r, c);
      const dark = fp !== null ? fp : rand(r, c);
      cells.push({ r, c, dark });
    }
  }
  return { cells, size };
};

// ─────────────────────────────────────────────────────────────
// EXPORT PATIENT DATA AS JSON
// ─────────────────────────────────────────────────────────────
export const exportPatientJSON = (patient) => {
  const exportData = {
    _export_meta: {
      platform: 'HoloCare AI v3.0',
      exported_at: new Date().toISOString(),
      patient_id: patient.id,
      disclaimer: 'For clinical reference only. Data includes AI-generated insights.',
    },
    patient: {
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      blood_group: patient.blood_group,
      weight: patient.weight,
      height: patient.height,
      bmi: patient.bmi,
    },
    organ_conditions: patient.organ_conditions,
    lab_values: patient.lab_values,
    medications: patient.medications,
    timeline: patient.timeline,
    ai_summary: patient.ai_summary,
    vitals: patient.vitals,
  };

  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `HoloCare_${patient.name.replace(/\s/g, '_')}_${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
};
