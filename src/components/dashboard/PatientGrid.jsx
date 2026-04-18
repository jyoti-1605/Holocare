import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Plus, Users } from 'lucide-react';
import usePatientStore from '../../store/patientStore';
import PatientCard from './PatientCard';

const DEPTS = ['All Departments', 'Nephrology', 'Internal Medicine', 'Cardiology', 'Gastroenterology', 'General Surgery', 'Pulmonology'];
const RISKS = ['All Risk Levels', 'critical', 'moderate', 'stable'];
const WARDS = ['All Wards', 'ICU', 'General Ward', 'Cardiac ICU', 'Hepatology Ward', 'Surgical Ward', 'Respiratory ICU'];

export default function PatientGrid() {
  const { patients, setShowAdmitModal } = usePatientStore();
  const [search, setSearch] = useState('');
  const [dept, setDept] = useState('All Departments');
  const [risk, setRisk] = useState('All Risk Levels');
  const [ward, setWard] = useState('All Wards');

  const filtered = patients.filter((p) => {
    const q = search.toLowerCase();
    const matchesSearch = !q ||
      p.name.toLowerCase().includes(q) ||
      p.primary_diagnosis.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      p.admitting_doctor.toLowerCase().includes(q);
    const matchesDept = dept === 'All Departments' || p.department === dept;
    const matchesRisk = risk === 'All Risk Levels' || p.status === risk;
    const matchesWard = ward === 'All Wards' || p.ward === ward;
    return matchesSearch && matchesDept && matchesRisk && matchesWard;
  });

  return (
    <div className="flex flex-col h-full">
      {/* Search + Filter bar */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
          <input
            type="text"
            placeholder="Search patients, diagnosis, doctor..."
            className="holoinput pl-9 text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="holoinput text-sm w-44" value={dept} onChange={(e) => setDept(e.target.value)}>
          {DEPTS.map((d) => <option key={d}>{d}</option>)}
        </select>
        <select className="holoinput text-sm w-36" value={risk} onChange={(e) => setRisk(e.target.value)}>
          {RISKS.map((r) => <option key={r}>{r === 'All Risk Levels' ? r : r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
        </select>
        <select className="holoinput text-sm w-44" value={ward} onChange={(e) => setWard(e.target.value)}>
          {WARDS.map((w) => <option key={w}>{w}</option>)}
        </select>
        <motion.button
          className="btn-primary flex items-center gap-2 whitespace-nowrap text-sm py-2.5 px-4"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setShowAdmitModal(true)}
        >
          <Plus size={16} />
          Admit Patient
        </motion.button>
      </div>

      {/* Results count */}
      <div className="flex items-center gap-2 mb-3">
        <Users size={13} className="text-muted" />
        <span className="text-muted text-xs">
          Showing <span className="text-cyan font-semibold">{filtered.length}</span> of {patients.length} patients
        </span>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto pr-1">
        <AnimatePresence mode="popLayout">
          {filtered.length > 0 ? (
            <div className="grid grid-cols-3 gap-4">
              {filtered.map((patient, i) => (
                <PatientCard key={patient.id} patient={patient} index={i} />
              ))}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-48 text-center"
            >
              <Search size={32} className="text-muted mb-3 opacity-40" />
              <p className="text-muted">No patients match your filters</p>
              <button className="btn-ghost mt-3 text-sm py-1.5 px-4" onClick={() => { setSearch(''); setDept('All Departments'); setRisk('All Risk Levels'); setWard('All Wards'); }}>
                Clear filters
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
