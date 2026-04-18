import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, AlertTriangle, CheckCircle2, Bell } from 'lucide-react';
import { HOSPITAL_STATS, PATIENTS } from '../../data/mockData';

function CountUp({ target, duration = 1500 }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target]);
  return <span>{count}</span>;
}

const STATS = [
  {
    label: 'Total Admitted',
    value: HOSPITAL_STATS.total_admitted,
    icon: Users,
    color: 'cyan',
    glow: 'glow-cyan',
    border: 'border-cyan/20',
    bg: 'bg-cyan/5',
    textColor: 'text-cyan',
    sub: 'Active inpatients',
  },
  {
    label: 'Critical Patients',
    value: HOSPITAL_STATS.critical_patients,
    icon: AlertTriangle,
    color: 'danger',
    glow: 'pulse-critical',
    border: 'border-danger/25',
    bg: 'bg-danger/5',
    textColor: 'text-danger',
    sub: 'Requires immediate care',
    pulse: true,
  },
  {
    label: 'Discharges Today',
    value: HOSPITAL_STATS.discharges_today,
    icon: CheckCircle2,
    color: 'medical',
    glow: 'glow-green',
    border: 'border-medical/20',
    bg: 'bg-medical/5',
    textColor: 'text-medical',
    sub: 'Recovery successful',
  },
  {
    label: 'Pending Alerts',
    value: HOSPITAL_STATS.pending_alerts,
    icon: Bell,
    color: 'amber',
    glow: 'glow-amber',
    border: 'border-amber/20',
    bg: 'bg-amber/5',
    textColor: 'text-amber',
    sub: 'Requires attention',
  },
];

export default function StatsBar() {
  return (
    <div className="grid grid-cols-4 gap-4 px-6 py-4">
      {STATS.map((stat, i) => (
        <motion.div
          key={stat.label}
          className={`glass-card p-4 flex items-center gap-4 hover-lift cursor-default ${stat.pulse ? 'pulse-critical' : ''}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 + 0.3, duration: 0.5 }}
        >
          <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center flex-shrink-0`}>
            <stat.icon size={22} className={stat.textColor} />
          </div>
          <div>
            <div className={`text-3xl font-bold font-mono ${stat.textColor}`}>
              <CountUp target={stat.value} />
            </div>
            <div className="text-white text-sm font-semibold leading-tight">{stat.label}</div>
            <div className="text-muted text-[11px]">{stat.sub}</div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
