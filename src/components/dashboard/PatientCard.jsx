import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Heart, Droplets, Wind, Thermometer, Zap, AlertCircle, Calendar, Bed, Lock, ShieldCheck, Clock } from 'lucide-react';
import usePatientStore from '../../store/patientStore';
import useAuthStore from '../../store/useAuthStore';
import { PATIENT_PROFILES } from '../../data/mockData';
import { formatDistanceToNow, differenceInDays } from 'date-fns';
import { useState, useEffect } from 'react';

const STATUS_CONFIG = {
  critical: { label: 'CRITICAL', className: 'badge-critical', border: 'border-l-danger', glow: 'hover:shadow-[0_0_30px_rgba(255,71,87,0.3)]' },
  moderate: { label: 'MODERATE', className: 'badge-moderate', border: 'border-l-amber', glow: 'hover:shadow-[0_0_20px_rgba(255,179,71,0.2)]' },
  stable: { label: 'STABLE', className: 'badge-stable', border: 'border-l-medical', glow: 'hover:shadow-[0_0_20px_rgba(0,255,136,0.15)]' },
  discharged: { label: 'DISCHARGED', className: '', border: 'border-l-muted', glow: '' },
};

function VitalIcon({ icon: Icon, value, unit, isAlert, isLocked }) {
  return (
    <div className={`flex items-center gap-1 ${isAlert ? 'text-danger' : 'text-muted'}`}>
      <Icon size={10} />
      {isLocked ? (
        <div className="w-8 h-2 bg-white/10 rounded-full animate-pulse blur-[1px]" />
      ) : (
        <>
          <span className="font-mono text-[10px] font-semibold">{value}</span>
          <span className="text-[9px] opacity-60">{unit}</span>
        </>
      )}
    </div>
  );
}

