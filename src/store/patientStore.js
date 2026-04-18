import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const usePatientStore = create(
  persist(
    (set, get) => ({
      // Patient state
      patients: [],
      selectedPatient: null,
      selectedOrgan: null,
      activeTab: 'overview',

      // UI state
      isLoading: false,
      showAdmitModal: false,
      alertFeed: [],
      newAlertCount: 0,

      // Voice state
      isVoicePlaying: false,
      isMuted: false,
      currentNarration: '',

      // ── NEW: App mode ──────────────────────────────
      // 'demo' = existing hospital view
      // 'patient' = patient-driven portal
      appMode: 'demo',
      setAppMode: (mode) => set({ appMode: mode }),

      // ── NEW: AI-uploaded reports log ───────────────
      uploadedReports: [],
      addUploadedReport: (report) =>
        set((state) => ({ uploadedReports: [report, ...state.uploadedReports] })),

      // ── NEW: Apply AI report data to a patient ─────
      applyAiReport: (patientId, aiResult) => {
        set((state) => {
          const patients = state.patients.map((p) => {
            if (p.id !== patientId) return p;

            // Merge organ conditions (AI takes priority for affected organs)
            const updatedConditions = { ...p.organ_conditions };
            aiResult.conditions.forEach((c) => {
              if (updatedConditions[c.organ]) {
                updatedConditions[c.organ] = {
                  ...updatedConditions[c.organ],
                  severity: c.severity,
                  condition: c.condition,
                  source_type: 'ai_generated',
                  ai_updated: true,
                  last_updated: c.last_updated,
                  ai_note: c.ai_note,
                };
              }
            });

            // Merge lab values (add new, update existing by name)
            const existingLabs = [...(p.lab_values || [])];
            aiResult.lab_values.forEach((newLab) => {
              const idx = existingLabs.findIndex((l) => l.name === newLab.name);
              if (idx >= 0) {
                existingLabs[idx] = { ...existingLabs[idx], ...newLab };
              } else {
                existingLabs.push(newLab);
              }
            });

            // Prepend timeline event
            const updatedTimeline = [aiResult.timeline_event, ...(p.timeline || [])];

            // Update AI summary if provided
            const updatedSummary = aiResult.ai_summary
              ? `[AI UPDATE from ${aiResult.reportType}] ${aiResult.ai_summary}\n\n---\n${p.ai_summary}`
              : p.ai_summary;

            return {
              ...p,
              organ_conditions: updatedConditions,
              lab_values: existingLabs,
              timeline: updatedTimeline,
              ai_summary: updatedSummary,
            };
          });

          // Also update selectedPatient if it's the same one
          const selectedPatient = state.selectedPatient?.id === patientId
            ? patients.find((p) => p.id === patientId)
            : state.selectedPatient;

          // Push alerts
          const newAlerts = aiResult.alerts.map((a) => ({
            ...a,
            patient_id: patientId,
            id: Math.random().toString(36).slice(2),
            timestamp: Date.now(),
          }));

          return {
            patients,
            selectedPatient,
            alertFeed: [...newAlerts, ...state.alertFeed].slice(0, 50),
            newAlertCount: state.newAlertCount + newAlerts.length,
          };
        });
      },

      // Actions
      setPatients: (patients) => set({ patients }),

      selectPatient: (patient) =>
        set({ selectedPatient: patient, selectedOrgan: null, activeTab: 'overview' }),

      clearPatient: () =>
        set({ selectedPatient: null, selectedOrgan: null, activeTab: 'overview' }),

      selectOrgan: (organKey) => set({ selectedOrgan: organKey }),
      clearOrgan: () => set({ selectedOrgan: null }),

      setActiveTab: (tab) => set({ activeTab: tab }),

      setShowAdmitModal: (show) => set({ showAdmitModal: show }),

      setVoicePlaying: (playing) => set({ isVoicePlaying: playing }),
      setMuted: (muted) => set({ isMuted: muted }),
      setCurrentNarration: (text) => set({ currentNarration: text }),

      pushAlert: (alert) =>
        set((state) => ({
          alertFeed: [alert, ...state.alertFeed].slice(0, 50),
          newAlertCount: state.newAlertCount + 1,
        })),

      clearAlertCount: () => set({ newAlertCount: 0 }),

      initAlertFeed: (alerts) => set({ alertFeed: alerts }),

      admitPatient: (patientData) => {
        const newPatient = {
          ...patientData,
          id: `P-00${get().patients.length + 7}`,
          admission_date: new Date().toISOString(),
          active_alerts_count: 0,
          alerts: [],
          timeline: [
            {
              event_type: 'admission',
              event_date: new Date().toISOString(),
              title: 'Patient Admitted',
              description: patientData.admission_reason || 'New patient admission.',
              performed_by: patientData.admitting_doctor || 'On-duty Physician',
              icon: 'bed',
            },
          ],
          organ_conditions: Object.fromEntries(
            ['brain', 'heart', 'left_lung', 'right_lung', 'liver', 'left_kidney', 'right_kidney',
              'stomach', 'pancreas', 'intestines', 'spine', 'thyroid', 'bladder'].map((o) => [
                o,
                { severity: 'normal', condition: 'Under assessment', shortName: o.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) },
              ])
          ),
          lab_values: [],
          medications: patientData.current_medications || [],
          scans: [],
          vitals: { heart_rate: 72, bp_systolic: 120, bp_diastolic: 80, oxygen_saturation: 98, temperature: 37.0, glucose: 95, respiratory_rate: 16 },
          vitals_history: [],
          ai_summary: `${patientData.name} has been newly admitted. Full assessment and digital twin initialization in progress. Please upload lab reports and scans to populate the AI analysis.`,
          ai_followups: ['Complete baseline lab panel', 'Imaging as clinically indicated', 'Initial nurse assessment'],
          ai_risk_alerts: [],
          voice_overview: `New patient ${patientData.name}, ${patientData.age} year old ${patientData.gender}. Admitted to ${patientData.department}. Full assessment in progress.`,
          organ_narrations: {},
          avatar_initials: patientData.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(),
          avatar_color: '#00d4ff',
          bmi: (patientData.weight / ((patientData.height / 100) ** 2)).toFixed(1),
        };

        set((state) => ({
          patients: [newPatient, ...state.patients],
          showAdmitModal: false,
        }));
      },
    }),
    {
      name: 'holocare-patient-store',
      partialize: (state) => ({
        appMode: state.appMode,
        uploadedReports: state.uploadedReports,
        // Don't persist patients (always reload from mockData)
      }),
    }
  )
);

export default usePatientStore;
