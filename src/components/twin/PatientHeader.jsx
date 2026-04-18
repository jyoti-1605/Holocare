import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, Droplets, Wind, Thermometer, Zap, Activity, Calendar } from 'lucide-react';
import usePatientStore from '../../store/patientStore';
import { differenceInDays } from 'date-fns';

function VitalPill({ icon: Icon, label, value, unit, isAlert, sparkle }) {
  const [displayed, setDisplayed] = useState(value);

  // Simulate subtle live updates
  useEffect(() => {
    const timer = setInterval(() => {
      const jitter = (Math.random() - 0.5) * 3;
      setDisplayed(typeof value === 'number' ? parseFloat((value + jitter).toFixed(1)) : value);
    }, 4000 + Math.random() * 3000);
    return () => clearInterval(timer);
  }, [value]);

  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all ${isAlert ? 'bg-danger/8 border-danger/25' : 'bg-black/20 border-white/8'}`}>
      <Icon size={13} className={isAlert ? 'text-danger' : 'text-muted'} />
      <div>
        <div className={`font-mono text-sm font-bold leading-none ${isAlert ? 'text-danger glow-text-red' : 'text-white'}`}>
          {displayed}{unit}
        </div>
        <div className="text-muted text-[10px] mt-0.5">{label}</div>
      </div>
      {isAlert && <div className="w-1.5 h-1.5 rounded-full bg-danger pulse-dot ml-1" />}
    </div>
  );
}

export default function PatientHeader({ patient }) {
  const navigate = useNavigate();
  const { clearPatient } = usePatientStore();
  const daysSince = differenceInDays(new Date(), new Date(patient.admission_date));

  const v = patient.vitals;
  const vitals = [
    { icon: Heart, label: 'Heart Rate', value: v.heart_rate, unit: ' bpm', isAlert: v.heart_rate > 100 || v.heart_rate < 50 },
    { icon: Droplets, label: 'Blood Pressure', value: `${v.bp_systolic}/${v.bp_diastolic}`, unit: '', isAlert: v.bp_systolic > 160 || v.bp_systolic < 90 },
    { icon: Wind, label: 'SpO2', value: v.oxygen_saturation, unit: '%', isAlert: v.oxygen_saturation < 94 },
    { icon: Thermometer, label: 'Temperature', value: v.temperature, unit: '°C', isAlert: v.temperature > 38.5 },
    { icon: Zap, label: 'Glucose', value: v.glucose, unit: ' mg/dL', isAlert: v.glucose > 200 || v.glucose < 70 },
    { icon: Activity, label: 'Resp. Rate', value: v.respiratory_rate, unit: '/min', isAlert: v.respiratory_rate > 25 },
  ];

  const statusCfg = {
    critical: { cls: 'badge-critical', label: 'CRITICAL' },
    moderate: { cls: 'badge-moderate', label: 'MODERATE' },
    stable: { cls: 'badge-stable', label: 'STABLE' },
  }[patient.status] || { cls: 'badge-stable', label: 'STABLE' };

  return (
    <motion.div
      className="glass-card rounded-b-none border-b-0 px-4 py-3"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
    >
      <div className="flex items-center gap-4">
        {/* Back button */}
        <button
          onClick={() => { clearPatient(); navigate('/'); }}
          className="p-2 rounded-lg hover:bg-white/5 transition-colors flex items-center gap-1.5 text-muted hover:text-white"
        >
          <ArrowLeft size={16} />
          <span className="text-xs">Dashboard</span>
        </button>

        {/* Patient info */}
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm font-mono flex-shrink-0"
            style={{ background: `${patient.avatar_color}20`, border: `1.5px solid ${patient.avatar_color}50`, color: patient.avatar_color }}
          >
            {patient.avatar_initials}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="gradient-text text-xl font-bold leading-none">{patient.name}</h1>
              <span className="font-mono text-xs text-muted bg-surface px-2 py-0.5 rounded border border-white/8">{patient.id}</span>
              <span className={`chip text-[10px] font-bold tracking-wider ${statusCfg.cls}`}>{statusCfg.label}</span>
            </div>
            <div className="flex items-center gap-3 mt-1 text-muted text-xs">
              <span>{patient.age}y • {patient.gender} • {patient.blood_group}</span>
              <span>•</span>
              <div className="flex items-center gap-1">
                <Calendar size={10} />
                <span>Day {daysSince} admitted</span>
              </div>
              <span>•</span>
              <span>{patient.admitting_doctor}</span>
              <span>•</span>
              <span>{patient.department}</span>
            </div>
          </div>
        </div>

        {/* Vitals strip */}
        <div className="flex items-center gap-2 ml-auto flex-wrap">
          {vitals.map((v) => (
            <VitalPill key={v.label} {...v} />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
