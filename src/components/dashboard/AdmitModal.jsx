import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  X, ChevronRight, ChevronLeft, Check, Upload, User, Hospital,
  FileText, ShieldCheck, Cpu, KeyRound, AlertCircle, CheckCircle2,
  Clock, RefreshCw,
} from 'lucide-react';
import usePatientStore from '../../store/patientStore';
import useAuthStore from '../../store/useAuthStore';
import { PATIENTS, PATIENT_PROFILES } from '../../data/mockData';

const STEPS = [
  { id: 1, label: 'Personal Details', icon: User },
  { id: 2, label: 'Admission', icon: Hospital },
  { id: 3, label: 'Medical History', icon: FileText },
  { id: 4, label: 'Upload Reports', icon: Upload },
  { id: 5, label: 'Request Twin Access', icon: ShieldCheck },
];

const DEPARTMENTS = ['Cardiology','Nephrology','Pulmonology','Neurology','Gastroenterology','Orthopaedics','Internal Medicine','General Surgery','Oncology','Paediatrics'];
const DOCTORS = ['Dr. Anand Sharma','Dr. Meera Patel','Dr. Rajiv Nair','Dr. Priya Krishnan','Dr. Suresh Kumar','Dr. Kavitha Menon','Dr. Sarah Chen','Dr. Arjun Das'];
const WARDS = ['ICU','General Ward','Cardiac ICU','Surgical Ward','Respiratory ICU','Hepatology Ward','Neuro ICU','Paediatric Ward'];

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-muted text-xs font-medium mb-1.5 tracking-wider uppercase">{label}</label>
      {children}
    </div>
  );
}

