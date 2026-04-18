// ============================================================
// Voice Engine — Web Speech API wrapper with narration queue
// ============================================================

class VoiceEngine {
  constructor() {
    this.synth = window.speechSynthesis;
    this.voice = null;
    this.currentUtterance = null;
    this.isPaused = false;
    this.isMuted = false;
    this.onStartCallback = null;
    this.onEndCallback = null;
    this.onWordCallback = null;
    this._initVoice();
  }

  _initVoice() {
    const loadVoices = () => {
      const voices = this.synth.getVoices();
      // Prefer female en-US voices
      this.voice =
        voices.find((v) => v.name.includes('Samantha')) ||
        voices.find((v) => v.lang === 'en-US' && v.name.toLowerCase().includes('female')) ||
        voices.find((v) => v.lang === 'en-US' && (v.name.includes('Zira') || v.name.includes('Jenny') || v.name.includes('Susan'))) ||
        voices.find((v) => v.lang === 'en-US') ||
        voices[0];
    };
    if (this.synth.getVoices().length > 0) {
      loadVoices();
    } else {
      this.synth.addEventListener('voiceschanged', loadVoices);
    }
  }

  speak(text, options = {}) {
    if (this.isMuted) return;
    this.stop();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = this.voice;
    utterance.rate = options.rate ?? 0.88;
    utterance.pitch = options.pitch ?? 1.05;
    utterance.volume = options.volume ?? 1.0;
    utterance.lang = 'en-US';

    utterance.onstart = () => {
      this.isPaused = false;
      if (this.onStartCallback) this.onStartCallback(text);
    };

    utterance.onend = () => {
      this.currentUtterance = null;
      this.isPaused = false;
      if (this.onEndCallback) this.onEndCallback();
    };

    utterance.onerror = (e) => {
      if (e.error !== 'interrupted') console.warn('Voice error:', e.error);
    };

    utterance.onboundary = (event) => {
      if (event.name === 'word' && this.onWordCallback) {
        const word = text.substring(event.charIndex, event.charIndex + event.charLength);
        this.onWordCallback(word, event.charIndex);
      }
    };

    this.currentUtterance = utterance;
    this.synth.speak(utterance);
  }

  pause() {
    if (this.synth.speaking && !this.isPaused) {
      this.synth.pause();
      this.isPaused = true;
    }
  }

  resume() {
    if (this.isPaused) {
      this.synth.resume();
      this.isPaused = false;
    }
  }

  stop() {
    this.synth.cancel();
    this.currentUtterance = null;
    this.isPaused = false;
  }

  toggle() {
    if (this.isPaused) {
      this.resume();
    } else if (this.synth.speaking) {
      this.pause();
    }
  }

  mute() {
    this.isMuted = true;
    this.stop();
  }

  unmute() {
    this.isMuted = false;
  }

  toggleMute() {
    if (this.isMuted) this.unmute();
    else this.mute();
    return this.isMuted;
  }

  get isSpeaking() {
    return this.synth.speaking && !this.isPaused;
  }

  get isActive() {
    return this.synth.speaking || this.isPaused;
  }

  onStart(cb) { this.onStartCallback = cb; }
  onEnd(cb) { this.onEndCallback = cb; }
  onWord(cb) { this.onWordCallback = cb; }
}

// Singleton
let engineInstance = null;
export const getVoiceEngine = () => {
  if (!engineInstance) engineInstance = new VoiceEngine();
  return engineInstance;
};

export default getVoiceEngine;
