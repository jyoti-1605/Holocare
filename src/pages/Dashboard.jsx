import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ShieldCheck, ChevronRight, Cpu, X, AlertCircle,
  Clock, CheckCircle2, KeyRound, RefreshCw,
} from 'lucide-react';
import Header from '../components/dashboard/Header';
import StatsBar from '../components/dashboard/StatsBar';
import PatientGrid from '../components/dashboard/PatientGrid';
import AlertFeed from '../components/dashboard/AlertFeed';
import AdmitModal from '../components/dashboard/AdmitModal';
import usePatientStore from '../store/patientStore';
import useAuthStore from '../store/useAuthStore';
import { PATIENTS, PATIENT_PROFILES } from '../data/mockData';

// ── Access countdown timer ─────────────────────────────────────
function AccessTimer({ expiresAt, onExpire }) {
  const [remaining, setRemaining] = useState(Math.max(0, expiresAt - Date.now()));

  useEffect(() => {
    const interval = setInterval(() => {
      const r = Math.max(0, expiresAt - Date.now());
      setRemaining(r);
      if (r === 0) {
        clearInterval(interval);
        onExpire?.();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  const mins = Math.floor(remaining / 60000);
  const secs = Math.floor((remaining % 60000) / 1000);
  const pct = (remaining / (30 * 60 * 1000)) * 100;

  return (
    <div className="flex items-center gap-2">
      <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{
            width: `${pct}%`,
            background: pct > 40 ? '#00ff88' : pct > 15 ? '#ffb347' : '#ff4757',
          }}
        />
      </div>
      <span className={`font-mono text-[11px] font-bold ${pct > 40 ? 'text-medical' : pct > 15 ? 'text-amber' : 'text-danger'}`}>
        {mins}:{secs.toString().padStart(2, '0')}
      </span>
    </div>
  );
}

// ── Consent Access Panel ───────────────────────────────────────
function ConsentAccessPanel({ onClose, onAccessGranted }) {
  const navigate = useNavigate();
  const {
    requestConsentOtp, verifyConsentOtp,
    consentOtpSent, consentDevHint, consentError,
    consentPendingPatientId, clearConsentFlow,
  } = useAuthStore();
  const { patients, selectPatient } = usePatientStore();

  const [idInput, setIdInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [localError, setLocalError] = useState('');
  const [step, setStep] = useState(1); // 1=id, 2=otp

  const handleRequestOtp = () => {
    setLocalError('');
    const ok = requestConsentOtp(idInput);
    if (ok) setStep(2);
    else setLocalError(`Patient not found. Try HC-0001 through HC-0006.`);
  };

  const handleVerify = () => {
    setLocalError('');
    const patientHcId = verifyConsentOtp(otpInput);
    if (patientHcId) {
      const profile = PATIENT_PROFILES.find((p) => p.hc_id === patientHcId);
      const allPats = patients.length ? patients : PATIENTS;
      const linked = profile ? allPats.find((p) => p.id === profile.patient_id) : null;
      if (linked) {
        selectPatient(linked);
        onAccessGranted?.(patientHcId, linked);
        navigate(`/patient/${linked.id}`);
        onClose();
        clearConsentFlow();
      } else {
        setLocalError('Patient record not found in system.');
      }
    }
  };

  const handleClose = () => {
    clearConsentFlow();
    onClose();
  };

  return (
    <motion.div
      className="glass-card-ai rounded-xl p-5 mb-4"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      style={{ border: '1px solid rgba(0,255,136,0.25)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-medical/15 border border-medical/30 flex items-center justify-center">
            <ShieldCheck size={14} className="text-medical" />
          </div>
          <div>
            <span className="text-white font-semibold text-sm">Request Twin Access</span>
            <span className="ml-2 ai-badge text-[9px]" style={{ borderColor: 'rgba(0,255,136,0.4)', color: '#00ff88', background: 'rgba(0,255,136,0.1)' }}>CONSENT REQUIRED</span>
          </div>
        </div>
        <button onClick={handleClose} className="text-muted hover:text-white transition-colors">
          <X size={14} />
        </button>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-4">
        {['Enter Patient ID', 'Patient Approves OTP'].map((label, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border transition-all ${step > i + 1 ? 'border-medical bg-medical/20 text-medical' : step === i + 1 ? 'border-cyan bg-cyan/15 text-cyan' : 'border-white/20 text-muted'}`}>
              {step > i + 1 ? <CheckCircle2 size={10} /> : i + 1}
            </div>
            <span className={`text-[10px] ${step === i + 1 ? 'text-white' : 'text-muted'}`}>{label}</span>
            {i === 0 && <ChevronRight size={10} className="text-muted" />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            placeholder="Patient ID (HC-0001)"
            value={idInput}
            onChange={(e) => setIdInput(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === 'Enter' && handleRequestOtp()}
            className="holoinput flex-1 text-sm py-2 font-mono uppercase"
          />
          <button
            onClick={handleRequestOtp}
            className="btn-ghost text-sm px-4 py-2 whitespace-nowrap"
            style={{ borderColor: 'rgba(0,255,136,0.4)', color: '#00ff88' }}
          >
            Send OTP
          </button>
        </div>
      )}

      {step === 2 && (
        <>
          {/* Patient notification indicator */}
          <div className="mb-3 p-3 rounded-lg bg-cyan/5 border border-cyan/15">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-cyan pulse-dot" />
              <span className="text-cyan text-xs font-semibold">OTP Sent to Patient</span>
            </div>
            <p className="text-muted text-[11px]">
              Patient <span className="text-white font-mono">{consentPendingPatientId}</span> has been notified.
              They must share the OTP with you to grant access.
            </p>
          </div>

          {/* Dev OTP hint */}
          {consentDevHint && (
            <div className="mb-3 p-3 rounded-lg bg-amber/8 border border-amber/20">
              <div className="text-amber text-[10px] font-bold mb-1 flex items-center gap-1">
                <Cpu size={10} /> Demo — Patient OTP (shown for demo only)
              </div>
              <div className="text-white font-mono font-bold text-2xl tracking-[10px] text-center">{consentDevHint}</div>
              <div className="text-muted text-[10px] text-center mt-1">In production, the patient shares this via their app</div>
            </div>
          )}

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter OTP shared by patient"
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="holoinput flex-1 text-sm py-2 font-mono text-center tracking-widest"
              maxLength={6}
            />
            <button
              onClick={handleVerify}
              className="text-sm px-4 py-2 font-semibold rounded-lg transition-all"
              style={{ background: 'linear-gradient(135deg,#00ff88,#00cc6a)', color: '#0a0e1a' }}
            >
              <KeyRound size={14} />
            </button>
          </div>

          <button
            onClick={() => { setStep(1); clearConsentFlow(); setOtpInput(''); }}
            className="mt-2 flex items-center gap-1 text-muted text-xs hover:text-white transition-colors"
          >
            <RefreshCw size={10} /> Change patient ID
          </button>
        </>
      )}

      {/* Error */}
      {(localError || consentError) && (
        <div className="mt-2 flex items-center gap-1.5 text-danger text-xs">
          <AlertCircle size={11} />
          {localError || consentError}
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-white/5 text-muted text-[10px] flex items-center gap-1.5">
        <Clock size={10} />
        Access is granted for <span className="text-amber font-semibold mx-1">30 minutes</span> after patient approval · Auto-expires for privacy
      </div>
    </motion.div>
  );
}

// ── Main Dashboard ─────────────────────────────────────────────
export default function Dashboard() {
  const navigate = useNavigate();
  const { hospitalAuthenticated, hospitalUser, consentGrants, isAccessGranted, getAccessRemainingMs } = useAuthStore();
  const { showAdmitModal } = usePatientStore();
  const [showAccessPanel, setShowAccessPanel] = useState(false);

  // Auth guard — redirect to hospital login if not authenticated
  useEffect(() => {
    if (!hospitalAuthenticated) {
      navigate('/hospital-login');
    }
  }, [hospitalAuthenticated]);

  if (!hospitalAuthenticated) return null;

  // Count active access grants
  const activeGrants = Object.entries(consentGrants || {}).filter(([hcId]) => isAccessGranted(hcId));

  return (
    <div className="grid-bg scanline min-h-screen flex flex-col">
      <Header />
      <StatsBar />

      {/* Access Request Section */}
      <div className="px-6 pt-3">
        {/* Active access indicator */}
        {activeGrants.length > 0 && (
          <motion.div
            className="mb-3 flex items-center gap-3 px-4 py-2 rounded-xl"
            style={{ background: 'rgba(0,255,136,0.06)', border: '1px solid rgba(0,255,136,0.2)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <CheckCircle2 size={14} className="text-medical" />
            <span className="text-medical text-xs font-semibold">{activeGrants.length} active access grant{activeGrants.length > 1 ? 's' : ''}</span>
            <span className="text-muted text-xs">· Patient-approved, timed access</span>
            {activeGrants.map(([hcId]) => (
              <div key={hcId} className="flex items-center gap-1.5 ml-auto">
                <span className="font-mono text-xs text-white">{hcId}</span>
                <AccessTimer
                  expiresAt={consentGrants[hcId].expiresAt}
                  onExpire={() => { }}
                />
              </div>
            ))}
          </motion.div>
        )}

        <AnimatePresence>
          {showAccessPanel && (
            <ConsentAccessPanel
              onClose={() => setShowAccessPanel(false)}
              onAccessGranted={() => { }}
            />
          )}
        </AnimatePresence>

        {!showAccessPanel && (
          <motion.button
            onClick={() => setShowAccessPanel(true)}
            className="w-full mb-3 flex items-center gap-3 px-4 py-2.5 rounded-xl glass-card-ai border-dashed cursor-pointer transition-all"
            style={{ border: '1px dashed rgba(0,255,136,0.3)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            whileHover={{ scale: 1.005, background: 'rgba(0,255,136,0.04)' }}
          >
            <ShieldCheck size={14} className="text-medical" />
            <span className="text-muted text-sm">
              <span className="text-medical font-semibold">Request Twin Access</span>
              {' '}— Enter Patient ID and obtain consent OTP to view their AI digital twin (read-only, 30 min)
            </span>
            <ChevronRight size={14} className="text-muted ml-auto" />
          </motion.button>
        )}
      </div>

      {/* Main content */}
      <div className="flex-1 flex gap-4 px-6 pb-6 overflow-hidden" style={{ height: 'calc(100vh - 185px)' }}>
        {/* Patient Grid — 75% */}
        <div className="flex-1 flex flex-col min-w-0">
          <PatientGrid />
        </div>

        {/* Alert Feed — 25% */}
        <div className="w-72 flex-shrink-0">
          <AlertFeed />
        </div>
      </div>

      {/* Admit Modal */}
      <AnimatePresence>
        {showAdmitModal && <AdmitModal />}
      </AnimatePresence>
    </div>
  );
}
