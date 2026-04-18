import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import usePatientStore from '../store/patientStore';
import { getVoiceEngine } from '../lib/voiceEngine';
import PatientHeader from '../components/twin/PatientHeader';
import Body3D from '../components/twin/Body3D';
import OrganDetailPanel from '../components/twin/OrganDetailPanel';
import VoiceBar from '../components/twin/VoiceBar';
import OverviewTab from '../components/twin/tabs/OverviewTab';
import TimelineTab from '../components/twin/tabs/TimelineTab';
import LabsTab from '../components/twin/tabs/LabsTab';
import ScansTab from '../components/twin/tabs/ScansTab';
import MedicationsTab from '../components/twin/tabs/MedicationsTab';
import NotesTab from '../components/twin/tabs/NotesTab';
import LoadingScreen from '../components/shared/LoadingScreen';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'labs', label: 'Labs' },
  { id: 'scans', label: 'Scans' },
  { id: 'medications', label: 'Medications' },
  { id: 'notes', label: 'Notes' },
];

export default function PatientTwin() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { patients, selectedPatient, selectPatient, activeTab, setActiveTab, setCurrentNarration, setVoicePlaying } = usePatientStore();
  const [loading, setLoading] = useState(true);

  // Resolve patient from route param
  useEffect(() => {
    let patient = selectedPatient;
    if (!patient) {
      patient = patients.find((p) => p.id === id);
      if (patient) selectPatient(patient);
      else { navigate('/'); return; }
    }

    // Loading sequence
    const timer = setTimeout(() => {
      setLoading(false);
      // Auto-play overview narration
      setTimeout(() => {
        if (patient?.voice_overview) {
          const engine = getVoiceEngine();
          engine.onStart(() => setVoicePlaying(true));
          engine.onEnd(() => setVoicePlaying(false));
          setCurrentNarration(patient.voice_overview);
          engine.speak(patient.voice_overview);
        }
      }, 800);
    }, 1800);

    return () => clearTimeout(timer);
  }, [id, patients]);

  const patient = selectedPatient || patients.find((p) => p.id === id);

  if (loading || !patient) return <LoadingScreen message="Initializing Digital Twin..." />;

  const renderTab = () => {
    switch (activeTab) {
      case 'overview': return <OverviewTab patient={patient} />;
      case 'timeline': return <TimelineTab patient={patient} />;
      case 'labs': return <LabsTab patient={patient} />;
      case 'scans': return <ScansTab patient={patient} />;
      case 'medications': return <MedicationsTab patient={patient} />;
      case 'notes': return <NotesTab patient={patient} />;
      default: return <OverviewTab patient={patient} />;
    }
  };

  return (
    <div className="grid-bg scanline min-h-screen flex flex-col overflow-hidden" style={{ height: '100vh' }}>
      {/* Patient Header Bar */}
      <PatientHeader patient={patient} />

      {/* Main 3-column layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* LEFT — 3D Digital Twin */}
        <motion.div
          className="w-[28%] flex-shrink-0 p-3 pt-0"
          initial={{ x: -40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="h-full glass-card overflow-hidden" style={{ border: '1px solid rgba(0,212,255,0.12)' }}>
            <Body3D patient={patient} />
          </div>
        </motion.div>

        {/* CENTER — Main patient data with tabs */}
        <motion.div
          className="flex-1 flex flex-col min-w-0 pt-0 pb-3"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {/* Tab navigation */}
          <div className="flex items-center gap-1 px-3 py-2 border-b border-white/5 bg-surface/40 flex-shrink-0">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`tab-btn relative ${activeTab === tab.id ? 'tab-btn-active' : 'tab-btn-inactive'}`}
              >
                {tab.label}
                {tab.id === 'labs' && patient.lab_values?.some(l => l.status === 'critical') && (
                  <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-danger" />
                )}
                {tab.id === 'scans' && patient.scans?.length > 0 && (
                  <span className="ml-1.5 text-[10px] bg-cyan/15 text-cyan rounded-full px-1.5 py-0.5">{patient.scans.length}</span>
                )}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-y-auto px-3 py-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {renderTab()}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* RIGHT — Organ Detail Panel */}
        <motion.div
          className="w-[28%] flex-shrink-0 p-3 pt-0"
          initial={{ x: 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <div className="h-full">
            <OrganDetailPanel patient={patient} />
          </div>
        </motion.div>
      </div>

      {/* Floating voice bar */}
      <AnimatePresence>
        <VoiceBar />
      </AnimatePresence>
    </div>
  );
}
