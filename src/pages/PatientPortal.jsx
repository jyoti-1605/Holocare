import { useState, useEffect, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Clock } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import usePatientStore from '../store/patientStore';
import { PATIENTS, PATIENT_PROFILES } from '../data/mockData';
import PatientNav from '../components/patient/PatientNav';
import PatientPortalHeader from '../components/patient/PatientPortalHeader';
import ReportUploader from '../components/patient/ReportUploader';
import SharePanel from '../components/patient/SharePanel';

import LoadingScreen from '../components/shared/LoadingScreen';

// Lazy import tabs/3D from existing components
import Body3D from '../components/twin/Body3D';
import OrganDetailPanel from '../components/twin/OrganDetailPanel';
import OverviewTab from '../components/twin/tabs/OverviewTab';
import TimelineTab from '../components/twin/tabs/TimelineTab';
import LabsTab from '../components/twin/tabs/LabsTab';

// ── Health Timeline with upload history ──────────────────────
function HealthTimeline({ patient, uploadedReports }) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-white font-bold text-lg mb-1">Health Timeline</h2>
        <p className="text-muted text-sm">Complete history of your health events and AI-processed reports.</p>
      </div>

      {uploadedReports?.length > 0 && (
        <div>
          <div className="text-muted text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
            <Activity size={10} /> Recently Uploaded Reports
          </div>
          <div className="space-y-2 mb-5">
            {uploadedReports.slice(0, 3).map((r, i) => (
              <div key={i} className="glass-card-ai rounded-xl p-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-cyan/10 border border-cyan/20 flex items-center justify-center flex-shrink-0">
                  <Activity size={14} className="text-cyan" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-white text-sm font-medium truncate">{r.reportType}</div>
                  <div className="text-muted text-xs">{r.fileName} · {new Date(r.processedAt).toLocaleDateString()}</div>
                </div>
                <span className="ai-badge">AI</span>
              </div>
            ))}
          </div>
        </div>
      )}


      <TimelineTab patient={patient} />
    </div>
  );
}

// ── Digital Twin view (3D + overview) ────────────────────────
function MyDigitalTwin({ patient }) {
  return (
    <div className="h-full flex flex-col space-y-4">
      <div>
        <h2 className="text-white font-bold text-lg mb-1">My Digital Twin</h2>
        <p className="text-muted text-sm">Your real-time 3D health model. AI updates organs as you upload reports.</p>
      </div>



      <div className="flex-1 flex gap-4 min-h-0">
        {/* 3D Body */}
        <div className="flex-1 glass-card overflow-hidden" style={{ border: '1px solid rgba(0,212,255,0.15)', minHeight: '420px' }}>
          <Suspense fallback={<div className="flex items-center justify-center h-full text-muted text-sm">Loading 3D model...</div>}>
            <Body3D patient={patient} />
          </Suspense>
        </div>

        {/* Organ detail */}
        <div className="w-72 flex-shrink-0">
          <OrganDetailPanel patient={patient} />
        </div>
      </div>

      {/* Overview below */}
      <div className="flex-shrink-0">
        <OverviewTab patient={patient} />
      </div>
    </div>
  );
}

// ── Main Patient Portal ───────────────────────────────────────
export default function PatientPortal() {
  const navigate = useNavigate();
  const { isAuthenticated, patientId, patientProfile, sessionExpiry } = useAuthStore();
  const { patients, setPatients, applyAiReport, addUploadedReport, uploadedReports, setAppMode } = usePatientStore();

  const [activeSection, setActiveSection] = useState('twin');
  const [loading, setLoading] = useState(true);
  const [patient, setPatient] = useState(null);

  // Auth guard
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/patient-login');
      return;
    }

    // Check session expiry
    if (sessionExpiry && Date.now() > sessionExpiry) {
      useAuthStore.getState().logout();
      navigate('/patient-login');
      return;
    }

    // Load patients if empty
    let pats = patients;
    if (!pats?.length) {
      pats = PATIENTS;
      setPatients(PATIENTS);
    }

    // Find this patient's linked hospital record
    const profile = PATIENT_PROFILES.find((p) => p.hc_id === patientId);
    if (profile) {
      const linked = pats.find((p) => p.id === profile.patient_id);
      setPatient(linked || null);
    }

    setTimeout(() => setLoading(false), 1000);
  }, [isAuthenticated, patientId, patients]);

  const handleReportProcessed = (aiResult) => {
    if (!patient) return;
    applyAiReport(patient.id, aiResult);
    addUploadedReport(aiResult);
    // Refresh local patient reference
    const updated = usePatientStore.getState().patients.find((p) => p.id === patient.id);
    if (updated) setPatient(updated);
  };

  // Re-sync patient when store changes
  useEffect(() => {
    if (patient?.id) {
      const updated = patients.find((p) => p.id === patient.id);
      if (updated) setPatient(updated);
    }
  }, [patients]);

  const handleSwitchToHospital = () => {
    setAppMode('demo');
    navigate('/');
  };

  if (loading || !patient) {
    return <LoadingScreen message="Loading Your Digital Twin..." />;
  }

  const renderSection = () => {
    switch (activeSection) {
      case 'twin':
        return <MyDigitalTwin patient={patient} />;
      case 'upload':
        return (
          <ReportUploader
            patient={patient}
            onReportProcessed={handleReportProcessed}
          />
        );
      case 'timeline':
        return <HealthTimeline patient={patient} uploadedReports={uploadedReports} />;
      case 'share':
        return <SharePanel patient={patient} />;
      default:
        return <MyDigitalTwin patient={patient} />;
    }
  };

  return (
    <div className="grid-bg scanline min-h-screen flex flex-col overflow-hidden" style={{ height: '100vh' }}>
      {/* Header */}
      <PatientPortalHeader
        patient={patient}
        onNavigateShare={() => setActiveSection('share')}
        onSwitchToHospital={handleSwitchToHospital}
      />

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Nav */}
        <PatientNav
          activeSection={activeSection}
          onNavigate={setActiveSection}
        />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              {renderSection()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
