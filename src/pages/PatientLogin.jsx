import { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity, Cpu, Shield, ChevronRight, RefreshCw, AlertCircle,
  CheckCircle2, ArrowLeft, User, Smartphone,
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import usePatientStore from '../store/patientStore';

// ── Animated background particles ────────────────────────────
function Particles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(30)].map((_, i) => (
        <div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-cyan/20"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 6}s`,
            animation: `float ${4 + Math.random() * 6}s ease-in-out infinite`,
          }}
        />
      ))}
    </div>
  );
}

// ── OTP digit input ───────────────────────────────────────────
function OtpInputGroup({ value, onChange, onComplete }) {
  const inputs = useRef([]);
  const digits = value.split('').concat(Array(6).fill('')).slice(0, 6);

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
    }
  };

  const handleChange = (e, idx) => {
    const char = e.target.value.replace(/\D/g, '').slice(-1);
    const newDigits = [...digits];
    newDigits[idx] = char;
    const newVal = newDigits.join('');
    onChange(newVal);
    if (char && idx < 5) {
      inputs.current[idx + 1]?.focus();
    }
    if (newVal.length === 6) onComplete?.(newVal);
  };

  return (
    <div className="flex gap-2 justify-center">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => (inputs.current[i] = el)}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={d}
          onChange={(e) => handleChange(e, i)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          className="otp-input"
          autoFocus={i === 0}
        />
      ))}
    </div>
  );
}

