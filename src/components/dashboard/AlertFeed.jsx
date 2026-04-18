import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Info, AlertCircle, Radio } from 'lucide-react';
import usePatientStore from '../../store/patientStore';
import { PATIENTS } from '../../data/mockData';

const SEV_CONFIG = {
  critical: { icon: AlertTriangle, color: 'text-danger', bg: 'bg-danger/5', border: 'border-danger/20', label: 'CRITICAL' },
  warning: { icon: AlertCircle, color: 'text-amber', bg: 'bg-amber/5', border: 'border-amber/20', label: 'WARNING' },
  info: { icon: Info, color: 'text-cyan', bg: 'bg-cyan/5', border: 'border-cyan/15', label: 'INFO' },
};

function timeAgo(timestamp) {
  const diff = Date.now() - timestamp;
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

// Inject new simulated alerts periodically
const SIMULATED = [
  { severity: 'warning', patient_name: 'Raj Kumar', message: 'Potassium trending up — 5.9 mEq/L, approaching critical threshold' },
  { severity: 'critical', patient_name: 'Meena Iyer', message: 'SpO2 dropped to 86% — escalation to NIV may be required' },
  { severity: 'info', patient_name: 'Priya Sharma', message: 'Hemoglobin repeat: 7.5 g/dL — slight improvement on iron therapy' },
  { severity: 'warning', patient_name: 'Arjun Mehta', message: 'Blood pressure low at 95/60 — vasopressor consideration pending' },
  { severity: 'info', patient_name: 'Vikram Singh', message: 'WBC normalized to 9.8 — infection resolving, discharge likely tomorrow' },
  { severity: 'critical', patient_name: 'Meena Iyer', message: 'Respiratory rate 32/min — acute deterioration, ICU team alerted' },
  { severity: 'warning', patient_name: 'Sunita Patel', message: 'INR rose to 2.1 — bleeding risk elevated, Vitamin K continued' },
];

export default function AlertFeed() {
  const { alertFeed, pushAlert } = usePatientStore();
  const navigate = useNavigate();
  const feedRef = useRef(null);
  const simIdx = useRef(0);

  // Inject simulated alerts every 8–15 seconds
  useEffect(() => {
    const inject = () => {
      const alert = SIMULATED[simIdx.current % SIMULATED.length];
      simIdx.current++;
      const patient = PATIENTS.find((p) => p.name === alert.patient_name);
      pushAlert({
        ...alert,
        patient_id: patient?.id || 'P-001',
        id: Math.random().toString(36).slice(2),
        timestamp: Date.now(),
      });
    };

    const interval = setInterval(inject, 10000 + Math.random() * 5000);
    return () => clearInterval(interval);
  }, []);

  const handleAlertClick = (alert) => {
    const patient = PATIENTS.find((p) => p.id === alert.patient_id);
    if (patient) navigate(`/patient/${patient.id}`);
  };

  return (
    <div className="glass-card flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-white/5 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <Radio size={14} className="text-danger animate-pulse" />
          <span className="text-white font-semibold text-sm tracking-wider">LIVE ALERTS</span>
          <div className="w-2 h-2 rounded-full bg-danger pulse-dot" />
        </div>
        <span className="font-mono text-xs text-muted">{alertFeed.length} events</span>
      </div>

      {/* Feed */}
      <div ref={feedRef} className="flex-1 overflow-y-auto p-3 space-y-2">
        <AnimatePresence initial={false}>
          {alertFeed.map((alert) => {
            const cfg = SEV_CONFIG[alert.severity] || SEV_CONFIG.info;
            const Icon = cfg.icon;
            return (
              <motion.div
                key={alert.id}
                initial={{ x: 30, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -30, opacity: 0 }}
                transition={{ duration: 0.3 }}
                onClick={() => handleAlertClick(alert)}
                className={`p-3 rounded-xl border cursor-pointer hover:brightness-110 transition-all ${cfg.bg} ${cfg.border} ${alert.severity === 'critical' ? 'pulse-critical' : ''}`}
              >
                <div className="flex items-start gap-2">
                  <Icon size={13} className={`${cfg.color} mt-0.5 flex-shrink-0`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="text-white text-xs font-semibold truncate">{alert.patient_name}</span>
                      <span className="text-muted text-[10px] flex-shrink-0">
                        {alert.timestamp ? timeAgo(alert.timestamp) : alert.time || 'now'}
                      </span>
                    </div>
                    <p className="text-muted text-[11px] leading-tight">{alert.message}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {alertFeed.length === 0 && (
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <div className="w-8 h-8 rounded-full bg-medical/10 border border-medical/30 flex items-center justify-center mb-2">
              <Info size={14} className="text-medical" />
            </div>
            <p className="text-muted text-xs">No active alerts</p>
          </div>
        )}
      </div>
    </div>
  );
}
