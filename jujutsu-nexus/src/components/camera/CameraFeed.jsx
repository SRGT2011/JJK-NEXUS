import { useRef, useEffect, useState, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../stores/useStore';
import { useHandTracking } from '../../hooks/useHandTracking';
import { useCaptureCanvas } from '../../hooks/useCaptureCanvas';
import CursedEnergyCanvas from '../../effects/CursedEnergyCanvas';
import StickmanEnemy from '../../combat/StickmanEnemy';
import EnergyStreamParticles from '../particles/EnergyStreamParticles';
import MotionTrailCanvas from '../particles/MotionTrailCanvas';
import ParticleSystem from '../particles/ParticleSystem';
import TechniqueActivationOverlay from '../techniques/TechniqueActivationOverlay';
import ComboDisplay from '../combat/ComboDisplay';
import ThreeBackground from '../../three/ThreeBackground';
import PostProcessing from '../../three/PostProcessing';

// ─── SUB-COMPONENTS ──────────────────────────────────────────────────────────

function TechniqueFlash({ active, technique }) {
  const techColors = {
    malevolentShrine:     'rgba(255,0,64,0.35)',
    unlimitedVoid:        'rgba(0,212,255,0.3)',
    chimeraShadowGarden:  'rgba(136,0,255,0.3)',
    hollowPurple:         'rgba(204,68,255,0.35)',
    blackFlash:           'rgba(255,255,255,0.55)',
    maharagaAdaptation:   'rgba(255,170,0,0.3)',
  };
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ background: techColors[technique] || 'rgba(0,212,255,0.25)', zIndex: 35 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0.3, 0.7, 0] }}
          transition={{ duration: 0.55 }}
        />
      )}
    </AnimatePresence>
  );
}

