import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PATIENT_PROFILES } from '../data/mockData';

// ─────────────────────────────────────────────
// Mock OTP generation (6-digit)
// ─────────────────────────────────────────────
const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

// ─────────────────────────────────────────────
// Demo hospital credentials
// ─────────────────────────────────────────────
const HOSPITAL_CREDENTIALS = [
  { id: 'HOSP-001', password: 'demo123', name: 'City General Hospital', doctor: 'Dr. Sarah Chen', role: 'Chief of Medicine' },
  { id: 'HOSP-002', password: 'admin123', name: 'Apollo Medical Center', doctor: 'Dr. Rajiv Nair', role: 'Head of Cardiology' },
];

// Access duration: 30 minutes
const ACCESS_DURATION_MS = 30 * 60 * 1000;

const useAuthStore = create(
  persist(
    (set, get) => ({
      // ─────────────────────────────────────
      // PATIENT AUTH
      // ─────────────────────────────────────
      isAuthenticated: false,
      patientId: null,
      patientProfile: null,
      sessionExpiry: null,

      // OTP state (runtime only)
      pendingOtp: null,
      pendingPatientId: null,
      otpExpiry: null,
      otpError: null,
      otpSent: false,
      devOtpHint: null,

      requestOtp: (inputId) => {
        const id = inputId.trim().toUpperCase();
        const profile = PATIENT_PROFILES.find(
          (p) => p.hc_id === id || p.contact === inputId.trim()
        );

        if (!profile) {
          set({ otpError: `No patient found with ID "${inputId}". Try HC-0001 through HC-0006.`, otpSent: false });
          return false;
        }

        const otp = generateOtp();
        const expiry = Date.now() + 5 * 60 * 1000;

        set({
          pendingOtp: otp,
          pendingPatientId: profile.hc_id,
          otpExpiry: expiry,
          otpError: null,
          otpSent: true,
          devOtpHint: otp,
        });

        console.log(`[HoloCare AI Dev] Patient OTP for ${profile.hc_id}: ${otp}`);
        return true;
      },

      verifyOtp: (code) => {
        const { pendingOtp, pendingPatientId, otpExpiry } = get();

        if (!pendingOtp) {
          set({ otpError: 'No OTP requested. Please request an OTP first.' });
          return false;
        }

        if (Date.now() > otpExpiry) {
          set({ otpError: 'OTP has expired. Please request a new one.', pendingOtp: null });
          return false;
        }

        if (code.trim() !== pendingOtp) {
          set({ otpError: 'Incorrect OTP. Please try again.' });
          return false;
        }

        const profile = PATIENT_PROFILES.find((p) => p.hc_id === pendingPatientId);

        set({
          isAuthenticated: true,
          patientId: pendingPatientId,
          patientProfile: profile,
          sessionExpiry: Date.now() + 60 * 60 * 1000,
          pendingOtp: null,
          pendingPatientId: null,
          otpExpiry: null,
          otpError: null,
          otpSent: false,
          devOtpHint: null,
        });

        return true;
      },

      clearOtpState: () => set({
        pendingOtp: null,
        pendingPatientId: null,
        otpExpiry: null,
        otpError: null,
        otpSent: false,
        devOtpHint: null,
      }),

      logout: () => set({
        isAuthenticated: false,
        patientId: null,
        patientProfile: null,
        sessionExpiry: null,
        pendingOtp: null,
        otpSent: false,
        otpError: null,
        devOtpHint: null,
      }),

      // ─────────────────────────────────────
      // HOSPITAL AUTH
      // ─────────────────────────────────────
      hospitalAuthenticated: false,
      hospitalUser: null,       // { id, name, doctor, role }
      hospitalSessionExpiry: null,
      hospitalLoginError: null,

      hospitalLogin: (inputId, password) => {
        const cred = HOSPITAL_CREDENTIALS.find(
          (c) => c.id === inputId.trim().toUpperCase() && c.password === password.trim()
        );

        if (!cred) {
          set({ hospitalLoginError: 'Invalid Hospital ID or password. Try HOSP-001 / demo123' });
          return false;
        }

        set({
          hospitalAuthenticated: true,
          hospitalUser: { id: cred.id, name: cred.name, doctor: cred.doctor, role: cred.role },
          hospitalSessionExpiry: Date.now() + 8 * 60 * 60 * 1000, // 8 hour session
          hospitalLoginError: null,
        });

        console.log(`[HoloCare AI Dev] Hospital logged in: ${cred.id}`);
        return true;
      },

      hospitalLogout: () => set({
        hospitalAuthenticated: false,
        hospitalUser: null,
        hospitalSessionExpiry: null,
        hospitalLoginError: null,
        // Clear all consent access on logout
        consentGrants: {},
        consentPendingOtp: null,
        consentPendingPatientId: null,
        consentOtpSent: false,
        consentDevHint: null,
        consentError: null,
      }),

      clearHospitalLoginError: () => set({ hospitalLoginError: null }),

      // ─────────────────────────────────────
      // CONSENT-BASED ACCESS SYSTEM
      // ─────────────────────────────────────
      // consentGrants: { [patientHcId]: { grantedAt, expiresAt } }
      consentGrants: {},

      // Consent OTP flow state (per-request)
      consentPendingOtp: null,
      consentPendingPatientId: null,
      consentOtpSent: false,
      consentDevHint: null,
      consentError: null,

      requestConsentOtp: (inputId) => {
        const id = inputId.trim().toUpperCase();
        const profile = PATIENT_PROFILES.find((p) => p.hc_id === id);

        if (!profile) {
          set({ consentError: `Patient "${inputId}" not found. Try HC-0001 through HC-0006.`, consentOtpSent: false });
          return false;
        }

        const otp = generateOtp();
        set({
          consentPendingOtp: otp,
          consentPendingPatientId: profile.hc_id,
          consentOtpSent: true,
          consentError: null,
          consentDevHint: otp,
        });

        console.log(`[HoloCare AI Dev] Consent OTP for patient ${profile.hc_id}: ${otp}`);
        return true;
      },

      verifyConsentOtp: (code) => {
        const { consentPendingOtp, consentPendingPatientId, consentGrants } = get();

        if (!consentPendingOtp) {
          set({ consentError: 'No OTP requested. Please request access first.' });
          return null;
        }

        if (code.trim() !== consentPendingOtp) {
          set({ consentError: 'Incorrect OTP. Patient did not approve this code.' });
          return null;
        }

        const now = Date.now();
        const newGrants = {
          ...consentGrants,
          [consentPendingPatientId]: {
            grantedAt: now,
            expiresAt: now + ACCESS_DURATION_MS,
          },
        };

        set({
          consentGrants: newGrants,
          consentPendingOtp: null,
          consentPendingPatientId: null,
          consentOtpSent: false,
          consentDevHint: null,
          consentError: null,
        });

        return consentPendingPatientId;
      },

      clearConsentFlow: () => set({
        consentPendingOtp: null,
        consentPendingPatientId: null,
        consentOtpSent: false,
        consentDevHint: null,
        consentError: null,
      }),

      // Check if hospital has valid (non-expired) access to a patient
      isAccessGranted: (patientHcId) => {
        const { consentGrants } = get();
        const grant = consentGrants[patientHcId];
        if (!grant) return false;
        return Date.now() < grant.expiresAt;
      },

      // Get remaining access time in ms (0 if expired)
      getAccessRemainingMs: (patientHcId) => {
        const { consentGrants } = get();
        const grant = consentGrants[patientHcId];
        if (!grant) return 0;
        return Math.max(0, grant.expiresAt - Date.now());
      },

      // Hospital can expire access immediately (patient revokes)
      revokeAccess: (patientHcId) => {
        const { consentGrants } = get();
        const newGrants = { ...consentGrants };
        delete newGrants[patientHcId];
        set({ consentGrants: newGrants });
      },

      // ─────────────────────────────────────
      // LEGACY hospital OTP (kept for compatibility)
      // ─────────────────────────────────────
      hospitalAccessPatientId: null,
      hospitalOtpSent: false,
      hospitalPendingOtp: null,
      hospitalPendingId: null,
      hospitalAccessError: null,
      hospitalDevHint: null,

      requestHospitalOtp: (inputId) => {
        const id = inputId.trim().toUpperCase();
        const profile = PATIENT_PROFILES.find((p) => p.hc_id === id);
        if (!profile) {
          set({ hospitalAccessError: `Patient "${inputId}" not found.`, hospitalOtpSent: false });
          return false;
        }
        const otp = generateOtp();
        set({
          hospitalPendingOtp: otp,
          hospitalPendingId: profile.hc_id,
          hospitalOtpSent: true,
          hospitalAccessError: null,
          hospitalDevHint: otp,
        });
        return true;
      },

      verifyHospitalOtp: (code) => {
        const { hospitalPendingOtp, hospitalPendingId } = get();
        if (!hospitalPendingOtp) { set({ hospitalAccessError: 'Request OTP first.' }); return null; }
        if (code.trim() !== hospitalPendingOtp) { set({ hospitalAccessError: 'Incorrect OTP.' }); return null; }
        set({
          hospitalAccessPatientId: hospitalPendingId,
          hospitalPendingOtp: null,
          hospitalPendingId: null,
          hospitalOtpSent: false,
          hospitalDevHint: null,
          hospitalAccessError: null,
        });
        return hospitalPendingId;
      },

      clearHospitalAccess: () => set({
        hospitalAccessPatientId: null,
        hospitalOtpSent: false,
        hospitalPendingOtp: null,
        hospitalPendingId: null,
        hospitalAccessError: null,
        hospitalDevHint: null,
      }),
    }),
    {
      name: 'holocare-auth',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        patientId: state.patientId,
        patientProfile: state.patientProfile,
        sessionExpiry: state.sessionExpiry,
        hospitalAuthenticated: state.hospitalAuthenticated,
        hospitalUser: state.hospitalUser,
        hospitalSessionExpiry: state.hospitalSessionExpiry,
        consentGrants: state.consentGrants,
      }),
    }
  )
);

export default useAuthStore;