export default function PatientCard({ patient, index }) {
  const navigate = useNavigate();
  const { selectPatient } = usePatientStore();
  const { isAccessGranted, consentGrants } = useAuthStore();

  // Map hospital patient ID to HC-ID for health twin access check
  const profile = PATIENT_PROFILES.find(p => p.patient_id === patient.id);
  const hcId = profile?.hc_id;
  const hasAccess = hcId ? isAccessGranted(hcId) : false;
  const grant = hcId ? consentGrants[hcId] : null;

  const cfg = STATUS_CONFIG[patient.status] || STATUS_CONFIG.stable;
  const daysSince = differenceInDays(new Date(), new Date(patient.admission_date));

  const handleClick = () => {
    if (hasAccess) {
      selectPatient(patient);
      navigate(`/patient/${patient.id}`);
    }
  };

  const hrAlert = patient.vitals.heart_rate > 100 || patient.vitals.heart_rate < 50;
  const o2Alert = patient.vitals.oxygen_saturation < 94;
  const tempAlert = patient.vitals.temperature > 38.5;
  const bpAlert = patient.vitals.bp_systolic > 160 || patient.vitals.bp_systolic < 90;

  // Tiny countdown timer
  const [timeLeft, setTimeLeft] = useState('');
  useEffect(() => {
    if (hasAccess && grant) {
      const update = () => {
        const rem = Math.max(0, grant.expiresAt - Date.now());
        const mins = Math.floor(rem / 60000);
        const secs = Math.floor((rem % 60000) / 1000);
        setTimeLeft(`${mins}:${secs.toString().padStart(2, '0')}`);
      };
      update();
      const t = setInterval(update, 1000);
      return () => clearInterval(t);
    }
  }, [hasAccess, grant]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4 }}
      whileHover={{ y: -4, scale: 1.01 }}
      onClick={handleClick}
      className={`glass-card relative ${hasAccess ? 'cursor-pointer' : 'cursor-default'} border-l-4 ${cfg.border} ${cfg.glow} transition-all duration-300 overflow-hidden hover:border-opacity-100 ${!hasAccess ? 'opacity-90 grayscale-[0.3]' : ''}`}
    >
      {/* Access Protection Overlay for non-granted */}
      {!hasAccess && (
        <div className="absolute inset-0 z-10 bg-space/40 backdrop-blur-[1px] flex items-center justify-center pointer-events-none">
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-space/80 border border-white/10 flex items-center justify-center">
              <Lock size={16} className="text-muted" />
            </div>
            <span className="text-[10px] font-bold text-muted uppercase tracking-[1px]">Twin Locked</span>
          </div>
        </div>
      )}

      {/* Top strip: avatar + name */}
      <div className="p-4 pb-0">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            {/* Avatar */}
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm font-mono flex-shrink-0"
              style={{ background: `${patient.avatar_color}20`, border: `1.5px solid ${patient.avatar_color}50`, color: patient.avatar_color }}
            >
              {patient.avatar_initials}
            </div>
            <div>
              <div className="text-white font-semibold text-sm leading-tight">{patient.name}</div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-muted text-xs">{patient.age}y</span>
                <span className="text-muted text-xs">•</span>
                <span className="text-muted text-xs">{patient.gender}</span>
                {hasAccess && (
                  <>
                    <span className="text-muted text-xs">•</span>
                    <span className="font-mono text-xs text-cyan/70">{patient.blood_group}</span>
                  </>
                )}
              </div>
            </div>
          </div>
          {/* Status badge */}
          <div className="flex flex-col items-end gap-1.5">
            <span className={`chip text-[10px] font-bold tracking-wider ${cfg.className}`}>
              {cfg.label}
            </span>
            {hasAccess && (
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-medical/10 border border-medical/30">
                <ShieldCheck size={10} className="text-medical" />
                <span className="text-medical text-[9px] font-bold uppercase tracking-tighter">Verified</span>
                <div className="flex items-center gap-1 text-white text-[9px] font-mono opacity-80 border-l border-medical/30 ml-1 pl-1.5">
                  <Clock size={8} />
                  {timeLeft}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Diagnosis */}
        <div className="mb-3">
          <div className="text-white/90 text-xs font-medium truncate">{patient.primary_diagnosis}</div>
          <div className="text-muted text-[10px] mt-0.5">{patient.department} · {patient.admitting_doctor}</div>
        </div>

        {/* Ward info */}
        <div className="flex items-center gap-3 mb-3">
          <div className="flex items-center gap-1 text-muted text-[10px]">
            <Bed size={10} />
            <span>{patient.ward} · Bed {patient.bed_number}</span>
          </div>
          <div className="flex items-center gap-1 text-muted text-[10px]">
            <Calendar size={10} />
            <span>Day {daysSince} of admission</span>
          </div>
        </div>
      </div>

      {/* Vitals strip (Blurred when locked) */}
      <div className={`px-4 py-2 bg-black/20 border-t border-white/5 grid grid-cols-4 gap-1 ${!hasAccess ? 'filter blur-[1px]' : ''}`}>
        <VitalIcon icon={Heart} value={patient.vitals.heart_rate} unit="bpm" isAlert={hrAlert} isLocked={!hasAccess} />
        <VitalIcon icon={Droplets} value={`${patient.vitals.bp_systolic}/${patient.vitals.bp_diastolic}`} unit="mmHg" isAlert={bpAlert} isLocked={!hasAccess} />
        <VitalIcon icon={Wind} value={patient.vitals.oxygen_saturation} unit="%" isAlert={o2Alert} isLocked={!hasAccess} />
        <VitalIcon icon={Thermometer} value={patient.vitals.temperature} unit="°C" isAlert={tempAlert} isLocked={!hasAccess} />
      </div>

      {/* Bottom row */}
      <div className="px-4 py-2 flex items-center justify-between">
        <div className="text-muted text-[10px]">
          Admitted {formatDistanceToNow(new Date(patient.admission_date), { addSuffix: true })}
        </div>
        {hasAccess ? (
          <div className="text-cyan text-[10px] font-bold flex items-center gap-1">
            AI Digital Twin Ready <ChevronRight size={10} />
          </div>
        ) : (
          <div className="text-muted text-[10px] flex items-center gap-1 italic opacity-60">
            Consent required for AI Access
          </div>
        )}
      </div>
    </motion.div>
  );
}