// ── Step 5: Consent-Based Twin Access ─────────────────────────
function ConsentStep({ onSuccess }) {
  const navigate = useNavigate();
  const {
    requestConsentOtp, verifyConsentOtp,
    consentOtpSent, consentDevHint, consentError,
    consentPendingPatientId, clearConsentFlow,
  } = useAuthStore();
  const { patients, selectPatient, setShowAdmitModal } = usePatientStore();

  const [idInput, setIdInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [localError, setLocalError] = useState('');
  const [flowStep, setFlowStep] = useState(1); // 1=id, 2=otp, 3=success
  const [grantedPatient, setGrantedPatient] = useState(null);

  const handleSendOtp = () => {
    setLocalError('');
    const ok = requestConsentOtp(idInput);
    if (ok) setFlowStep(2);
    else setLocalError('Patient not found. Try HC-0001 through HC-0006.');
  };

  const handleVerify = () => {
    setLocalError('');
    const patientHcId = verifyConsentOtp(otpInput);
    if (patientHcId) {
      const profile = PATIENT_PROFILES.find((p) => p.hc_id === patientHcId);
      const allPats = patients.length ? patients : PATIENTS;
      const linked = profile ? allPats.find((p) => p.id === profile.patient_id) : null;
      if (linked) {
        setGrantedPatient(linked);
        setFlowStep(3);
      } else {
        setLocalError('Patient record not found in system.');
      }
    }
  };

  const handleViewTwin = () => {
    if (grantedPatient) {
      selectPatient(grantedPatient);
      setShowAdmitModal(false);
      clearConsentFlow();
      navigate(`/patient/${grantedPatient.id}`);
    }
  };

  const handleSkip = () => {
    clearConsentFlow();
    setShowAdmitModal(false);
  };

  return (
    <div className="space-y-5">
      {/* Info banner */}
      <div className="p-4 rounded-xl" style={{ background: 'rgba(0,255,136,0.06)', border: '1px solid rgba(0,255,136,0.2)' }}>
        <div className="flex items-center gap-2 mb-2">
          <ShieldCheck size={16} className="text-medical" />
          <span className="text-white font-semibold text-sm">Consent-Based Access System</span>
        </div>
        <p className="text-muted text-xs leading-relaxed">
          To view a patient's digital twin, you need their explicit approval. 
          An OTP is sent to the patient — they share it with you to grant 30-minute access.
        </p>
      </div>

      {/* Flow Step 1: Enter Patient ID */}
      {flowStep === 1 && (
        <div className="space-y-4">
          <Field label="Patient HC-ID">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="HC-0001"
                value={idInput}
                onChange={(e) => setIdInput(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && handleSendOtp()}
                className="holoinput font-mono uppercase flex-1"
              />
              <button
                onClick={handleSendOtp}
                className="px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap"
                style={{ background: 'rgba(0,255,136,0.12)', border: '1px solid rgba(0,255,136,0.3)', color: '#00ff88' }}
              >
                Send OTP →
              </button>
            </div>
          </Field>

          {localError && (
            <div className="flex items-center gap-2 text-danger text-sm p-3 rounded-lg bg-danger/8 border border-danger/20">
              <AlertCircle size={14} className="flex-shrink-0" />
              {localError}
            </div>
          )}

          <div className="flex items-center gap-2 p-3 rounded-lg bg-amber/5 border border-amber/15">
            <Clock size={13} className="text-amber flex-shrink-0" />
            <p className="text-amber text-xs">Access auto-expires after 30 minutes to protect patient privacy.</p>
          </div>

          <button onClick={handleSkip} className="text-muted text-xs hover:text-white transition-colors flex items-center gap-1">
            Skip for now — request access later from the dashboard
          </button>
        </div>
      )}

      {/* Flow Step 2: OTP entry */}
      {flowStep === 2 && (
        <div className="space-y-4">
          {/* Patient notified */}
          <div className="p-3 rounded-lg bg-cyan/5 border border-cyan/15">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-cyan pulse-dot" />
              <span className="text-cyan text-xs font-semibold">OTP dispatched to Patient</span>
            </div>
            <p className="text-muted text-[11px]">
              <span className="font-mono text-white">{consentPendingPatientId}</span> has been notified.
              Ask them to share their approval OTP with you.
            </p>
          </div>

          {/* Dev hint */}
          {consentDevHint && (
            <div className="p-3 rounded-xl border border-amber/30 bg-amber/8">
              <div className="text-amber text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Cpu size={10} /> Demo — Patient's OTP (visible for demo only)
              </div>
              <div className="text-white font-mono font-bold text-2xl tracking-[10px] text-center py-1">
                {consentDevHint}
              </div>
              <div className="text-muted text-[10px] text-center mt-1">
                In production, the patient shares this from their HoloCare app
              </div>
            </div>
          )}

          <Field label="OTP from Patient">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="holoinput font-mono text-center tracking-widest flex-1"
                maxLength={6}
              />
              <button
                onClick={handleVerify}
                className="px-4 py-2 rounded-lg font-semibold text-sm transition-all"
                style={{ background: 'linear-gradient(135deg,#00ff88,#00cc6a)', color: '#0a0e1a' }}
              >
                <KeyRound size={16} />
              </button>
            </div>
          </Field>

          {(localError || consentError) && (
            <div className="flex items-center gap-2 text-danger text-sm p-3 rounded-lg bg-danger/8 border border-danger/20">
              <AlertCircle size={14} className="flex-shrink-0" />
              {localError || consentError}
            </div>
          )}

          <button onClick={() => { setFlowStep(1); clearConsentFlow(); setOtpInput(''); }} className="flex items-center gap-1 text-muted text-xs hover:text-white transition-colors">
            <RefreshCw size={10} /> Change patient ID
          </button>
        </div>
      )}

      {/* Flow Step 3: Success */}
      {flowStep === 3 && grantedPatient && (
        <div className="text-center space-y-5">
          <div className="w-20 h-20 rounded-2xl bg-medical/15 border border-medical/30 flex items-center justify-center mx-auto glow-green">
            <CheckCircle2 size={36} className="text-medical" />
          </div>
          <div>
            <div className="text-white font-bold text-xl mb-1">Access Granted! ✅</div>
            <div className="text-muted text-sm">
              <span className="text-white font-semibold">{grantedPatient.name}</span>'s digital twin is now accessible.
            </div>
          </div>
          <div className="flex items-center justify-center gap-2 p-3 rounded-xl" style={{ background: 'rgba(255,179,71,0.08)', border: '1px solid rgba(255,179,71,0.2)' }}>
            <Clock size={14} className="text-amber" />
            <span className="text-amber text-sm font-medium">Access expires in <strong>30 minutes</strong></span>
          </div>
          <button
            onClick={handleViewTwin}
            className="w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all"
            style={{ background: 'linear-gradient(135deg,#00ff88,#00cc6a)', color: '#0a0e1a' }}
          >
            <ShieldCheck size={16} />
            View Digital Twin
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

export default function AdmitModal() {
  const { setShowAdmitModal, admitPatient } = usePatientStore();
  const [step, setStep] = useState(1);
  const [patientAdmitted, setPatientAdmitted] = useState(false);
  const [data, setData] = useState({
    name: '', age: '', dob: '', gender: 'Male', blood_group: 'A+',
    weight: '', height: '', emergency_contact: '',
    admission_reason: '', primary_symptoms: '', department: 'Cardiology',
    admitting_doctor: 'Dr. Anand Sharma', ward: 'ICU', bed_number: '',
    admission_type: 'Emergency',
    allergies: '', surgical_history: '', family_history: '',
    current_medications: '', pre_existing: '',
    files: [],
  });

  const update = (key, val) => setData((d) => ({ ...d, [key]: val }));

  const handleAdmit = () => {
    admitPatient({
      ...data,
      age: parseInt(data.age),
      weight: parseFloat(data.weight),
      height: parseFloat(data.height),
      secondary_conditions: data.pre_existing ? data.pre_existing.split(',').map(s => s.trim()) : [],
      allergies: data.allergies ? data.allergies.split(',').map(s => s.trim()) : [],
      surgical_history: data.surgical_history ? [data.surgical_history] : [],
      status: 'stable',
    });
    setPatientAdmitted(true);
    setStep(5);
  };

  const renderStep = () => {
    switch (step) {
      case 1: return (
        <div className="grid grid-cols-2 gap-4">
          <Field label="Full Name"><input className="holoinput" value={data.name} onChange={e => update('name', e.target.value)} placeholder="Patient full name" /></Field>
          <Field label="Age"><input className="holoinput" type="number" value={data.age} onChange={e => update('age', e.target.value)} placeholder="Age in years" /></Field>
          <Field label="Date of Birth"><input className="holoinput" type="date" value={data.dob} onChange={e => update('dob', e.target.value)} /></Field>
          <Field label="Gender">
            <select className="holoinput" value={data.gender} onChange={e => update('gender', e.target.value)}>
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
          </Field>
          <Field label="Blood Group">
            <select className="holoinput" value={data.blood_group} onChange={e => update('blood_group', e.target.value)}>
              {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => <option key={bg}>{bg}</option>)}
            </select>
          </Field>
          <Field label="Weight (kg)"><input className="holoinput" type="number" value={data.weight} onChange={e => update('weight', e.target.value)} placeholder="e.g. 72" /></Field>
          <Field label="Height (cm)"><input className="holoinput" type="number" value={data.height} onChange={e => update('height', e.target.value)} placeholder="e.g. 170" /></Field>
          <Field label="Emergency Contact"><input className="holoinput" value={data.emergency_contact} onChange={e => update('emergency_contact', e.target.value)} placeholder="Name — Phone number" /></Field>
        </div>
      );
      case 2: return (
        <div className="grid grid-cols-2 gap-4">
          <Field label="Admission Reason"><input className="holoinput" value={data.admission_reason} onChange={e => update('admission_reason', e.target.value)} placeholder="Primary reason for admission" /></Field>
          <Field label="Primary Symptoms"><input className="holoinput" value={data.primary_symptoms} onChange={e => update('primary_symptoms', e.target.value)} placeholder="e.g. chest pain, fever..." /></Field>
          <Field label="Department">
            <select className="holoinput" value={data.department} onChange={e => update('department', e.target.value)}>
              {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
            </select>
          </Field>
          <Field label="Assigned Doctor">
            <select className="holoinput" value={data.admitting_doctor} onChange={e => update('admitting_doctor', e.target.value)}>
              {DOCTORS.map(d => <option key={d}>{d}</option>)}
            </select>
          </Field>
          <Field label="Ward">
            <select className="holoinput" value={data.ward} onChange={e => update('ward', e.target.value)}>
              {WARDS.map(w => <option key={w}>{w}</option>)}
            </select>
          </Field>
          <Field label="Bed Number"><input className="holoinput" value={data.bed_number} onChange={e => update('bed_number', e.target.value)} placeholder="e.g. 5" /></Field>
          <Field label="Admission Type">
            <select className="holoinput" value={data.admission_type} onChange={e => update('admission_type', e.target.value)}>
              <option>Emergency</option><option>Planned</option><option>Transfer</option>
            </select>
          </Field>
        </div>
      );
      case 3: return (
        <div className="grid grid-cols-1 gap-4">
          <Field label="Known Allergies (comma-separated)"><input className="holoinput" value={data.allergies} onChange={e => update('allergies', e.target.value)} placeholder="e.g. Penicillin, NSAIDs" /></Field>
          <Field label="Surgical History"><input className="holoinput" value={data.surgical_history} onChange={e => update('surgical_history', e.target.value)} placeholder="e.g. Appendectomy 2018" /></Field>
          <Field label="Family History"><textarea className="holoinput resize-none" rows={2} value={data.family_history} onChange={e => update('family_history', e.target.value)} placeholder="Notable family medical history..." /></Field>
          <Field label="Pre-existing Conditions (comma-separated)"><input className="holoinput" value={data.pre_existing} onChange={e => update('pre_existing', e.target.value)} placeholder="e.g. Type 2 Diabetes, Hypertension" /></Field>
          <Field label="Current Medications"><textarea className="holoinput resize-none" rows={2} value={data.current_medications} onChange={e => update('current_medications', e.target.value)} placeholder="List current medications..." /></Field>
        </div>
      );
      case 4: return (
        <div>
          <div className="drop-zone" onClick={() => {}}>
            <Upload size={32} className="text-cyan/40 mx-auto mb-3" />
            <p className="text-white font-medium mb-1">Drag & drop lab reports and scans</p>
            <p className="text-muted text-sm">PDF, JPG, PNG — Reports processed by AI on upload</p>
            <p className="text-muted text-xs mt-1">Demo mode: Files accepted but processed as mock data</p>
          </div>
          <div className="mt-4 glass-card p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-5 h-5 rounded-full bg-medical/20 border border-medical/40 flex items-center justify-center">
                <Check size={10} className="text-medical" />
              </div>
              <span className="text-sm text-white">AI Report Parser Ready</span>
            </div>
            <p className="text-muted text-xs">When you upload a lab report, our AI will automatically extract all test values, identify conditions, and update the 3D digital twin in real-time.</p>
          </div>
          {!patientAdmitted && (
            <div className="mt-4 p-4 rounded-xl" style={{ background: 'rgba(0,255,136,0.05)', border: '1px solid rgba(0,255,136,0.15)' }}>
              <div className="flex items-center gap-2 mb-2">
                <ShieldCheck size={14} className="text-medical" />
                <span className="text-white text-sm font-semibold">Next: Request Digital Twin Access</span>
              </div>
              <p className="text-muted text-xs">After admitting the patient, you can request consent-based access to view their AI digital twin. The patient will receive an OTP to share with you.</p>
            </div>
          )}
        </div>
      );
      case 5: return <ConsentStep />;
      default: return null;
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowAdmitModal(false)}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="glass-card w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-white/5 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="gradient-text text-xl font-bold">
              {step === 5 ? 'Request Twin Access' : 'Admit New Patient'}
            </h2>
            <p className="text-muted text-xs mt-0.5">
              {step === 5
                ? 'Obtain patient consent to view their AI-powered digital twin'
                : 'Initialize digital twin with patient data'}
            </p>
          </div>
          <button onClick={() => setShowAdmitModal(false)} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
            <X size={18} className="text-muted" />
          </button>
        </div>

        {/* Progress Steps */}
        <div className="px-5 py-3 border-b border-white/5 flex-shrink-0">
          <div className="flex items-center">
            {STEPS.map((s, i) => (
              <div key={s.id} className="flex items-center flex-1">
                <div
                  className={`flex items-center gap-1.5 cursor-pointer transition-all ${step === s.id ? 'text-cyan' : step > s.id ? 'text-medical' : 'text-muted'}`}
                  onClick={() => step > s.id && setStep(s.id)}
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border transition-all ${
                    step === s.id
                      ? s.id === 5 ? 'border-medical bg-medical/15 text-medical' : 'border-cyan bg-cyan/15 text-cyan'
                      : step > s.id ? 'border-medical bg-medical/15 text-medical'
                      : 'border-muted/30 text-muted'
                  }`}>
                    {step > s.id ? <Check size={12} /> : s.id}
                  </div>
                  <span className="text-xs hidden sm:block font-medium">{s.label}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-px mx-2 transition-all ${step > s.id ? 'bg-medical/40' : 'bg-white/8'}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step content */}
        <div className="flex-1 overflow-y-auto p-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ x: 30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -30, opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation — hide on step 5 (consent step has its own CTAs) */}
        {step < 5 && (
          <div className="p-4 border-t border-white/5 flex justify-between flex-shrink-0">
            <button
              className="btn-ghost flex items-center gap-2 text-sm"
              onClick={() => step > 1 ? setStep(s => s - 1) : setShowAdmitModal(false)}
            >
              <ChevronLeft size={16} />
              {step > 1 ? 'Back' : 'Cancel'}
            </button>
            {step < 4 ? (
              <button className="btn-primary flex items-center gap-2 text-sm" onClick={() => setStep(s => s + 1)}>
                Next <ChevronRight size={16} />
              </button>
            ) : (
              <button
                className="flex items-center gap-2 text-sm px-5 py-2.5 rounded-lg font-bold transition-all"
                style={{ background: 'linear-gradient(135deg,#00d4ff,#00a8cc)', color: '#0a0e1a' }}
                onClick={handleAdmit}
              >
                <Check size={16} /> Admit Patient → Request Access
              </button>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
