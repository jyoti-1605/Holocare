import { motion } from 'framer-motion';
import {
  User, Upload, Clock, Share2, LogOut, Activity, ChevronRight, Cpu,
} from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';

const NAV_ITEMS = [
  { id: 'twin', label: 'My Digital Twin', icon: Activity, desc: '3D health model' },
  { id: 'upload', label: 'Upload Reports', icon: Upload, desc: 'Lab reports & scans' },
  { id: 'timeline', label: 'Health Timeline', icon: Clock, desc: 'All health events' },
  { id: 'share', label: 'Share Records', icon: Share2, desc: 'QR, link & PDF' },
];

export default function PatientNav({ activeSection, onNavigate }) {
  const { patientId, patientProfile, logout } = useAuthStore();

  return (
    <motion.div
      className="w-64 flex-shrink-0 glass-card rounded-none border-y-0 border-l-0 flex flex-col h-full"
      initial={{ x: -40, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Patient identity */}
      <div className="p-5 border-b border-cyan/10">
        <div className="flex items-center gap-3 mb-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-space font-bold text-lg flex-shrink-0"
            style={{ backgroundColor: patientProfile?.avatar_color || '#00d4ff' }}
          >
            {patientProfile?.avatar_initials || '??'}
          </div>
          <div className="min-w-0">
            <div className="text-white font-semibold text-sm truncate">
              {patientProfile?.name || 'Patient'}
            </div>
            <div className="text-cyan text-xs font-mono">{patientId}</div>
          </div>
        </div>

        {/* Patient mode badge */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-cyan/5 border border-cyan/15">
          <Cpu size={12} className="text-cyan flex-shrink-0" />
          <div>
            <div className="text-cyan text-[10px] font-bold tracking-wider">PATIENT PORTAL</div>
            <div className="text-muted text-[9px]">AI-Driven Digital Twin</div>
          </div>
          <div className="ml-auto w-2 h-2 rounded-full bg-cyan pulse-dot" />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {NAV_ITEMS.map((item, i) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;

          return (
            <motion.button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`patient-nav-item w-full ${isActive ? 'active' : ''}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                isActive
                  ? 'bg-cyan/20 border border-cyan/30'
                  : 'bg-white/5 border border-white/8'
              }`}>
                <Icon size={15} className={isActive ? 'text-cyan' : 'text-muted'} />
              </div>
              <div className="flex-1 min-w-0 text-left">
                <div className={`text-sm font-medium ${isActive ? 'text-cyan' : 'text-white/80'}`}>
                  {item.label}
                </div>
                <div className="text-[10px] text-muted truncate">{item.desc}</div>
              </div>
              {isActive && <ChevronRight size={14} className="text-cyan flex-shrink-0" />}
            </motion.button>
          );
        })}
      </nav>

      {/* Bottom — info + logout */}
      <div className="p-3 border-t border-white/5 space-y-2">
        <div className="px-3 py-2 rounded-lg bg-medical/5 border border-medical/15">
          <div className="text-medical text-[10px] font-bold tracking-wider mb-0.5">DATA OWNERSHIP</div>
          <div className="text-muted text-[9px] leading-relaxed">
            You own your health data. Hospitals see it in read-only mode.
          </div>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 w-full px-4 py-2.5 rounded-lg text-muted hover:text-danger hover:bg-danger/5 transition-all text-sm border border-transparent hover:border-danger/15"
        >
          <LogOut size={14} />
          Sign Out
        </button>
      </div>
    </motion.div>
  );
}
