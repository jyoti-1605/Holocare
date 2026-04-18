import { Activity, Bell, Share2, Cpu, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import usePatientStore from '../../store/patientStore';
import useAuthStore from '../../store/useAuthStore';

export default function PatientPortalHeader({ patient, onNavigateShare, onSwitchToHospital }) {
  const { newAlertCount, clearAlertCount } = usePatientStore();
  const { patientId, patientProfile } = useAuthStore();

  return (
    <motion.header
      className="glass-card rounded-none border-x-0 border-t-0 px-5 py-3 flex items-center gap-4 sticky top-0 z-50"
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-medical flex items-center justify-center">
          <Activity size={16} className="text-space" />
        </div>
        <div>
          <div className="gradient-text font-bold text-base leading-none font-display">HoloCare AI</div>
          <div className="text-muted text-[9px] tracking-[2px]">PATIENT PORTAL</div>
        </div>
      </div>

      {/* Center — patient info */}
      <div className="flex-1 flex items-center justify-center gap-3">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center text-space font-bold text-xs flex-shrink-0"
          style={{ backgroundColor: patientProfile?.avatar_color || '#00d4ff' }}
        >
          {patientProfile?.avatar_initials || '??'}
        </div>
        <div className="text-center">
          <div className="text-white font-semibold text-sm">{patientProfile?.name || 'Patient'}</div>
          <div className="text-muted text-[10px] font-mono">{patientId} · AI-Powered Digital Twin</div>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan/8 border border-cyan/20">
          <Cpu size={10} className="text-cyan" />
          <span className="text-cyan text-[9px] font-bold tracking-wider">LIVE</span>
          <div className="w-1.5 h-1.5 rounded-full bg-cyan pulse-dot" />
        </div>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-3">
        {/* Alerts */}
        <button
          className="relative p-2 rounded-lg hover:bg-white/5 transition-colors"
          onClick={clearAlertCount}
        >
          <Bell size={16} className={newAlertCount > 0 ? 'text-danger' : 'text-muted'} />
          {newAlertCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-danger text-white text-[9px] flex items-center justify-center font-bold">
              {newAlertCount > 9 ? '9+' : newAlertCount}
            </span>
          )}
        </button>

        {/* Share shortcut */}
        <button
          onClick={onNavigateShare}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyan/10 border border-cyan/25 text-cyan text-xs font-semibold hover:bg-cyan/15 transition-all"
        >
          <Share2 size={12} />
          Share Records
        </button>

        {/* Back to hospital demo */}
        {onSwitchToHospital && (
          <button
            onClick={onSwitchToHospital}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-muted text-xs hover:text-white hover:bg-white/8 transition-all"
          >
            <ArrowLeft size={12} />
            Hospital View
          </button>
        )}
      </div>
    </motion.header>
  );
}
