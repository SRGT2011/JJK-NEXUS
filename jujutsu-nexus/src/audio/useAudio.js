import { useRef, useCallback, useEffect } from 'react';
import useStore from '../stores/useStore';

/**
 * Audio manager using Web Audio API to synthesize all sound effects.
 * No external audio files required — everything is synthesized.
 */

class NexusAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.initialized = false;
  }

  init(volume = 0.7) {
    if (this.initialized) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = volume;
      this.masterGain.connect(this.ctx.destination);
      this.initialized = true;
    } catch (e) {
      console.warn('Web Audio API not available:', e);
    }
  }

  resume() {
    if (this.ctx?.state === 'suspended') this.ctx.resume();
  }

  setVolume(v) {
    if (this.masterGain) this.masterGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.1);
  }

  // Core synthesis helpers
  _osc(type, freq, duration, gainVal = 0.5, options = {}) {
    if (!this.initialized) return;
    this.resume();
    const { ctx } = this;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (options.freqEnd) {
      osc.frequency.exponentialRampToValueAtTime(options.freqEnd, ctx.currentTime + duration);
    }

    filter.type = options.filterType || 'lowpass';
    filter.frequency.value = options.filterFreq || 8000;
    filter.Q.value = options.filterQ || 1;

    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  }

  _noise(duration, gainVal = 0.3, filterFreq = 2000) {
    if (!this.initialized) return;
    this.resume();
    const { ctx } = this;
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start();
  }

  // ---- TECHNIQUE SOUNDS ----

  playMalevolentShrine() {
    if (!this.initialized) return;
    // Deep demonic rumble + slash
    this._osc('sawtooth', 60, 1.5, 0.6, { freqEnd: 30, filterFreq: 400 });
    this._osc('square', 120, 0.3, 0.3, { freqEnd: 80 });
    this._noise(0.4, 0.5, 800);
    // High-pitched energy release
    setTimeout(() => this._osc('sine', 1200, 0.4, 0.2, { freqEnd: 200 }), 100);
    // Impact thud
    setTimeout(() => this._osc('sine', 80, 0.3, 0.8, { freqEnd: 20, filterFreq: 300 }), 200);
  }

  playUnlimitedVoid() {
    if (!this.initialized) return;
    // Ethereal rising tone + void ambience
    this._osc('sine', 200, 2.0, 0.3, { freqEnd: 2000, filterFreq: 4000 });
    this._osc('triangle', 400, 1.5, 0.15, { freqEnd: 1600 });
    this._noise(1.0, 0.1, 1000);
    // Multiple harmonics for "infinity" feel
    [300, 450, 600, 900].forEach((freq, i) => {
      setTimeout(() => this._osc('sine', freq, 1.2, 0.1, { freqEnd: freq * 2 }), i * 80);
    });
  }

  playChimeraShadowGarden() {
    if (!this.initialized) return;
    // Dark, shadow-like sounds
    this._osc('sawtooth', 80, 1.2, 0.4, { freqEnd: 40, filterFreq: 600 });
    this._noise(0.8, 0.3, 400);
    // Shikigami summoning tones
    [220, 293, 370].forEach((freq, i) => {
      setTimeout(() => this._osc('triangle', freq, 0.4, 0.15, { freqEnd: freq * 0.5 }), i * 120);
    });
  }

  playHollowPurple() {
    if (!this.initialized) return;
    // Convergence → explosion
    this._osc('sine', 440, 0.5, 0.3, { freqEnd: 880 }); // Red
    this._osc('sine', 660, 0.5, 0.5, { freqEnd: 330 }); // Blue converging
    setTimeout(() => {
      // BOOM
      this._noise(0.6, 0.8, 600);
      this._osc('sawtooth', 150, 0.8, 0.7, { freqEnd: 50, filterFreq: 500 });
      this._osc('sine', 2000, 0.3, 0.2, { freqEnd: 400 });
    }, 300);
  }

  playBlackFlash() {
    if (!this.initialized) return;
    // Sharp crack + distortion
    this._noise(0.15, 0.9, 1500);
    this._osc('square', 300, 0.1, 0.7, { freqEnd: 60, filterFreq: 2000 });
    setTimeout(() => this._osc('sine', 2400, 0.15, 0.3, { freqEnd: 800 }), 50);
  }

  playMaharagaAdaptation() {
    if (!this.initialized) return;
    // Sacred, bell-like tones + wheel spinning
    [523, 659, 784, 1047].forEach((freq, i) => {
      setTimeout(() => this._osc('sine', freq, 1.0, 0.2, { freqEnd: freq * 1.5 }), i * 100);
    });
    this._osc('triangle', 130, 2.0, 0.3, { freqEnd: 260 });
    this._noise(0.3, 0.15, 2000);
  }

  // ---- UI SOUNDS ----

  playUIClick() {
    this._osc('square', 800, 0.05, 0.15, { freqEnd: 400 });
  }

  playUIHover() {
    this._osc('sine', 600, 0.04, 0.05);
  }

  playGestureDetected() {
    this._osc('sine', 880, 0.1, 0.2, { freqEnd: 1200 });
    setTimeout(() => this._osc('sine', 1200, 0.08, 0.15, { freqEnd: 1600 }), 80);
  }

  playCooldownReady() {
    this._osc('triangle', 440, 0.15, 0.15);
    setTimeout(() => this._osc('triangle', 660, 0.12, 0.15), 80);
    setTimeout(() => this._osc('triangle', 880, 0.1, 0.2), 160);
  }

  playEnemyHurt() {
    this._noise(0.2, 0.4, 1000);
    this._osc('sawtooth', 200, 0.2, 0.3, { freqEnd: 50 });
  }

  playEnemyDeath() {
    this._noise(0.5, 0.6, 500);
    this._osc('sine', 440, 0.6, 0.4, { freqEnd: 55 });
    setTimeout(() => this._osc('sine', 220, 0.4, 0.5, { freqEnd: 40 }), 200);
  }

  playViewChange() {
    this._osc('sine', 300, 0.08, 0.08, { freqEnd: 500 });
  }

  playModeChange() {
    this._osc('triangle', 440, 0.06, 0.12, { freqEnd: 880 });
    setTimeout(() => this._osc('triangle', 880, 0.05, 0.1, { freqEnd: 1320 }), 60);
  }

  playEnergyLow() {
    this._osc('sawtooth', 160, 0.15, 0.2, { freqEnd: 80, filterFreq: 300 });
  }

  // Map technique to sound
  playTechnique(technique) {
    const map = {
      malevolentShrine: () => this.playMalevolentShrine(),
      unlimitedVoid: () => this.playUnlimitedVoid(),
      chimeraShadowGarden: () => this.playChimeraShadowGarden(),
      hollowPurple: () => this.playHollowPurple(),
      blackFlash: () => this.playBlackFlash(),
      maharagaAdaptation: () => this.playMaharagaAdaptation(),
    };
    map[technique]?.();
  }
}

