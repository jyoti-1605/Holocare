import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import LandingLogin from './pages/LandingLogin';
import HospitalLogin from './pages/HospitalLogin';
import Dashboard from './pages/Dashboard';
import PatientTwin from './pages/PatientTwin';
import PatientLogin from './pages/PatientLogin';
import PatientPortal from './pages/PatientPortal';
import SharedRecord from './pages/SharedRecord';
import ErrorBoundary from './components/shared/ErrorBoundary';
import usePatientStore from './store/patientStore';
import useAuthStore from './store/useAuthStore';
import { PATIENTS, ALL_ALERTS } from './data/mockData';

export default function App() {
  const { setPatients, initAlertFeed } = usePatientStore();

  useEffect(() => {
    setPatients(PATIENTS);
    initAlertFeed(ALL_ALERTS.map((a) => ({
      ...a,
      id: Math.random().toString(36).slice(2),
      timestamp: Date.now(),
    })));
  }, []);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          {/* ── Landing (role selector) ── */}
          <Route path="/" element={<LandingLogin />} />

          {/* ── Hospital routes ── */}
          <Route path="/hospital-login" element={<HospitalLogin />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/patient/:id" element={<PatientTwin />} />

          {/* ── Patient routes ── */}
          <Route path="/patient-login" element={<PatientLogin />} />
          <Route path="/patient-portal" element={<PatientPortal />} />

          {/* ── Shared record via QR / secure link ── */}
          <Route path="/shared/:token" element={<SharedRecord />} />

          {/* ── Fallback ── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
