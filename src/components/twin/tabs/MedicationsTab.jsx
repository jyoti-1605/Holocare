import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { Plus, AlertTriangle, CheckCircle2, XCircle, Pill } from 'lucide-react';

const ORG_COLORS = {
  Cardiovascular: 'chip-danger', Renal: 'chip-cyan', Respiratory: 'chip-cyan',
  Endocrine: 'chip-amber', 'GI': 'chip-green', Haematology: 'chip-amber',
  General: 'chip-cyan', 'General (Antibiotic)': 'chip-amber', 'General (Analgesia)': 'chip-green',
  'GI/Cardiovascular': 'chip-amber', 'Respiratory (Antibiotic)': 'chip-danger',
  'Respiratory (Steroid)': 'chip-amber', 'Respiratory (Bronchodilator)': 'chip-cyan',
};

const MOCK_DRUG_CHECK = (newDrug) => ({
  safe: false,
  interactions: [
    {
      drugs: ['Heparin Infusion', newDrug],
      severity: 'moderate',
      description: 'Concurrent use may increase bleeding risk. Monitor INR closely.',
    },
  ],
  recommendation: 'Use with caution. Reduce dose if significant bleeding risk. Monitor coagulation parameters.',
});

export default function MedicationsTab({ patient }) {
  const [showAdd, setShowAdd] = useState(false);
  const [newDrug, setNewDrug] = useState({ name: '', dosage: '', frequency: '', organ_system: 'Cardiovascular' });
  const [drugCheck, setDrugCheck] = useState(null);
  const [checking, setChecking] = useState(false);

  const checkDrug = () => {
    if (!newDrug.name) return;
    setChecking(true);
    setTimeout(() => {
      setDrugCheck(MOCK_DRUG_CHECK(newDrug.name));
      setChecking(false);
    }, 1800);
  };

  return (
    <div className="space-y-3">
      {/* Add medication button */}
      <div className="flex justify-end">
        <button
          className="btn-primary flex items-center gap-2 text-sm py-2 px-3"
          onClick={() => { setShowAdd(!showAdd); setDrugCheck(null); }}
        >
          <Plus size={14} /> Add Medication
        </button>
      </div>

      {/* Add medication form */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="glass-card p-4 overflow-hidden"
          >
            <h4 className="text-sm font-semibold text-white mb-3">New Medication + Drug Interaction Check</h4>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="text-muted text-xs mb-1 block">Drug Name</label>
                <input className="holoinput text-sm" value={newDrug.name} onChange={e => setNewDrug(d => ({...d, name: e.target.value}))} placeholder="e.g. Warfarin 5mg" />
              </div>
              <div>
                <label className="text-muted text-xs mb-1 block">Dosage</label>
                <input className="holoinput text-sm" value={newDrug.dosage} onChange={e => setNewDrug(d => ({...d, dosage: e.target.value}))} placeholder="e.g. 5 mg" />
              </div>
              <div>
                <label className="text-muted text-xs mb-1 block">Frequency</label>
                <input className="holoinput text-sm" value={newDrug.frequency} onChange={e => setNewDrug(d => ({...d, frequency: e.target.value}))} placeholder="e.g. Once daily" />
              </div>
              <div>
                <label className="text-muted text-xs mb-1 block">Organ System</label>
                <select className="holoinput text-sm" value={newDrug.organ_system} onChange={e => setNewDrug(d => ({...d, organ_system: e.target.value}))}>
                  {['Cardiovascular','Renal','Respiratory','Endocrine','GI','Haematology','General'].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                className="btn-primary text-sm py-2 px-4 flex items-center gap-2"
                onClick={checkDrug}
                disabled={checking}
              >
                {checking ? <><div className="w-3 h-3 border border-t-transparent border-space/80 rounded-full animate-spin" /> Checking...</> : '⚡ Check Interactions'}
              </button>
            </div>

            {/* Drug check result */}
            <AnimatePresence>
              {drugCheck && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`mt-3 p-3 rounded-xl border ${drugCheck.safe ? 'bg-medical/8 border-medical/25' : 'bg-danger/8 border-danger/25'}`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    {drugCheck.safe ? <CheckCircle2 size={14} className="text-medical" /> : <AlertTriangle size={14} className="text-danger" />}
                    <span className={`font-semibold text-sm ${drugCheck.safe ? 'text-medical' : 'text-danger'}`}>
                      {drugCheck.safe ? 'No Interactions Found — Safe to Add' : 'Drug Interaction Detected'}
                    </span>
                  </div>
                  {!drugCheck.safe && drugCheck.interactions.map((inter, i) => (
                    <div key={i} className="mb-2">
                      <div className="text-danger text-xs font-medium">{inter.drugs.join(' + ')}</div>
                      <div className="text-muted text-xs">{inter.description}</div>
                    </div>
                  ))}
                  <div className="text-amber text-xs mt-1">
                    <strong>Recommendation:</strong> {drugCheck.recommendation}
                  </div>
                  <button className="btn-ghost text-xs py-1.5 mt-2" onClick={() => setShowAdd(false)}>
                    Add Anyway with Caution
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Medication list */}
      <div className="space-y-2">
        {patient.medications?.map((med, i) => (
          <motion.div
            key={med.name}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass-card p-3 flex items-center gap-3"
          >
            <div className="w-8 h-8 rounded-lg bg-cyan/10 border border-cyan/20 flex items-center justify-center flex-shrink-0">
              <Pill size={14} className="text-cyan" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-white font-semibold text-sm">{med.name}</span>
                <span className={`chip text-[10px] ${ORG_COLORS[med.organ_system] || 'chip-cyan'}`}>{med.organ_system}</span>
                {med.status === 'active' ? (
                  <span className="chip chip-green text-[10px]">ACTIVE</span>
                ) : (
                  <span className="chip text-[10px] text-muted border border-muted/20">STOPPED</span>
                )}
              </div>
              <div className="flex items-center gap-3 mt-0.5 text-muted text-xs">
                <span className="font-mono">{med.dosage}</span>
                <span>•</span>
                <span>{med.frequency}</span>
                <span>•</span>
                <span>{med.prescribed_by}</span>
              </div>
            </div>
            <div className="text-muted text-[10px] flex-shrink-0 text-right">
              {med.start_date ? format(new Date(med.start_date), 'dd MMM') : ''}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
