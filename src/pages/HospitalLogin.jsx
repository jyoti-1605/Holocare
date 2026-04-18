import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity, Cpu, Shield, Hospital, ChevronRight,
  Lock, AlertCircle, CheckCircle2, ArrowLeft, Eye, EyeOff,
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import usePatientStore from '../store/patientStore';

// ── Animated particles ─────────────────────────────────────────
function Particles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(25)].map((_, i) => (
        <div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-medical/20"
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

export default function HospitalLogin() {
  const navigate = useNavigate();
  const { hospitalAuthenticated, hospitalLogin, hospitalLoginError, clearHospitalLoginError } = useAuthStore();
  const { setAppMode } = usePatientStore();

  const [hospitalId, setHospitalId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // If already authenticated, go to dashboard
  useEffect(() => {
    if (hospitalAuthenticated) {
      navigate('/dashboard');
    }
  }, [hospitalAuthenticated]);

  // Clear errors when input changes
  useEffect(() => {
    setLocalError('');
    clearHospitalLoginError();
  }, [hospitalId, password]);

  const handleLogin = async () => {
    setLocalError('');
    if (!hospitalId.trim() || !password.trim()) {
      setLocalError('Please enter Hospital ID and password.');
      return;
    }

    setLoading(true);
    // Simulate slight loading time
    await new Promise((r) => setTimeout(r, 600));

    const ok = hospitalLogin(hospitalId, password);
    if (ok) {
      setSuccess(true);
      setAppMode('hospital');
      setTimeout(() => navigate('/dashboard'), 1200);
    } else {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleLogin();
  };

  return (
    <div className="grid-bg scanline min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
      <Particles />

      {/* Glow orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-medical/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-cyan/5 blur-3xl pointer-events-none" />

      <motion.div
        className="relative z-10 w-full max-w-md px-4"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-medical to-cyan-500 flex items-center justify-center glow-green">
                <Hospital size={26} className="text-space" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-cyan pulse-dot" />
            </div>
          </div>
          <div className="gradient-text font-bold text-3xl font-display mb-1">HoloCare AI</div>
          <div className="text-muted text-sm tracking-[3px] uppercase mb-3">Hospital Portal</div>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-medical/8 border border-medical/20">
            <Cpu size={12} className="text-medical" />
            <span className="text-medical text-xs font-semibold">Consent-Based Access System</span>
          </div>
        </div>

        {/* Card */}
        <div className="glass-card p-7 relative overflow-hidden" style={{ border: '1px solid rgba(0,255,136,0.15)' }}>
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-medical/3 blur-2xl pointer-events-none" />

          <AnimatePresence mode="wait">
            {/* Login Form */}
            {!success && (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div>
                  <h2 className="text-white font-bold text-xl mb-1">Hospital Sign In</h2>
                  <p className="text-muted text-sm">Access your patient dashboard and digital twin portal.</p>
                </div>

                {/* Hospital ID */}
                <div>
                  <label className="text-muted text-xs font-semibold uppercase tracking-wider mb-2 block">
                    Hospital ID
                  </label>
                  <div className="relative">
                    <Hospital size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
                    <input
                      type="text"
                      value={hospitalId}
                      onChange={(e) => setHospitalId(e.target.value.toUpperCase())}
                      onKeyDown={handleKeyDown}
                      placeholder="HOSP-001"
                      className="holoinput pl-10 font-mono uppercase"
                      style={{ borderColor: 'rgba(0,255,136,0.2)' }}
                      autoFocus
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="text-muted text-xs font-semibold uppercase tracking-wider mb-2 block">
                    Password
                  </label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Enter password"
                      className="holoinput pl-10 pr-10"
                      style={{ borderColor: 'rgba(0,255,136,0.2)' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white transition-colors"
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {/* Demo hint */}
                <div className="flex items-start gap-2 p-3 rounded-lg bg-medical/5 border border-medical/15">
                  <Shield size={13} className="text-medical flex-shrink-0 mt-0.5" />
                  <div className="text-muted text-xs leading-relaxed">
                    <span className="text-medical font-semibold">Demo: </span>
                    Use <span className="font-mono text-white">HOSP-001</span> /{' '}
                    <span className="font-mono text-white">demo123</span> to sign in.
                  </div>
                </div>

                {/* Error */}
                {(localError || hospitalLoginError) && (
                  <motion.div
                    className="flex items-center gap-2 text-danger text-sm p-3 rounded-lg bg-danger/8 border border-danger/20"
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <AlertCircle size={14} className="flex-shrink-0" />
                    {localError || hospitalLoginError}
                  </motion.div>
                )}

                {/* Submit */}
                <button
                  onClick={handleLogin}
                  disabled={loading}
                  className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-sm"
                  style={{ background: 'linear-gradient(135deg, #00ff88, #00cc6a)', color: '#0a0e1a' }}
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-space/40 border-t-space rounded-full animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      <Hospital size={16} />
                      Sign In to Hospital Portal
                      <ChevronRight size={14} />
                    </>
                  )}
                </button>

                <button
                  onClick={() => navigate('/')}
                  className="w-full flex items-center justify-center gap-2 text-muted text-sm hover:text-white transition-colors py-2"
                >
                  <ArrowLeft size={13} />
                  Back to Role Selection
                </button>
              </motion.div>
            )}

            {/* Success */}
            {success && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-6 text-center space-y-4"
              >
                <div className="w-16 h-16 rounded-2xl bg-medical/20 flex items-center justify-center mx-auto glow-green">
                  <CheckCircle2 size={32} className="text-medical" />
                </div>
                <div>
                  <div className="text-white font-bold text-xl mb-1">Access Granted!</div>
                  <div className="text-muted text-sm">Loading Hospital Dashboard...</div>
                </div>
                <div className="flex justify-center gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="w-2 h-2 rounded-full bg-medical processing-dot" style={{ animationDelay: `${i * 0.2}s` }} />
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
            HoloCare AI · Hospital Portal · Access requires patient consent per HIPAA
          </div>
        </div>
      </motion.div>
    </div>
  );
}