// Singleton
export const nexusAudio = new NexusAudio();

export function useAudio() {
  const { settings, techniqueActive, activeTechnique, activeMode, currentView } = useStore();
  const prevTechniqueRef = useRef(null);
  const prevViewRef = useRef(null);
  const prevModeRef = useRef(null);
  const initRef = useRef(false);

  // Initialize on first user interaction
  const initAudio = useCallback(() => {
    if (!initRef.current) {
      nexusAudio.init(settings.volume);
      initRef.current = true;
    }
  }, [settings.volume]);

  useEffect(() => {
    window.addEventListener('click', initAudio, { once: true });
    window.addEventListener('keydown', initAudio, { once: true });
    return () => {
      window.removeEventListener('click', initAudio);
      window.removeEventListener('keydown', initAudio);
    };
  }, [initAudio]);

  // Volume changes
  useEffect(() => {
    nexusAudio.setVolume(settings.volume);
  }, [settings.volume]);

  // Technique sounds
  useEffect(() => {
    if (techniqueActive && activeTechnique && activeTechnique !== prevTechniqueRef.current) {
      prevTechniqueRef.current = activeTechnique;
      nexusAudio.playTechnique(activeTechnique);
    }
    if (!techniqueActive) prevTechniqueRef.current = null;
  }, [techniqueActive, activeTechnique]);

  // View change
  useEffect(() => {
    if (currentView !== prevViewRef.current) {
      prevViewRef.current = currentView;
      nexusAudio.playViewChange();
    }
  }, [currentView]);

  // Mode change
  useEffect(() => {
    if (activeMode !== prevModeRef.current) {
      prevModeRef.current = activeMode;
      nexusAudio.playModeChange();
    }
  }, [activeMode]);

  return { nexusAudio, initAudio };
}
