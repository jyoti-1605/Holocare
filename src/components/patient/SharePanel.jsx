import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Share2, Download, QrCode, Link2, FileJson, Copy, CheckCircle2,
  Clock, Shield, AlertCircle, Cpu, ExternalLink,
} from 'lucide-react';
import { generateShareToken, generateQRCode, exportPatientJSON } from '../../lib/aiEngine';
import useAuthStore from '../../store/useAuthStore';

// ── QR SVG renderer ──────────────────────────────────────────
function QRCodeSVG({ url, size = 180 }) {
  const { cells, size: gridSize } = generateQRCode(url);
  const cellPx = size / gridSize;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{ imageRendering: 'pixelated' }}
    >
      <rect width={size} height={size} fill="#0f1629" rx="8" />
      {cells.map(({ r, c, dark }) =>
        dark ? (
          <rect
            key={`${r}-${c}`}
            x={c * cellPx + 0.5}
            y={r * cellPx + 0.5}
            width={cellPx - 0.5}
            height={cellPx - 0.5}
            fill="#00d4ff"
          />
        ) : null
      )}
    </svg>
  );
}

export default function SharePanel({ patient }) {
  const { patientId, consentGrants, revokeAccess, isAccessGranted } = useAuthStore();
  const [activeShare, setActiveShare] = useState(null);
  const [copied, setCopied] = useState(false);
  const [shareToken, setShareToken] = useState(null);
  const [tokenExpiry, setTokenExpiry] = useState(null);

  const hasActiveHospitalAccess = patientId ? isAccessGranted(patientId) : false;
  const hospitalGrant = patientId ? consentGrants[patientId] : null;

  const generateLink = () => {
    const token = generateShareToken(patientId);
    const expiry = new Date(Date.now() + 30 * 60 * 1000);
    setShareToken(token);
    setTokenExpiry(expiry);
    setActiveShare('link');
  };

  const shareUrl = shareToken
    ? `${window.location.origin}/shared/${shareToken}`
    : null;

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // fallback
    }
  };

  const handlePrintPDF = () => {
    window.print();
  };

  const handleRevoke = () => {
    if (patientId) revokeAccess(patientId);
  };

  return (
    <div className="space-y-6 pb-6">
      <div>
        <h2 className="text-white font-bold text-lg mb-1">Share Health Records</h2>
        <p className="text-muted text-sm">
          Share your digital twin with healthcare providers. You control access.
        </p>
      </div>

      {/* Security notice */}
      <div className="flex items-start gap-3 p-3 rounded-xl bg-medical/5 border border-medical/20">
        <Shield size={16} className="text-medical flex-shrink-0 mt-0.5" />
        <div>
          <div className="text-medical text-xs font-bold mb-0.5">PRIVACY PROTECTED</div>
          <div className="text-muted text-xs leading-relaxed">
            All shared links expire in 30 minutes. Hospitals can only view — not edit — your data. You can revoke access at any time.
          </div>
        </div>
      </div>

      {/* NEW: Active Access Management */}
      <AnimatePresence>
        {hasActiveHospitalAccess && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-card-ai rounded-xl p-4 border-medical/30"
            style={{ background: 'rgba(0,255,136,0.03)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-medical/10 border border-medical/30 flex items-center justify-center">
                  <Hospital size={16} className="text-medical" />
                </div>
                <div>
                  <div className="text-white text-sm font-semibold">Active Medical Access</div>
                  <div className="text-muted text-[10px] uppercase tracking-wider">Clinical Provider Viewing Session</div>
                </div>
              </div>
              <button
                onClick={handleRevoke}
                className="px-3 py-1.5 rounded-lg bg-danger/10 border border-danger/30 text-danger text-xs font-bold hover:bg-danger/20 transition-all"
              >
                Revoke Now
              </button>
            </div>
            
            <div className="flex items-center justify-between text-[11px] px-2 py-2 rounded-lg bg-black/20">
              <div className="flex items-center gap-2 text-muted">
                <Clock size={11} />
                <span>Session started {new Date(hospitalGrant.grantedAt).toLocaleTimeString()}</span>
              </div>
              <div className="text-medical font-mono font-bold animate-pulse">
                SESSION ACTIVE
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share methods */}
      <div className="grid grid-cols-2 gap-3">
        {/* QR Code */}
        <motion.button
          className="share-action-btn rounded-xl p-4 flex-col items-start"
          onClick={() => setActiveShare(activeShare === 'qr' ? null : 'qr')}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="w-10 h-10 rounded-xl bg-cyan/10 border border-cyan/20 flex items-center justify-center mb-3">
            <QrCode size={18} className="text-cyan" />
          </div>
          <div className="font-semibold text-sm mb-0.5">QR Code</div>
          <div className="text-muted text-xs">Scan to load twin</div>
        </motion.button>

        {/* Secure Link */}
        <motion.button
          className="share-action-btn rounded-xl p-4 flex-col items-start"
          onClick={generateLink}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="w-10 h-10 rounded-xl bg-medical/10 border border-medical/20 flex items-center justify-center mb-3">
            <Link2 size={18} className="text-medical" />
          </div>
          <div className="font-semibold text-sm mb-0.5">Secure Link</div>
          <div className="text-muted text-xs">30-min expiry</div>
        </motion.button>

        {/* Smart PDF */}
        <motion.button
          className="share-action-btn rounded-xl p-4 flex-col items-start"
          onClick={handlePrintPDF}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="w-10 h-10 rounded-xl bg-amber/10 border border-amber/20 flex items-center justify-center mb-3">
            <Download size={18} className="text-amber" />
          </div>
          <div className="font-semibold text-sm mb-0.5">Download PDF</div>
          <div className="text-muted text-xs">Smart health summary</div>
        </motion.button>

        {/* JSON Export */}
        <motion.button
          className="share-action-btn rounded-xl p-4 flex-col items-start"
          onClick={() => patient && exportPatientJSON(patient)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="w-10 h-10 rounded-xl bg-danger/10 border border-danger/20 flex items-center justify-center mb-3">
            <FileJson size={18} className="text-danger" />
          </div>
          <div className="font-semibold text-sm mb-0.5">Export JSON</div>
          <div className="text-muted text-xs">Full data export</div>
        </motion.button>
      </div>

      {/* QR Code Panel */}
      <AnimatePresence>
        {activeShare === 'qr' && (
          <motion.div
            className="glass-card-ai rounded-xl p-5"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="text-center space-y-4">
              <div className="text-white font-semibold text-sm">Scan to Access Your Digital Twin</div>

              <div className="flex justify-center">
                <div className="p-3 rounded-2xl border border-cyan/30 bg-surface pulse-cyan inline-block">
                  <QRCodeSVG
                    url={`${window.location.origin}/patient-login?id=${patientId}`}
                    size={160}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-muted text-xs">Patient ID: <span className="text-cyan font-mono font-bold">{patientId}</span></div>
                <div className="flex items-center justify-center gap-1.5 text-muted text-xs">
                  <Clock size={10} />
                  <span>Recipient must verify OTP for full access</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 justify-center">
                <Cpu size={10} className="text-cyan" />
                <span className="text-muted text-[10px]">Includes AI-generated insights · Clinical reference only</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Secure Link Panel */}
        {activeShare === 'link' && shareUrl && (
          <motion.div
            className="glass-card-ai rounded-xl p-5 space-y-4"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="flex items-center justify-between">
              <div className="text-white font-semibold text-sm flex items-center gap-2">
                <Link2 size={14} className="text-medical" />
                Secure Share Link Generated
              </div>
              <div className="flex items-center gap-1.5 text-xs text-amber">
                <Clock size={11} />
                Expires at {tokenExpiry?.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>

            <div className="secure-link-display flex items-center gap-2">
              <ExternalLink size={10} className="flex-shrink-0" />
              <span className="flex-1 truncate">{shareUrl}</span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => copyToClipboard(shareUrl)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${
                  copied
                    ? 'bg-medical/20 border border-medical/40 text-medical'
                    : 'bg-cyan/10 border border-cyan/30 text-cyan hover:bg-cyan/15'
                }`}
              >
                {copied ? <CheckCircle2 size={14} /> : <Copy size={14} />}
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
            </div>

            <div className="flex items-start gap-2 text-xs text-muted">
              <AlertCircle size={11} className="flex-shrink-0 mt-0.5" />
              <span>Recipient will need to verify OTP to access full twin data. Link auto-expires in 30 minutes.</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <div className="text-center text-muted text-[10px] pt-2">
        Data shared via HoloCare AI is marked "For Clinical Reference Only"
      </div>
    </div>
  );
}
