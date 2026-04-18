import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export default function LoadingScreen({ message = 'Initializing HoloCare AI...' }) {
  const [progress, setProgress] = useState(0);
  const steps = [
    'Connecting neural interface...',
    'Loading patient database...',
    'Calibrating 3D twin engine...',
    'Syncing real-time vitals...',
    'Ready.',
  ];
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) { clearInterval(interval); return 100; }
        return p + 2;
      });
    }, 30);
    const stepInterval = setInterval(() => {
      setStepIdx((i) => Math.min(i + 1, steps.length - 1));
    }, 400);
    return () => { clearInterval(interval); clearInterval(stepInterval); };
  }, []);

  return (
    <div className="fixed inset-0 grid-bg flex flex-col items-center justify-center z-50">
      {/* DNA Helix spinner */}
      <div className="relative w-20 h-20 mb-8">
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-transparent"
          style={{ borderTopColor: '#00d4ff', borderRightColor: '#00ff88' }}
          animate={{ rotate: 360 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute inset-3 rounded-full border-2 border-transparent"
          style={{ borderTopColor: '#00ff88', borderLeftColor: '#00d4ff' }}
          animate={{ rotate: -360 }}
          transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl">⚕</span>
        </div>
      </div>

      <motion.h1
        className="gradient-text text-3xl font-bold tracking-wider mb-2"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      >
        HOLOCARE AI
      </motion.h1>
      <p className="text-muted text-xs tracking-[4px] uppercase mb-8">
        Intelligent Patient Digital Twin System
      </p>

      {/* Progress bar */}
      <div className="w-64 progress-bar mb-3">
        <motion.div
          className="progress-fill"
          style={{ width: `${progress}%` }}
        />
      </div>

      <motion.p
        key={stepIdx}
        className="text-cyan text-xs font-mono"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {steps[stepIdx]}
      </motion.p>
    </div>
  );
}
