import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Heart, Wind, Droplet, ActivitySquare, AlertTriangle, Play, Volume2, ChevronRight } from 'lucide-react';
import { useEffect } from 'react';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';
import usePatientStore from '../../store/patientStore';
import { getVoiceEngine } from '../../lib/voiceEngine';
import { ORGAN_LABELS, ORGAN_SEVERITY_COLORS } from '../../data/mockData';

const ORGAN_ICONS = {
  brain: Brain, heart: Heart, left_lung: Wind, right_lung: Wind,
  liver: Droplet, left_kidney: Droplet, right_kidney: Droplet,
  stomach: ActivitySquare, pancreas: ActivitySquare, intestines: ActivitySquare,
  spine: ActivitySquare, thyroid: ActivitySquare, bladder: Droplet,
};

function SeverityMeter({ severity }) {
  const widths = { critical: '90%', moderate: '55%', normal: '25%' };
  return (
    <div className="severity-meter mb-2">
      <div className={`severity-fill-${severity}`} style={{ width: widths[severity] }} />
    </div>
  );
}

function OrganLabValues({ patient, organKey }) {
  // Map organs to relevant lab values
  const organLabMap = {
    left_kidney: ['Creatinine', 'BUN', 'eGFR', 'Potassium'],
    right_kidney: ['Creatinine', 'BUN', 'eGFR', 'Potassium'],
    heart: ['Troponin I', 'CK-MB', 'BNP'],
    left_lung: ['PaO2', 'PaCO2', 'pH', 'WBC'],
    right_lung: ['PaO2', 'PaCO2', 'pH', 'WBC'],
    liver: ['ALT', 'AST', 'Bilirubin (Total)', 'Albumin', 'PT/INR'],
    pancreas: ['HbA1c', 'Glucose', 'Creatinine'],
    thyroid: ['TSH', 'Free T4'],
    intestines: ['Hemoglobin', 'MCV', 'Serum Ferritin'],
    stomach: ['ALT', 'Hemoglobin'],
    bladder: ['Creatinine', 'BUN'],
    brain: ['WBC', 'Glucose'],
    spine: [],
  };

  const relevantTests = organLabMap[organKey] || [];
  const labs = patient.lab_values?.filter(l => relevantTests.includes(l.name)) || [];

  if (labs.length === 0) return <p className="text-muted text-xs">No specific lab values for this organ.</p>;

  return (
    <table className="holo-table w-full text-xs">
      <thead>
        <tr>
          <th>Test</th><th>Value</th><th>Normal</th><th>Status</th>
        </tr>
      </thead>
      <tbody>
        {labs.map((lab) => (
          <tr key={lab.name}>
            <td className="text-muted">{lab.name}</td>
            <td className={`font-bold ${lab.status === 'critical' ? 'text-danger' : lab.status === 'high' ? 'text-amber' : lab.status === 'low' ? 'text-amber' : 'text-medical'}`}>
              {lab.value} {lab.unit}
            </td>
            <td className="text-muted">{lab.normal}</td>
            <td>
              <span className={`chip text-[10px] ${lab.status === 'critical' ? 'chip-danger' : lab.status === 'high' || lab.status === 'low' ? 'chip-amber' : 'chip-green'}`}>
                {lab.status?.toUpperCase()}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function OrganDetailPanel({ patient }) {
  const { selectedOrgan, setVoicePlaying, setCurrentNarration } = usePatientStore();

  const condition = selectedOrgan ? patient.organ_conditions?.[selectedOrgan] : null;
  const severity = condition?.severity || 'normal';
  const color = ORGAN_SEVERITY_COLORS[severity];
  const Icon = ORGAN_ICONS[selectedOrgan] || Heart;
  const narrationText = patient.organ_narrations?.[selectedOrgan];

  // Auto-play narration when organ selected
  useEffect(() => {
    if (!selectedOrgan || !narrationText) return;
    const engine = getVoiceEngine();
    engine.onStart(() => setVoicePlaying(true));
    engine.onEnd(() => setVoicePlaying(false));
    setCurrentNarration(narrationText);
    // Small delay for smooth transition
    const timer = setTimeout(() => engine.speak(narrationText), 400);
    return () => { clearTimeout(timer); };
  }, [selectedOrgan]);

  // Trend data from vitals
  const trendData = patient.vitals_history?.slice(-10).map((v, i) => ({
    i,
    val: selectedOrgan?.includes('kidney') ? v.glucose : selectedOrgan?.includes('lung') ? v.oxygen_saturation : selectedOrgan === 'heart' ? v.heart_rate : v.heart_rate,
  })) || [];

  if (!selectedOrgan) {
    return (
      <div className="glass-card h-full flex flex-col items-center justify-center text-center p-6">
        <motion.div
          animate={{ x: [-4, 4, -4] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
          className="text-4xl mb-4"
        >
          ←
        </motion.div>
        <div className="w-12 h-12 rounded-full bg-cyan/10 border border-cyan/20 flex items-center justify-center mb-3">
          <ActivitySquare size={20} className="text-cyan/60" />
        </div>
        <p className="text-white font-semibold mb-1">Organ Analysis</p>
        <p className="text-muted text-sm">Select any organ on the 3D model to view detailed analysis, lab values, and AI narration</p>

        {/* Quick organ legend */}
        <div className="mt-6 w-full space-y-1">
          {Object.entries(patient.organ_conditions || {})
            .filter(([, c]) => c.severity !== 'normal')
            .slice(0, 4)
            .map(([key, cond]) => (
              <div key={key} className="flex items-center gap-2 text-xs text-left px-3 py-1.5 rounded-lg hover:bg-white/5 cursor-pointer">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: ORGAN_SEVERITY_COLORS[cond.severity] }} />
                <span className="text-white">{ORGAN_LABELS[key]}</span>
                <span className="text-muted ml-auto capitalize">{cond.severity}</span>
              </div>
            ))}
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={selectedOrgan}
        initial={{ x: 30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 30, opacity: 0 }}
        className="glass-card h-full flex flex-col overflow-hidden"
        style={{ borderColor: `${color}30` }}
      >
        {/* Organ header */}
        <div className="p-4 border-b border-white/5 flex-shrink-0">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}15`, border: `1px solid ${color}40` }}>
              <Icon size={18} style={{ color }} />
            </div>
            <div>
              <h3 className="text-white font-bold text-base leading-none">{ORGAN_LABELS[selectedOrgan]}</h3>
              <span className={`chip text-[10px] font-bold mt-1 inline-flex ${severity === 'critical' ? 'badge-critical' : severity === 'moderate' ? 'chip-amber' : 'chip-green'}`}>
                {severity.toUpperCase()}
              </span>
            </div>
          </div>
          <SeverityMeter severity={severity} />
          <p className="text-muted text-xs leading-relaxed">{condition?.condition}</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Lab values */}
          <div>
            <h4 className="text-xs text-muted uppercase tracking-wider font-semibold mb-2">Relevant Lab Values</h4>
            <OrganLabValues patient={patient} organKey={selectedOrgan} />
          </div>

          {/* Trend chart */}
          <div>
            <h4 className="text-xs text-muted uppercase tracking-wider font-semibold mb-2">Trend (24h)</h4>
            <div className="h-20">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="organGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="val" stroke={color} fill="url(#organGrad)" strokeWidth={2} dot={false} />
                  <Tooltip contentStyle={{ background: '#0f1629', border: `1px solid ${color}40`, borderRadius: '8px', fontSize: '11px', color: '#fff' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Active medications for this organ */}
          {patient.medications?.filter(m => {
            const sys = m.organ_system?.toLowerCase() || '';
            const key = selectedOrgan.toLowerCase().replace('_', '');
            return sys.includes(key.replace('left', '').replace('right', '').slice(0, 5)) ||
              (selectedOrgan.includes('kidney') && sys.includes('renal')) ||
              (selectedOrgan.includes('lung') && sys.includes('respir')) ||
              (selectedOrgan === 'heart' && sys.includes('cardio')) ||
              (selectedOrgan === 'liver' && sys.includes('gi')) ||
              (selectedOrgan === 'pancreas' && sys.includes('endocr')) ||
              (selectedOrgan === 'thyroid' && sys.includes('endocr'));
          }).slice(0, 3).map((med) => (
            <div key={med.name} className="flex items-center gap-2 text-xs p-2 rounded-lg bg-black/20 border border-white/5">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan" />
              <span className="text-white font-medium">{med.name}</span>
              <span className="text-muted ml-auto">{med.dosage}</span>
            </div>
          ))}

          {/* AI Voice Narration */}
          {narrationText && (
            <div className="glass-card-medical rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <Volume2 size={13} className="text-medical" />
                <span className="text-xs text-medical font-semibold">AI Clinical Narration</span>
              </div>
              <p className="text-muted text-xs leading-relaxed italic">"{narrationText}"</p>
              <button
                className="mt-2 flex items-center gap-1.5 text-xs text-cyan hover:text-white transition-colors"
                onClick={() => {
                  const engine = getVoiceEngine();
                  engine.speak(narrationText);
                  setVoicePlaying(true);
                  setCurrentNarration(narrationText);
                }}
              >
                <Play size={11} /> Re-play narration
              </button>
            </div>
          )}

          {/* Recommended actions */}
          {patient.ai_followups?.slice(0, 3).map((followup, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-muted hover:text-white transition-colors cursor-pointer group">
              <ChevronRight size={11} className="text-cyan group-hover:translate-x-1 transition-transform" />
              <span>{followup}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
