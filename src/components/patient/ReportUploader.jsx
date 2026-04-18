import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, FileText, Image, CheckCircle2, AlertCircle, Cpu, X,
  ChevronRight, FlaskConical, Activity, Eye,
} from 'lucide-react';
import { parseReport } from '../../lib/aiEngine';
import AIBadge from '../shared/AIBadge';

const ACCEPTED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
const ACCEPTED_EXT = ['.pdf', '.jpg', '.jpeg', '.png', '.webp'];

function FileIcon({ file }) {
  if (file.type === 'application/pdf') return <FileText size={28} className="text-cyan" />;
  return <Image size={28} className="text-medical" />;
}

function ProcessingDots() {
  return (
    <div className="flex items-center gap-1.5">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="w-2 h-2 rounded-full bg-cyan processing-dot"
          style={{ animationDelay: `${i * 0.2}s` }}
        />
      ))}
    </div>
  );
}

export default function ReportUploader({ patient, onReportProcessed }) {
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [stage, setStage] = useState('idle'); // idle | processing | preview | done | error
  const [progress, setProgress] = useState(0);
  const [aiResult, setAiResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef();

  const handleFile = useCallback(async (file) => {
    if (!file) return;

    // Validate type
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!ACCEPTED_TYPES.includes(file.type) && !ACCEPTED_EXT.includes(ext)) {
      setErrorMsg('Unsupported file type. Please upload a PDF or image (JPG/PNG).');
      setStage('error');
      return;
    }

    setSelectedFile(file);
    setStage('processing');
    setProgress(0);
    setErrorMsg('');

    // Animate progress bar
    const progressInterval = setInterval(() => {
      setProgress((p) => {
        if (p >= 90) { clearInterval(progressInterval); return 90; }
        return p + Math.random() * 12;
      });
    }, 200);

    try {
      const result = await parseReport(file);
      clearInterval(progressInterval);
      setProgress(100);

      setTimeout(() => {
        setAiResult(result);
        setStage('preview');
      }, 400);
    } catch (err) {
      clearInterval(progressInterval);
      setErrorMsg('AI processing failed. Please try again.');
      setStage('error');
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  }, [handleFile]);

  const handleConfirm = () => {
    if (aiResult && onReportProcessed) {
      onReportProcessed(aiResult);
    }
    setStage('done');
    setTimeout(() => {
      setStage('idle');
      setSelectedFile(null);
      setAiResult(null);
      setProgress(0);
    }, 3000);
  };

  const handleReset = () => {
    setStage('idle');
    setSelectedFile(null);
    setAiResult(null);
    setProgress(0);
    setErrorMsg('');
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-white font-bold text-lg mb-1">Upload Medical Reports</h2>
        <p className="text-muted text-sm">Upload lab reports, scans, or any medical document. AI will automatically parse and update your digital twin.</p>
      </div>

      <AIBadge note="AI automatically extracts conditions, lab values, and updates your digital twin · For clinical reference only" />

      {/* Drop Zone */}
      <AnimatePresence mode="wait">
        {stage === 'idle' && (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div
              className={`drop-zone ${dragging ? 'dragging' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                className="hidden"
                onChange={(e) => handleFile(e.target.files[0])}
              />
              <div className="flex flex-col items-center gap-3">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all ${dragging ? 'bg-cyan/20 border-2 border-cyan' : 'bg-cyan/5 border border-cyan/20'
                  }`}>
                  <Upload size={28} className={dragging ? 'text-cyan' : 'text-muted'} />
                </div>
                <div>
                  <div className="text-white font-semibold mb-1">
                    {dragging ? 'Drop file here' : 'Drag & drop or click to upload'}
                  </div>
                  <div className="text-muted text-sm">Supports PDF, JPG, PNG · Up to 20MB</div>
                </div>
                <div className="flex gap-2 mt-1">
                  {['Lab Report', 'X-Ray', 'Scan', 'Prescription'].map((t) => (
                    <span key={t} className="chip chip-cyan text-[10px]">{t}</span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Processing */}
        {stage === 'processing' && (
          <motion.div
            key="processing"
            className="glass-card-ai rounded-xl p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="flex items-start gap-4 mb-5">
              <div className="w-12 h-12 rounded-xl bg-cyan/10 border border-cyan/20 flex items-center justify-center flex-shrink-0">
                <FileIcon file={selectedFile} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-white font-semibold mb-0.5 truncate">{selectedFile?.name}</div>
                <div className="text-muted text-xs">{(selectedFile?.size / 1024).toFixed(0)} KB · Uploading to AI engine</div>
              </div>
            </div>

            <div className="space-y-4">
              {[
                { label: 'Uploading file...', done: progress > 20 },
                { label: 'AI parsing medical content...', done: progress > 55 },
                { label: 'Extracting lab values & conditions...', done: progress > 80 },
                { label: 'Preparing digital twin update...', done: progress >= 100 },
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-3">
                  {step.done
                    ? <CheckCircle2 size={14} className="text-medical flex-shrink-0" />
                    : <div className="w-3.5 h-3.5 rounded-full border border-cyan/30 flex-shrink-0 flex items-center justify-center"><div className="w-1.5 h-1.5 rounded-full bg-cyan/50 processing-dot" /></div>
                  }
                  <span className={`text-sm ${step.done ? 'text-medical' : 'text-muted'}`}>{step.label}</span>
                  {!step.done && progress > i * 25 && <ProcessingDots />}
                </div>
              ))}
            </div>

            {/* Progress Bar */}
            <div className="mt-4">
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${Math.min(progress, 100)}%`, transition: 'width 0.3s ease' }}
                />
              </div>
              <div className="flex justify-between mt-1">
                <div className="flex items-center gap-1.5">
                  <Cpu size={10} className="text-cyan" />
                  <span className="text-muted text-[10px]">HoloCare AI Engine</span>
                </div>
                <span className="text-cyan text-[10px] font-mono">{Math.min(Math.round(progress), 100)}%</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Preview (AI result) */}
        {stage === 'preview' && aiResult && (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <div className="glass-card-ai rounded-xl overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-3 border-b border-cyan/15">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-medical" />
                  <span className="text-white font-semibold text-sm">AI Analysis Complete</span>
                  <span className="ai-badge">REVIEWED</span>
                </div>
                <button onClick={handleReset} className="text-muted hover:text-white transition-colors">
                  <X size={16} />
                </button>
              </div>

              <div className="p-5 space-y-4">
                {/* Report type */}
                <div className="flex items-center gap-3 p-3 rounded-lg bg-white/3 border border-white/6">
                  <FileText size={16} className="text-cyan flex-shrink-0" />
                  <div>
                    <div className="text-white text-sm font-medium">{aiResult.reportType}</div>
                    <div className="text-muted text-[11px]">{aiResult.fileName}</div>
                  </div>
                </div>

                {/* AI Summary */}
                <div>
                  <div className="text-muted text-xs font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Cpu size={10} /> AI Summary
                  </div>
                  <p className="text-white/80 text-sm leading-relaxed bg-white/3 rounded-lg p-3 border border-white/5">
                    {aiResult.ai_summary}
                  </p>
                </div>

                {/* Extracted data */}
                <div className="grid grid-cols-2 gap-3">
                  {/* Organs */}
                  <div>
                    <div className="text-muted text-[10px] font-semibold uppercase tracking-wider mb-2 flex items-center gap-1">
                      <Activity size={10} /> Organs Updated
                    </div>
                    <div className="space-y-1.5">
                      {aiResult.conditions.map((c, i) => (
                        <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-white/3 border border-white/5">
                          <div className={`w-2 h-2 rounded-full flex-shrink-0 ${c.severity === 'critical' ? 'bg-danger' :
                              c.severity === 'moderate' ? 'bg-amber' : 'bg-medical'
                            }`} />
                          <span className="text-white/80 text-xs capitalize">{c.organ.replace('_', ' ')}</span>
                          <span className="ai-badge-inline ml-auto">AI</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Labs */}
                  <div>
                    <div className="text-muted text-[10px] font-semibold uppercase tracking-wider mb-2 flex items-center gap-1">
                      <FlaskConical size={10} /> Lab Values
                    </div>
                    <div className="space-y-1.5">
                      {aiResult.lab_values.map((l, i) => (
                        <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-white/3 border border-white/5">
                          <span className="text-white/80 text-xs truncate flex-1">{l.name}</span>
                          <span className={`text-xs font-mono font-bold ${l.status === 'critical' ? 'text-danger' :
                              l.status === 'high' || l.status === 'low' ? 'text-amber' : 'text-medical'
                            }`}>{l.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={handleReset}
                    className="btn-ghost flex-1 text-sm py-2"
                  >
                    Discard
                  </button>
                  <button
                    onClick={handleConfirm}
                    className="btn-primary flex-1 text-sm py-2 flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 size={14} />
                    Apply to My Twin
                  </button>
                </div>

                <p className="text-muted text-[10px] text-center">
                  ⚠ AI-generated data is for clinical reference only. Verify with your healthcare provider.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Done */}
        {stage === 'done' && (
          <motion.div
            key="done"
            className="glass-card-medical rounded-xl p-8 text-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="w-16 h-16 rounded-2xl bg-medical/20 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={32} className="text-medical" />
            </div>
            <div className="text-white font-bold text-lg mb-2">Digital Twin Updated!</div>
            <div className="text-muted text-sm">Your health data has been AI-processed and your twin is now up to date.</div>
          </motion.div>
        )}

        {/* Error */}
        {stage === 'error' && (
          <motion.div
            key="error"
            className="glass-card-danger rounded-xl p-6 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <AlertCircle size={32} className="text-danger mx-auto mb-3" />
            <div className="text-white font-semibold mb-1">Upload Failed</div>
            <div className="text-muted text-sm mb-4">{errorMsg}</div>
            <button onClick={handleReset} className="btn-ghost text-sm">Try Again</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Accepted types hint */}
      {stage === 'idle' && (
        <div className="text-center text-muted text-xs">
          Supported: Lab reports (PDF), X-Rays, Scans, Ultrasound images, Prescriptions
        </div>
      )}
    </div>
  );
}
