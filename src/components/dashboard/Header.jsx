import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Bell, Cpu, Hospital, LogOut, ChevronDown, Shield } from 'lucide-react';
import usePatientStore from '../../store/patientStore';
import useAuthStore from '../../store/useAuthStore';

function LiveClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="text-right">
      <div className="font-mono text-cyan text-lg font-semibold glow-text-cyan">
        {time.toLocaleTimeString('en-IN', { hour12: false })}
      </div>
      <div className="text-muted text-xs">
        {time.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
      </div>
    </div>
  );
}

// Animated typing effect
function TypedTitle({ text = 'INTELLIGENT HEALTHCARE ECOSYSTEM' }) {
  const [displayed, setDisplayed] = useState('');
  const [idx, setIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const delay = deleting ? 40 : 80;
    const timer = setTimeout(() => {
      if (!deleting) {
        if (idx < text.length) {
          setDisplayed(text.slice(0, idx + 1));
          setIdx(idx + 1);
        } else {
          setTimeout(() => setDeleting(true), 3000);
        }
      } else {
        if (idx > 0) {
          setDisplayed(text.slice(0, idx - 1));
          setIdx(idx - 1);
        } else {
          setDeleting(false);
        }
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [idx, deleting, text]);

  return (
    <div className="text-center">
      <div className="text-xs tracking-[6px] text-muted font-medium min-h-[16px]">
        {displayed}<span className="animate-pulse text-cyan">|</span>
      </div>
    </div>
  );
}

// ── Hospital User Menu ────────────────────────────────────────
function HospitalUserMenu() {
  const navigate = useNavigate();
  const { hospitalUser, hospitalLogout } = useAuthStore();
  const { setAppMode } = usePatientStore();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    hospitalLogout();
    setAppMode('demo');
    navigate('/');
  };

  if (!hospitalUser) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl transition-all hover:bg-white/5"
        style={{ border: '1px solid rgba(0,255,136,0.2)' }}
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-medical/30 to-cyan/30 border border-medical/40 flex items-center justify-center">
          <Hospital size={14} className="text-medical" />
        </div>
        <div className="hidden sm:block text-left">
          <div className="text-white text-xs font-semibold leading-tight">{hospitalUser.doctor}</div>
          <div className="text-muted text-[10px] leading-tight">{hospitalUser.name}</div>
        </div>
        <ChevronDown size={12} className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-56 glass-card rounded-xl overflow-hidden z-50"
            style={{ border: '1px solid rgba(0,255,136,0.2)' }}
          >
            <div className="px-4 py-3 border-b border-white/5">
              <div className="text-white text-sm font-semibold">{hospitalUser.doctor}</div>
              <div className="text-muted text-xs">{hospitalUser.role}</div>
              <div className="flex items-center gap-1 mt-1">
                <div className="w-1.5 h-1.5 rounded-full bg-medical pulse-dot" />
                <span className="text-medical text-[10px] font-medium">{hospitalUser.id}</span>
              </div>
            </div>
            <div className="p-2">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-muted text-xs">
                <Shield size={12} className="text-cyan" />
                <span className="text-cyan">Consent-Based Access Active</span>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-danger/80 hover:text-danger hover:bg-danger/8 transition-all text-sm"
              >
                <LogOut size={13} />
                Sign Out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Header() {
  const { newAlertCount, clearAlertCount } = usePatientStore();

  return (
    <motion.header
      className="glass-card rounded-none border-x-0 border-t-0 px-6 py-3 flex items-center gap-4 sticky top-0 z-50"
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 min-w-[200px]">
        <div className="relative">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-medical flex items-center justify-center">
            <Activity size={20} className="text-space" />
          </div>
          <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-medical pulse-dot" />
        </div>
        <div>
          <div className="gradient-text font-bold text-xl leading-none font-display">HoloCare AI</div>
          <div className="text-muted text-[10px] tracking-[2px]">v3.0 NEURAL · HOSPITAL</div>
        </div>
      </div>

      {/* Center typewriter */}
      <div className="flex-1">
        <TypedTitle />
      </div>

      {/* Right section */}
      <div className="flex items-center gap-4 min-w-[340px] justify-end">
        <LiveClock />

        {/* Alert Bell */}
        <button
          className="relative p-2 rounded-lg hover:bg-white/5 transition-colors"
          onClick={clearAlertCount}
        >
          <Bell size={18} className={newAlertCount > 0 ? 'text-danger' : 'text-muted'} />
          {newAlertCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-danger text-white text-[9px] flex items-center justify-center font-bold">
              {newAlertCount > 9 ? '9+' : newAlertCount}
            </span>
          )}
        </button>

        {/* Hospital user menu */}
        <HospitalUserMenu />
      </div>
    </motion.header>
  );
}
