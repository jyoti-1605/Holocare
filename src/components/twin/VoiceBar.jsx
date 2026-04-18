import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Play, Pause, RotateCcw } from 'lucide-react';
import { getVoiceEngine } from '../../lib/voiceEngine';
import usePatientStore from '../../store/patientStore';

function Waveform({ isPlaying }) {
  return (
    <div className="flex items-center gap-0.5 h-6">
      {Array.from({ length: 12 }).map((_, i) => (
        <motion.div
          key={i}
          className="w-0.5 rounded-full"
          style={{ background: '#00d4ff' }}
          animate={isPlaying ? {
            scaleY: [0.2, Math.random() * 0.8 + 0.3, 0.2],
            opacity: [0.5, 1, 0.5],
          } : { scaleY: 0.15, opacity: 0.3 }}
          transition={{
            duration: 0.6 + Math.random() * 0.4,
            repeat: Infinity,
            delay: i * 0.05,
            ease: 'easeInOut',
          }}
          style={{ height: '24px', background: isPlaying ? '#00d4ff' : '#8892a4' }}
        />
      ))}
    </div>
  );
}

export default function VoiceBar() {
  const { isVoicePlaying, isMuted, currentNarration, setVoicePlaying, setMuted } = usePatientStore();
  const [scrollOffset, setScrollOffset] = useState(0);
  const textRef = useRef();

  // Scroll narration text
  useEffect(() => {
    if (!isVoicePlaying || !currentNarration) return;
    const totalWidth = currentNarration.length * 7.5;
    let offset = 0;
    const timer = setInterval(() => {
      offset += 1;
      if (offset > totalWidth) offset = 0;
      setScrollOffset(offset);
    }, 40);
    return () => clearInterval(timer);
  }, [isVoicePlaying, currentNarration]);

  const handlePlayPause = () => {
    const engine = getVoiceEngine();
    if (isVoicePlaying) {
      engine.pause();
      setVoicePlaying(false);
    } else {
      engine.resume();
      setVoicePlaying(true);
    }
  };

  const handleMute = () => {
    const engine = getVoiceEngine();
    const muted = engine.toggleMute();
    setMuted(muted);
    if (muted) setVoicePlaying(false);
  };

  const handleReplay = () => {
    const engine = getVoiceEngine();
    if (currentNarration) engine.speak(currentNarration);
    setVoicePlaying(true);
  };

  if (!currentNarration) return null;

  return (
    <motion.div
      className="voice-bar"
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 80, opacity: 0 }}
    >
      {/* Waveform */}
      <Waveform isPlaying={isVoicePlaying && !isMuted} />

      {/* Narration text scrolling */}
      <div className="flex-1 overflow-hidden h-5 relative">
        <div
          className={`text-xs whitespace-nowrap font-mono ${isVoicePlaying ? 'text-cyan' : 'text-muted'}`}
          style={{
            transform: `translateX(-${scrollOffset}px)`,
            transition: 'none',
          }}
        >
          {currentNarration} &nbsp;&nbsp;&nbsp; {currentNarration}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={handleReplay}
          className="p-1.5 rounded-lg hover:bg-white/8 transition-colors text-muted hover:text-white"
          title="Replay"
        >
          <RotateCcw size={13} />
        </button>
        <button
          onClick={handlePlayPause}
          className="w-8 h-8 rounded-full bg-cyan/15 border border-cyan/30 flex items-center justify-center hover:bg-cyan/25 transition-all"
        >
          {isVoicePlaying ? <Pause size={13} className="text-cyan" /> : <Play size={13} className="text-cyan ml-0.5" />}
        </button>
        <button
          onClick={handleMute}
          className="p-1.5 rounded-lg hover:bg-white/8 transition-colors"
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <VolumeX size={13} className="text-danger" /> : <Volume2 size={13} className="text-muted hover:text-white" />}
        </button>
      </div>

      {/* AI label */}
      <div className="flex-shrink-0 text-[10px] text-muted border border-white/10 rounded px-1.5 py-0.5">
        AI Voice
      </div>
    </motion.div>
  );
}
