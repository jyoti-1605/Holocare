import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { X, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

const SCAN_COLORS = { XRAY: '#1a2744', MRI: '#1a1a30', CT: '#1a2030', ULTRASOUND: '#0f2020' };
const SCAN_BADGE = { XRAY: 'chip-cyan', MRI: 'chip-amber', CT: 'chip-amber', ULTRASOUND: 'chip-green' };

// SVG anatomical scan placeholder visuals
function ScanVisual({ type, color }) {
  return (
    <div className="w-full h-full flex items-center justify-center relative" style={{ background: color || '#1a2744' }}>
      <svg viewBox="0 0 200 260" className="w-full h-full opacity-70">
        {type === 'XRAY' && (
          <>
            <ellipse cx="100" cy="50" rx="35" ry="42" fill="none" stroke="#ffffff" strokeWidth="1" opacity="0.6"/>
            <line x1="80" y1="92" x2="80" y2="200" stroke="#ffffff" strokeWidth="2" opacity="0.5"/>
            <line x1="120" y1="92" x2="120" y2="200" stroke="#ffffff" strokeWidth="2" opacity="0.5"/>
            <path d="M80,92 Q60,130 55,200" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity="0.4"/>
            <path d="M120,92 Q140,130 145,200" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity="0.4"/>
            <ellipse cx="100" cy="130" rx="28" ry="45" fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="0.4"/>
            <ellipse cx="82" cy="125" rx="18" ry="38" fill="none" stroke="#00d4ff" strokeWidth="0.8" opacity="0.5"/>
            <ellipse cx="118" cy="125" rx="18" ry="38" fill="none" stroke="#00d4ff" strokeWidth="0.8" opacity="0.5"/>
            <text x="10" y="250" fill="#00d4ff" fontSize="8" fontFamily="monospace">CHEST AP · DIGITAL</text>
          </>
        )}
        {type === 'ULTRASOUND' && (
          <>
            {[0,10,20,30,40].map(i => (
              <path key={i} d={`M50,${80+i*4} Q100,${60+i*4} 150,${80+i*4}`} fill="none" stroke="#00ff88" strokeWidth="0.6" opacity={0.3 + i * 0.08}/>
            ))}
            <ellipse cx="100" cy="130" rx="40" ry="28" fill="rgba(0,255,136,0.08)" stroke="#00ff88" strokeWidth="1" opacity="0.6"/>
            <text x="10" y="250" fill="#00ff88" fontSize="8" fontFamily="monospace">ULTRASOUND · ABDOMEN</text>
          </>
        )}
        {(type === 'MRI' || type === 'CT') && (
          <>
            <circle cx="100" cy="100" r="70" fill="none" stroke="#ffb347" strokeWidth="1" opacity="0.5"/>
            <circle cx="100" cy="100" r="50" fill="none" stroke="#ffb347" strokeWidth="0.8" opacity="0.4"/>
            <ellipse cx="100" cy="100" rx="30" ry="40" fill="rgba(255,179,71,0.08)" stroke="#ffb347" strokeWidth="0.8" opacity="0.5"/>
            <text x="10" y="250" fill="#ffb347" fontSize="8" fontFamily="monospace">{type} · AXIAL</text>
          </>
        )}
        <text x="150" y="250" fill="#8892a4" fontSize="7" fontFamily="monospace">HOLOCARE AI</text>
      </svg>
    </div>
  );
}

function ScanFullView({ scan, onClose }) {
  const [notes, setNotes] = useState(scan.doctor_notes || '');
  const [zoom, setZoom] = useState(1);

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card w-full max-w-5xl h-[88vh] flex overflow-hidden"
      >
        {/* Scan view */}
        <div className="flex-1 bg-black/60 relative flex flex-col">
          <div className="p-3 border-b border-white/5 flex items-center gap-3">
            <span className={`chip text-xs ${SCAN_BADGE[scan.type] || 'chip-cyan'}`}>{scan.type}</span>
            <span className="text-white text-sm font-semibold">{scan.organ}</span>
            <span className="text-muted text-xs ml-auto">{format(new Date(scan.date), 'dd MMM yyyy')}</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setZoom(z => Math.max(0.5, z - 0.25))} className="p-1 hover:bg-white/5 rounded text-muted"><ZoomOut size={13}/></button>
              <span className="text-muted text-xs font-mono">{Math.round(zoom*100)}%</span>
              <button onClick={() => setZoom(z => Math.min(3, z + 0.25))} className="p-1 hover:bg-white/5 rounded text-muted"><ZoomIn size={13}/></button>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-white/5 rounded-lg"><X size={16} className="text-muted" /></button>
          </div>
          <div className="flex-1 overflow-hidden flex items-center justify-center p-4">
            <div style={{ transform: `scale(${zoom})`, transition: 'transform 0.2s', width: '360px', height: '440px', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(0,212,255,0.15)' }}>
              <ScanVisual type={scan.type} color={SCAN_COLORS[scan.type]} />
            </div>
          </div>
          <div className="p-3 border-t border-white/5 text-center text-muted text-xs">HoloCare AI — Scan Viewer v2.0</div>
        </div>

        {/* AI description + notes */}
        <div className="w-72 flex flex-col border-l border-white/5">
          <div className="p-4 border-b border-white/5">
            <div className="text-xs text-muted uppercase tracking-wider font-semibold mb-2">AI Analysis</div>
            <p className="text-white/85 text-xs leading-relaxed">{scan.ai_description}</p>
          </div>
          <div className="p-4 flex-1 flex flex-col">
            <div className="text-xs text-muted uppercase tracking-wider font-semibold mb-2">Doctor Notes</div>
            <textarea
              className="holoinput resize-none flex-1 text-xs"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add clinical observations..."
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function ScansTab({ patient }) {
  const [selectedScan, setSelectedScan] = useState(null);

  return (
    <div>
      {patient.scans?.length > 0 ? (
        <div className="grid grid-cols-2 gap-3">
          {patient.scans.map((scan, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card overflow-hidden cursor-pointer hover-lift group"
              onClick={() => setSelectedScan(scan)}
            >
              <div className="h-40 relative overflow-hidden">
                <ScanVisual type={scan.type} color={SCAN_COLORS[scan.type]} />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="flex items-center gap-2 text-white text-sm">
                    <Maximize2 size={16} /> Full View
                  </div>
                </div>
              </div>
              <div className="p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`chip text-[10px] ${SCAN_BADGE[scan.type] || 'chip-cyan'}`}>{scan.type}</span>
                  <span className="text-white text-xs font-semibold">{scan.organ}</span>
                </div>
                <p className="text-muted text-[11px] leading-relaxed truncate">{scan.ai_description?.slice(0, 90)}...</p>
                <div className="text-muted text-[10px] mt-1">{format(new Date(scan.date), 'dd MMM yyyy')}</div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-40 text-center">
          <div className="text-4xl mb-3 opacity-30">🫁</div>
          <p className="text-muted">No scans uploaded yet</p>
          <p className="text-muted text-xs mt-1">Scans will appear here when added</p>
        </div>
      )}

      <AnimatePresence>
        {selectedScan && <ScanFullView scan={selectedScan} onClose={() => setSelectedScan(null)} />}
      </AnimatePresence>
    </div>
  );
}