export default function PatientLogin() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { requestOtp, verifyOtp, otpSent, otpError, devOtpHint, clearOtpState, isAuthenticated } = useAuthStore();
  const { setAppMode } = usePatientStore();

  const [step, setStep] = useState(1); // 1 = id entry, 2 = otp entry
  const [patientIdInput, setPatientIdInput] = useState(searchParams.get('id') || '');
  const [otpValue, setOtpValue] = useState('');
  const [localError, setLocalError] = useState('');
  const [success, setSuccess] = useState(false);

  // If already authenticated, go to portal
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/patient-portal');
    }
  }, [isAuthenticated]);

  // Pre-fill from QR link
  useEffect(() => {
    const id = searchParams.get('id');
    if (id) setPatientIdInput(id);
  }, []);

  const handleRequestOtp = () => {
    setLocalError('');
    const ok = requestOtp(patientIdInput);
    if (ok) {
      setStep(2);
    } else {
      setLocalError('Patient not found. Try HC-0001 through HC-0006.');
    }
  };

  const handleVerifyOtp = (code) => {
    setLocalError('');
    const ok = verifyOtp(code || otpValue);
    if (ok) {
      setSuccess(true);
      setAppMode('patient');
      setTimeout(() => navigate('/patient-portal'), 1200);
    } else {
      setLocalError('Incorrect OTP. Please try again.');
    }
  };

  const handleBack = () => {
    clearOtpState();
    setStep(1);
    setOtpValue('');
    setLocalError('');
  };

  return (
    <div className="grid-bg scanline min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
      <Particles />

      {/* Glow orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-cyan/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-medical/5 blur-3xl pointer-events-none" />

      <motion.div
        className="relative z-10 w-full max-w-md px-4"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header / Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-medical flex items-center justify-center glow-cyan">
                <Activity size={26} className="text-space" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-medical pulse-dot" />
            </div>
          </div>
          <div className="gradient-text font-bold text-3xl font-display mb-1">HoloCare AI</div>
          <div className="text-muted text-sm tracking-[3px] uppercase">Patient Portal</div>
          <div className="mt-3 flex items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-cyan/8 border border-cyan/20 w-fit mx-auto">
            <Cpu size={12} className="text-cyan" />
            <span className="text-cyan text-xs font-semibold">AI-Driven Digital Twin Platform</span>
          </div>
        </div>

        {/* Card */}
        <div className="glass-card p-7 relative overflow-hidden">
          {/* Subtle inner glow */}
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-cyan/3 blur-2xl pointer-events-none" />

          <AnimatePresence mode="wait">

            {/* STEP 1 — Patient ID */}
            {step === 1 && !success && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div>
                  <h2 className="text-white font-bold text-xl mb-1">Sign In to Your Twin</h2>
                  <p className="text-muted text-sm">Enter your Patient ID to receive a verification code.</p>
                </div>

                <div>
                  <label className="text-muted text-xs font-semibold uppercase tracking-wider mb-2 block">
                    Patient ID or Phone
                  </label>
                  <div className="relative">
                    <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
                    <input
                      type="text"
                      value={patientIdInput}
                      onChange={(e) => setPatientIdInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleRequestOtp()}
                      placeholder="HC-0001 or +91 98765 43210"
                      className="holoinput pl-10 font-mono uppercase"
                    />
                  </div>
                </div>

                {/* Demo hint */}
                <div className="flex items-start gap-2 p-3 rounded-lg bg-cyan/5 border border-cyan/15">
                  <Shield size={13} className="text-cyan flex-shrink-0 mt-0.5" />
                  <div className="text-muted text-xs leading-relaxed">
                    <span className="text-cyan font-semibold">Demo: </span>
                    Try <span className="font-mono text-white">HC-0001</span> through{' '}
                    <span className="font-mono text-white">HC-0006</span> for existing patients.
                  </div>
                </div>

                {/* Error */}
                {(localError || otpError) && (
                  <motion.div
                    className="flex items-center gap-2 text-danger text-sm p-3 rounded-lg bg-danger/8 border border-danger/20"
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <AlertCircle size={14} className="flex-shrink-0" />
                    {localError || otpError}
                  </motion.div>
                )}

                <button
                  onClick={handleRequestOtp}
                  className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-sm"
                >
                  <Smartphone size={16} />
                  Send OTP
                  <ChevronRight size={14} />
                </button>

                <button
                  onClick={() => { usePatientStore.getState().setAppMode('demo'); navigate('/'); }}
                  className="w-full flex items-center justify-center gap-2 text-muted text-sm hover:text-white transition-colors py-2"
                >
                  <ArrowLeft size={13} />
                  Back to Hospital Dashboard
                </button>
              </motion.div>
            )}

            {/* STEP 2 — OTP */}
            {step === 2 && !success && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-5"
              >
                <div>
                  <h2 className="text-white font-bold text-xl mb-1">Enter Verification Code</h2>
                  <p className="text-muted text-sm">
                    A 6-digit OTP has been sent to your registered contact.
                  </p>
                </div>

                {/* Dev hint */}
                {devOtpHint && (
                  <motion.div
                    className="p-3 rounded-xl border border-amber/30 bg-amber/8"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <div className="text-amber text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <Cpu size={10} /> Demo Mode — OTP Hint
                    </div>
                    <div className="text-white font-mono font-bold text-2xl tracking-[8px] text-center py-1">
                      {devOtpHint}
                    </div>
                    <div className="text-muted text-[10px] text-center mt-1">
                      In production, this is sent via SMS/Email
                    </div>
                  </motion.div>
                )}

                <OtpInputGroup
                  value={otpValue}
                  onChange={setOtpValue}
                  onComplete={(code) => handleVerifyOtp(code)}
                />

                {/* Error */}
                {(localError || otpError) && (
                  <motion.div
                    className="flex items-center gap-2 text-danger text-sm p-3 rounded-lg bg-danger/8 border border-danger/20"
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <AlertCircle size={14} className="flex-shrink-0" />
                    {localError || otpError}
                  </motion.div>
                )}

                <button
                  onClick={() => handleVerifyOtp()}
                  className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-sm"
                >
                  <CheckCircle2 size={16} />
                  Verify & Access Twin
                </button>

                <div className="flex items-center justify-between">
                  <button
                    onClick={handleBack}
                    className="flex items-center gap-1.5 text-muted text-sm hover:text-white transition-colors"
                  >
                    <ArrowLeft size={13} />
                    Change ID
                  </button>
                  <button
                    onClick={() => { clearOtpState(); handleRequestOtp(); }}
                    className="flex items-center gap-1.5 text-muted text-sm hover:text-cyan transition-colors"
                  >
                    <RefreshCw size={12} />
                    Resend OTP
                  </button>
                </div>
              </motion.div>
            )}

            {/* SUCCESS */}
            {success && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-6 text-center space-y-4"
              >
                <div className="w-16 h-16 rounded-2xl bg-medical/20 flex items-center justify-center mx-auto">
                  <CheckCircle2 size={32} className="text-medical" />
                </div>
                <div>
                  <div className="text-white font-bold text-xl mb-1">Identity Verified!</div>
                  <div className="text-muted text-sm">Loading your Digital Twin...</div>
                </div>
                <div className="flex justify-center gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="w-2 h-2 rounded-full bg-cyan processing-dot" style={{ animationDelay: `${i * 0.2}s` }} />
                  ))}
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 space-y-2">
          <div className="flex items-center justify-center gap-4 text-muted text-xs">
            <span className="flex items-center gap-1"><Shield size={10} /> End-to-End Encrypted</span>
            <span className="flex items-center gap-1"><Cpu size={10} /> AI-Powered</span>
          </div>
          <div className="text-muted text-[10px]">
            HoloCare AI · Patient-Driven Digital Twin Platform · v3.0
          </div>
        </div>
      </motion.div>
    </div>
  );
}