function ScreenShakeWrapper({ active, children }) {
  return (
    <motion.div
      className="absolute inset-0"
      animate={active ? {
        x: [-6, 5, -4, 6, -3, 4, -2, 3, 0],
        y: [4, -3, 5, -4, 3, -5, 2, -1, 0],
      } : { x: 0, y: 0 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

function ModeAmbientGlow({ mode }) {
  const gradients = {
    sukuna:   'radial-gradient(ellipse at 50% 110%, rgba(255,0,64,0.1) 0%, transparent 55%)',
    gojo:     'radial-gradient(ellipse at 50% 110%, rgba(0,212,255,0.08) 0%, transparent 55%)',
    megumi:   'radial-gradient(ellipse at 50% 110%, rgba(136,0,255,0.09) 0%, transparent 55%)',
    mahoraga: 'radial-gradient(ellipse at 50% 110%, rgba(255,170,0,0.09) 0%, transparent 55%)',
  };
  return (
    <motion.div
      className="absolute inset-0 pointer-events-none"
      style={{ background: gradients[mode] || gradients.gojo, zIndex: 6, transition: 'background 0.8s' }}
    />
  );
}

function Reticle({ mode }) {
  const colors = {
    sukuna: '#ff0040', gojo: '#00d4ff', megumi: '#8800ff', mahoraga: '#ffaa00',
  };
  const color = colors[mode] || '#00d4ff';
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ zIndex: 8 }}>
      <motion.svg
        width="100" height="100" viewBox="0 0 100 100"
        style={{ opacity: 0.12 }}
        animate={{ rotate: [0, 90] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
      >
        <circle cx="50" cy="50" r="44" fill="none" stroke={color} strokeWidth="0.5" strokeDasharray="3 9" />
        <circle cx="50" cy="50" r="30" fill="none" stroke={color} strokeWidth="0.3" strokeDasharray="1 6" />
        <line x1="6"  y1="50" x2="36" y2="50" stroke={color} strokeWidth="0.5" />
        <line x1="64" y1="50" x2="94" y2="50" stroke={color} strokeWidth="0.5" />
        <line x1="50" y1="6"  x2="50" y2="36" stroke={color} strokeWidth="0.5" />
        <line x1="50" y1="64" x2="50" y2="94" stroke={color} strokeWidth="0.5" />
        <circle cx="50" cy="50" r="2" fill="none" stroke={color} strokeWidth="0.8" />
      </motion.svg>
    </div>
  );
}

function NoCameraPlaceholder({ onStart }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 z-20">
      <div className="flex flex-col items-center gap-3">
        <motion.div
          className="font-display text-7xl"
          style={{ color: '#00d4ff', textShadow: '0 0 40px #00d4ff' }}
          animate={{ opacity: [0.4, 1, 0.4], scale: [0.95, 1.05, 0.95] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        >
          ◈
        </motion.div>
        <span className="font-display text-xl tracking-widest" style={{ color: '#00d4ff', textShadow: '0 0 10px #00d4ff' }}>
          CAMERA OFFLINE
        </span>
        <span className="font-mono text-sm text-center max-w-xs" style={{ color: 'rgba(224,240,255,0.4)', lineHeight: 1.6 }}>
          GRANT CAMERA ACCESS TO ENABLE<br />REAL-TIME HAND TRACKING
        </span>
        <span className="font-mono" style={{ fontSize: 10, color: 'rgba(224,240,255,0.2)', letterSpacing: '0.2em' }}>
          RUNNING IN DEMO SIMULATION MODE
        </span>
      </div>
      <motion.button
        className="hud-panel px-8 py-3 font-display text-sm tracking-widest cursor-pointer"
        style={{ borderColor: '#00d4ff', color: '#00d4ff' }}
        whileHover={{ scale: 1.04, boxShadow: '0 0 25px rgba(0,212,255,0.5)' }}
        whileTap={{ scale: 0.97 }}
        onClick={onStart}
      >
        INITIALIZE TRACKING SYSTEM
      </motion.button>
    </div>
  );
}

function PlayerHPBar() {
  const { playerHp, playerMaxHp, activeMode } = useStore();
  const colors = { sukuna: '#ff0040', gojo: '#00d4ff', megumi: '#8800ff', mahoraga: '#ffaa00' };
  const pct = playerHp / playerMaxHp;
  const hpColor = pct > 0.5 ? '#00ff88' : pct > 0.25 ? '#ffaa00' : '#ff0040';

  return (
    <div
      className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 pointer-events-none"
      style={{ zIndex: 55, minWidth: 220 }}
    >
      <div className="flex items-center justify-between w-full px-1">
        <span className="font-display" style={{ fontSize: 9, color: 'rgba(224,240,255,0.4)', letterSpacing: '0.2em' }}>
          PLAYER HP
        </span>
        <span className="font-mono text-xs" style={{ color: hpColor }}>
          {Math.ceil(playerHp)} / {playerMaxHp}
        </span>
      </div>
      <div
        className="w-full h-2 rounded-full overflow-hidden"
        style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}
      >
        <motion.div
          className="h-full rounded-full relative overflow-hidden"
          style={{ background: hpColor, boxShadow: `0 0 6px ${hpColor}` }}
          animate={{ width: `${pct * 100}%` }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)' }}
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
          />
        </motion.div>
      </div>
    </div>
  );
}

function GestureLockIndicator({ gesture, confidence, mode }) {
  const colors = { sukuna: '#ff0040', gojo: '#00d4ff', megumi: '#8800ff', mahoraga: '#ffaa00' };
  const color = colors[mode] || '#00d4ff';
  const circumference = 2 * Math.PI * 20;
  if (!gesture || confidence < 0.5) return null;
  return (
    <AnimatePresence>
      <motion.div
        className="absolute top-1/2 left-1/2 pointer-events-none"
        style={{ zIndex: 20, transform: 'translate(-50%, -50%)' }}
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.7 }}
      >
        <svg width="60" height="60" viewBox="0 0 60 60">
          <circle cx="30" cy="30" r="20" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
          <motion.circle
            cx="30" cy="30" r="20"
            fill="none" stroke={color} strokeWidth="3" strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - confidence * circumference}
            transform="rotate(-90 30 30)"
            style={{ filter: `drop-shadow(0 0 4px ${color})` }}
            animate={{ strokeDashoffset: circumference - confidence * circumference }}
            transition={{ duration: 0.1 }}
          />
          <motion.circle
            cx="30" cy="30" r="3" fill={color}
            animate={{ opacity: [0.5, 1, 0.5], r: [2, 4, 2] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          />
        </svg>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── POST-PROCESSING SETTINGS TOGGLE ─────────────────────────────────────────

function PPToggle({ enabled, onToggle }) {
  return (
    <motion.button
      onClick={onToggle}
      className="absolute top-4 right-4 font-mono cursor-pointer hud-panel px-2 py-1"
      style={{
        zIndex: 60,
        fontSize: 9,
        letterSpacing: '0.1em',
        color: enabled ? '#00d4ff' : 'rgba(224,240,255,0.3)',
        borderColor: enabled ? '#00d4ff40' : 'rgba(255,255,255,0.08)',
      }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      title="Toggle post-processing (P)"
    >
      FX {enabled ? 'ON' : 'OFF'}
    </motion.button>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function CameraFeed() {
  const videoRef     = useRef(null);
  const canvasRef    = useRef(null);
  // Composite capture canvas for post-processing to sample
  const compositeRef = useRef(null);
  const [initialized, setInitialized] = useState(false);
  const [ppEnabled, setPPEnabled] = useState(true);

  const { start } = useHandTracking(videoRef, canvasRef);
  const { captureRef, registerCanvas, unregisterCanvas } = useCaptureCanvas(1280, 720);

  const {
    cameraActive, activeMode, techniqueActive, activeTechnique,
    screenShake, currentGesture, gestureConfidence, activateTechnique,
    cursedEnergy, cooldowns,
  } = useStore();

  // Pass the capture canvas ref through to PostProcessing
  compositeRef.current = captureRef.current;

  // Start tracking on mount
  useEffect(() => {
    start().then(() => setInitialized(true));
  }, []);

  // Keyboard shortcut: P to toggle post-processing
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'p' || e.key === 'P') setPPEnabled((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Auto-activate technique when gesture is detected, sustained, and ready
  useEffect(() => {
    if (
      currentGesture &&
      gestureConfidence > 0.75 &&
      !techniqueActive &&
      cursedEnergy >= 20 &&
      cooldowns[currentGesture] === 0
    ) {
      activateTechnique(currentGesture);
    }
  }, [currentGesture, gestureConfidence, techniqueActive, cursedEnergy, cooldowns, activateTechnique]);

  // Register video element as a canvas source via ImageCapture / drawImage
  // We use an intermediate canvas that mirrors the video each frame
  const videoCanvasRef = useRef(null);
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width  = 1280;
    canvas.height = 720;
    videoCanvasRef.current = canvas;
    registerCanvas(canvas, 'video', 1);

    let raf;
    const copyVideo = () => {
      const video = videoRef.current;
      const ctx   = canvas.getContext('2d');
      if (video && video.readyState >= 2) {
        ctx.save();
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1); // mirror to match CSS scaleX(-1)
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        ctx.restore();
      }
      raf = requestAnimationFrame(copyVideo);
    };
    raf = requestAnimationFrame(copyVideo);

    return () => {
      cancelAnimationFrame(raf);
      unregisterCanvas('video');
    };
  }, [registerCanvas, unregisterCanvas]);

  return (
    <div
      className="relative w-full h-full overflow-hidden"
      style={{ background: '#010509' }}
    >
      {/* Three.js animated background */}
      <Suspense fallback={null}>
        <ThreeBackground />
      </Suspense>

      {/* Screen shake wrapper contains all visual layers */}
      <ScreenShakeWrapper active={screenShake}>

        {/* Live video feed — rendered below overlays, captured separately for PP */}
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            transform: 'scaleX(-1)',
            // We render the video visually here AND copy it to videoCanvas for PP
            // Reduce opacity slightly so PP output is the dominant layer
            opacity: ppEnabled ? 0 : (cameraActive ? 0.82 : 0),
            filter: activeMode === 'sukuna'
              ? 'saturate(0.8) contrast(1.05)'
              : activeMode === 'megumi'
              ? 'saturate(0.5) brightness(0.85)'
              : activeMode === 'mahoraga'
              ? 'sepia(0.2) brightness(0.9)'
              : 'none',
            transition: 'filter 0.6s, opacity 0.4s',
            zIndex: 1,
          }}
          autoPlay
          playsInline
          muted
        />

        {/* Dark background when no camera */}
        {!cameraActive && (
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(ellipse at 30% 50%, rgba(0,20,40,0.95) 0%, rgba(1,5,9,1) 100%)',
              zIndex: 1,
            }}
          />
        )}

        {/* Mode ambient glow */}
        <ModeAmbientGlow mode={activeMode} />

        {/* Crosshair */}
        <Reticle mode={activeMode} />

        {/* ── HAND OVERLAY LAYERS ── */}

        {/* Energy stream particles */}
        <EnergyStreamParticles width={1280} height={720} />

        {/* Cursed energy canvas */}
        <CursedEnergyCanvas videoRef={videoRef} width={1280} height={720} />

        {/* Motion trail */}
        <MotionTrailCanvas width={1280} height={720} />

        {/* Particle bursts */}
        <ParticleSystem />

        {/* Gesture confidence ring */}
        <GestureLockIndicator
          gesture={currentGesture}
          confidence={gestureConfidence}
          mode={activeMode}
        />

        {/* Technique colour flash */}
        <TechniqueFlash active={techniqueActive} technique={activeTechnique} />

      </ScreenShakeWrapper>

      {/* ── POST-PROCESSING — renders above everything, samples captureRef ── */}
      {ppEnabled && (
        <PostProcessing sourceCanvasRef={captureRef} />
      )}

      {/* ── UI OVERLAYS (above post-processing) ── */}

      {/* Technique name card */}
      <TechniqueActivationOverlay />

      {/* Stickman enemy */}
      <div
        className="absolute right-12 bottom-20 pointer-events-none"
        style={{ width: 180, height: 290, zIndex: 56 }}
      >
        <StickmanEnemy />
      </div>

      {/* Combo counter */}
      <div
        className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
        style={{ zIndex: 56 }}
      >
        <ComboDisplay />
      </div>

      {/* Player HP */}
      <PlayerHPBar />

      {/* FX toggle button */}
      <PPToggle enabled={ppEnabled} onToggle={() => setPPEnabled((v) => !v)} />

      {/* No-camera prompt */}
      {!cameraActive && !initialized && (
        <NoCameraPlaceholder onStart={() => { start(); setInitialized(true); }} />
      )}

      {/* Hidden canvas for hand tracking hook */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
