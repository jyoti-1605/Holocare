import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, FlaskConical, TrendingUp, TrendingDown, Minus, Cpu } from 'lucide-react';

function StatusBadge({ status }) {
  const cfg = {
    critical: 'chip-danger', high: 'chip-amber', low: 'chip-amber', normal: 'chip-green',
  };
  return <span className={`chip text-[10px] ${cfg[status] || 'chip-cyan'}`}>{status?.toUpperCase()}</span>;
}

function TrendIcon({ trend }) {
  if (trend === 'rising') return <TrendingUp size={12} className="text-danger" />;
  if (trend === 'falling') return <TrendingDown size={12} className="text-medical" />;
  return <Minus size={12} className="text-muted" />;
}

export default function LabsTab({ patient }) {
  const [dragging, setDragging] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [mockResult, setMockResult] = useState(null);
  const fileRef = useRef();

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file.name);
  };

  const processFile = (filename) => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setUploaded(true);
      setMockResult({
        filename,
        conditions: ['Elevated inflammatory markers', 'Mild anaemia'],
        extracted_values: [
          { name: 'CBC - WBC', value: '14.2', normal: '4.5–11.0', status: 'high' },
          { name: 'Hemoglobin', value: '11.2', normal: '13.5–17.5', status: 'low' },
          { name: 'CRP', value: '85', normal: '<10', status: 'high' },
        ],
        summary: 'Mild leukocytosis with elevated CRP suggest active inflammation or early infection. Mild anaemia of chronic disease.',
        alerts: ['Elevated WBC — consider culture if febrile'],
      });
    }, 2500);
  };

  return (
    <div className="space-y-4">
      {/* Upload zone */}
      <div
        className={`drop-zone ${dragging ? 'dragging' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
      >
        <input ref={fileRef} type="file" className="hidden" accept=".pdf,.jpg,.png,.jpeg"
          onChange={(e) => e.target.files[0] && processFile(e.target.files[0].name)} />
        {processing ? (
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full border-2 border-t-cyan border-cyan/20 animate-spin mb-2" />
            <p className="text-cyan text-sm">AI parsing report...</p>
          </div>
        ) : (
          <>
            <Upload size={28} className="text-cyan/50 mx-auto mb-2" />
            <p className="text-white text-sm font-medium">Drop lab report here</p>
            <p className="text-muted text-xs mt-1">PDF, JPG, PNG — AI extracted in real time</p>
          </>
        )}
      </div>

      {/* Mock AI result after upload */}
      {uploaded && mockResult && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card-medical p-4">
          <div className="flex items-center gap-2 mb-2">
            <FlaskConical size={14} className="text-medical" />
            <span className="text-medical text-sm font-semibold">AI Report Analysis Complete</span>
          </div>
          <p className="text-muted text-xs mb-2 italic">"{mockResult.summary}"</p>
          {mockResult.alerts?.map((a, i) => (
            <div key={i} className="chip chip-amber text-xs mb-1">{a}</div>
          ))}
          <table className="holo-table mt-2">
            <thead><tr><th>Test</th><th>Found</th><th>Normal</th><th>Status</th></tr></thead>
            <tbody>
              {mockResult.extracted_values.map((v) => (
                <tr key={v.name}>
                  <td className="text-muted text-xs">{v.name}</td>
                  <td className={`font-bold ${v.status === 'high' || v.status === 'critical' ? 'text-amber' : v.status === 'low' ? 'text-amber' : 'text-medical'}`}>{v.value}</td>
                  <td className="text-muted text-xs">{v.normal}</td>
                  <td><StatusBadge status={v.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}

      {/* Existing lab values */}
      <div>
        <h4 className="text-xs text-muted uppercase tracking-wider font-semibold mb-2 flex items-center gap-2">
          Current Lab Panel
          {patient.lab_values?.some(l => l.source_type === 'ai_generated') && (
            <span className="ai-badge-inline"><Cpu size={9} />Includes AI data</span>
          )}
        </h4>
        <div className="glass-card overflow-hidden">
          <table className="holo-table">
            <thead>
              <tr>
                <th>Test Name</th><th>Value</th><th>Normal Range</th><th>Status</th><th>Trend</th><th></th>
              </tr>
            </thead>
            <tbody>
              {patient.lab_values?.map((lab) => (
                <motion.tr
                  key={lab.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`cursor-pointer ${lab.source_type === 'ai_generated' ? 'ai-row' : ''}`}
                >
                  <td className="text-white text-xs font-medium">{lab.name}</td>
                  <td className={`font-bold text-sm ${lab.status === 'critical' ? 'text-danger' : lab.status === 'high' || lab.status === 'low' ? 'text-amber' : 'text-medical'}`}>
                    {lab.value} <span className="text-muted text-[10px] font-normal">{lab.unit}</span>
                  </td>
                  <td className="text-muted text-xs">{lab.normal}</td>
                  <td><StatusBadge status={lab.status} /></td>
                  <td><TrendIcon trend={lab.trend} /></td>
                  <td>{lab.source_type === 'ai_generated' && <span className="ai-badge-inline"><Cpu size={8} />AI</span>}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
