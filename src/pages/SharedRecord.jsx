import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity, Shield, Lock, Cpu, User, AlertCircle,
  ChevronRight, ArrowLeft, Heart, FlaskConical,
} from 'lucide-react';
import { verifyShareToken } from '../lib/aiEngine';
import { PATIENTS, PATIENT_PROFILES } from '../data/mockData';
import useAuthStore from '../store/useAuthStore';

export default function SharedRecord() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { requestOtp, verifyOtp, otpSent, devOtpHint, otpError } = useAuthStore();

  const [status, setStatus] = useState('checking'); // checking | invalid | preview | locked | unlocked
  const [patient, setPatient] = useState(null);
  const [patientId, setPatientId] = useState(null);
  const [otpInput, setOtpInput] = useState('');
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (!token) { setStatus('invalid'); return; }
    const pid = verifyShareToken(token);
    if (!pid) { setStatus('invalid'); return; }

    setPatientId(pid);
    const profile = PATIENT_PROFILES.find((p) => p.hc_id === pid);
    const linked = profile ? PATIENTS.find((p) => p.id === profile.patient_id) : null;
    setPatient(linked || null);
    setStatus('preview');
  }, [token]);

  const handleRequestOtp = () => {
    setLocalError('');
    if (patientId) requestOtp(patientId);
  };

  const handleVerify = () => {
    setLocalError('');
    const ok = verifyOtp(otpInput);
    if (ok) { setStatus('unlocked'); }
    else { setLocalError('Incorrect OTP. Please try again.'); }
  };

  // ── Invalid / Expired ──────────────────────────────────────
  if (status === 'invalid') {
    return (
      <div className="grid-bg scanline min-h-screen flex items-center justify-center">
        <motion.div
          className="glass-card p-10 text-center max-w-sm"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="w-14 h-14 rounded-2xl bg-danger/15 flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={26} className="text-danger" />
          </div>
          <div className="text-white font-bold text-xl mb-2">Link Expired or Invalid</div>
          <p className="text-muted text-sm mb-6">This secure link has expired or is invalid. Ask the patient to generate a new link.</p>
          <button onClick={() => navigate('/')} className="btn-ghost text-sm">
            Return to Dashboard
          </button>
        </motion.div>
      </div>
    );
  }

  // ── Checking ───────────────────────────────────────────────
  if (status === 'checking') {
    return (
      <div className="grid-bg min-h-screen flex items-center justify-center">
        <div className="text-muted text-sm flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyan processing-dot" />
          Verifying secure link...
        </div>
      </div>
    );
  }

  return (
    <div className="grid-bg scanline min-h-screen flex flex-col">
      {/* Header */}
      <header className="glass-card rounded-none border-x-0 border-t-0 px-6 py-3 flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-medical flex items-center justify-center">
            <Activity size={16} className="text-space" />
          </div>
          <div>
            <div className="gradient-text font-bold text-base font-display">HoloCare AI</div>
            <div className="text-muted text-[9px] tracking-[2px]">SHARED RECORD</div>
          </div>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-medical/8 border border-medical/20">
          <Shield size={12} className="text-medical" />
          <span className="text-medical text-xs font-semibold">Secure Access</span>
        </div>
      </header>

      <div className="flex-1 flex items-start justify-center p-6">
        <div className="w-full max-w-2xl space-y-4">

          {/* Patient Summary (always shown) */}
          {patient && (
            <motion.div
              className="glass-card p-5"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex items-center gap-4 mb-4">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-space font-bold text-xl flex-shrink-0"
                  style={{ backgroundColor: patient.avatar_color || '#00d4ff' }}
                >
                  {patient.avatar_initials}
                </div>
                <div>
                  <div className="text-white font-bold text-xl">{patient.name}</div>
                  <div className="text-muted text-sm">{patient.age} yrs · {patient.gender} · {patient.blood_group}</div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className={`chip text-[10px] ${
                      patient.status === 'critical' ? 'chip-danger' :
                      patient.status === 'moderate' ? 'chip-amber' : 'chip-green'
                    }`}>
                      {patient.status?.toUpperCase()}
                    </span>
                    <span className="chip chip-cyan text-[10px]">{patient.department}</span>
                  </div>
                </div>
                <div className="ml-auto text-right">
                  <div className="text-muted text-xs flex items-center gap-1.5 justify-end">
                    <Cpu size={10} />Patient ID: <span className="text-cyan font-mono">{patientId}</span>
                  </div>
                  <div className="text-muted text-[10px] mt-0.5">Shared twin — read only</div>
                </div>
              </div>

              {/* Quick vitals */}
              <div className="grid grid-cols-4 gap-2 border-t border-white/5 pt-3">
                {[
                  { label: 'Heart Rate', value: `${patient.vitals?.heart_rate || '--'} bpm`, icon: Heart },
                  { label: 'Blood Pressure', value: `${patient.vitals?.bp_systolic}/${patient.vitals?.bp_diastolic}`, icon: Activity },
                  { label: 'SpO₂', value: `${patient.vitals?.oxygen_saturation}%`, icon: Activity },
                  { label: 'Glucose', value: `${patient.vitals?.glucose} mg/dL`, icon: FlaskConical },
                ].map((v, i) => {
                  const Icon = v.icon;
                  return (
                    <div key={i} className="text-center p-2 rounded-lg bg-white/3 border border-white/5">
                      <div className="text-muted text-[9px] uppercase tracking-wider mb-1">{v.label}</div>
                      <div className="text-white font-mono font-semibold text-sm">{v.value}</div>
                    </div>
                  );
                })}
              </div>

              {/* AI summary preview */}
              <div className="mt-3 p-3 rounded-lg bg-cyan/4 border border-cyan/10">
                <div className="text-cyan text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Cpu size={10} /> AI Clinical Summary
                </div>
                <p className="text-white/70 text-xs leading-relaxed line-clamp-3">
                  {patient.ai_summary}
                </p>
              </div>
            </motion.div>
          )}

          {/* OTP Access Gate */}
          {status === 'preview' && (
            <motion.div
              className="glass-card p-5"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-amber/10 border border-amber/20 flex items-center justify-center">
                  <Lock size={18} className="text-amber" />
                </div>
                <div>
                  <div className="text-white font-semibold">OTP Required for Full Access</div>
                  <div className="text-muted text-xs">Patient must authorize full twin access via OTP</div>
                </div>
              </div>

              {!otpSent ? (
                <button
                  onClick={handleRequestOtp}
                  className="btn-primary w-full py-2.5 flex items-center justify-center gap-2 text-sm"
                >
                  Request Access OTP
                  <ChevronRight size={14} />
                </button>
              ) : (
                <div className="space-y-3">
                  {devOtpHint && (
                    <div className="p-3 rounded-lg bg-amber/8 border border-amber/25">
                      <div className="text-amber text-[10px] font-bold mb-1 flex items-center gap-1"><Cpu size={10} /> Demo OTP</div>
                      <div className="text-white font-mono font-bold text-xl tracking-widest text-center">{devOtpHint}</div>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="holoinput font-mono tracking-widest text-center text-lg flex-1"
                      maxLength={6}
                    />
                    <button onClick={handleVerify} className="btn-primary px-5 text-sm">
                      Verify
                    </button>
                  </div>
                  {(localError || otpError) && (
                    <div className="text-danger text-xs flex items-center gap-1.5">
                      <AlertCircle size={11} /> {localError || otpError}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* Unlocked — redirect to full portal */}
          {status === 'unlocked' && (
            <motion.div
              className="glass-card-medical p-6 text-center"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className="text-medical font-bold text-lg mb-2">✓ Full Access Granted</div>
              <p className="text-muted text-sm mb-4">You now have read-only access to this patient's digital twin.</p>
              <button
                onClick={() => navigate('/patient-portal')}
                className="btn-primary text-sm"
              >
                View Full Digital Twin
              </button>
            </motion.div>
          )}

          {/* Disclaimer */}
          <div className="text-center text-muted text-[10px] space-y-1">
            <div>This record is shared via HoloCare AI · Read-only access · For clinical reference only</div>
            <div>Includes AI-generated insights based on patient-uploaded reports</div>
          </div>
        </div>
      </div>
    </div>
  );
}
