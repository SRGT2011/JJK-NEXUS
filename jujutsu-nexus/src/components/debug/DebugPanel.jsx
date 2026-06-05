import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../stores/useStore';
import { palmTracker, indexTipTracker } from '../../utils/gestureTrajectory';
import { getFingerExtensions, GESTURE_CONFIGS } from '../../hooks/useHandTracking';

export default function DebugPanel() {
  const [visible, setVisible] = useState(false);
  const [fps, setFps] = useState(0);
  const [frameCount, setFrameCount] = useState(0);
  const [palmData, setPalmData] = useState(null);
  const [fingerExt, setFingerExt] = useState(null);
  const [gestureScores, setGestureScores] = useState({});
  const {
    handData, currentGesture, gestureConfidence, activeMode,
    cursedEnergy, cooldowns, techniqueActive, activeTechnique,
    enemy, comboCount, cameraActive,
  } = useStore();

  // FPS counter
  useEffect(() => {
    let frames = 0;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      setFps(Math.round(frames * 1000 / (now - last)));
      frames = 0;
      last = now;
    }, 500);
    const rafId = requestAnimationFrame(function loop() {
      frames++;
      setFrameCount((c) => c + 1);
      requestAnimationFrame(loop);
    });
    return () => { clearInterval(id); cancelAnimationFrame(rafId); };
  }, []);

  // Update landmark/gesture data
  useEffect(() => {
    if (!handData?.landmarks) { setPalmData(null); setFingerExt(null); setGestureScores({}); return; }
    const lm = handData.landmarks;
    setPalmData({ x: lm[9].x.toFixed(3), y: lm[9].y.toFixed(3), z: (lm[9].z || 0).toFixed(3) });

    const ext = getFingerExtensions(lm);
    if (ext) setFingerExt({
      thumb: ext.thumb.toFixed(2),
      index: ext.index.toFixed(2),
      middle: ext.middle.toFixed(2),
      ring: ext.ring.toFixed(2),
      pinky: ext.pinky.toFixed(2),
    });

    // Score all gestures
    const scores = {};
    Object.entries(GESTURE_CONFIGS).forEach(([key, cfg]) => {
      scores[key] = cfg.check(lm).toFixed(2);
    });
    setGestureScores(scores);
  }, [handData, frameCount]);

  // Toggle with backtick key
  useEffect(() => {
    const onKey = (e) => { if (e.key === '`') setVisible((v) => !v); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const Row = ({ label, value, color = 'rgba(224,240,255,0.7)' }) => (
    <div className="flex items-center justify-between gap-4 py-0.5 border-b" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
      <span className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.4)', letterSpacing: '0.05em' }}>{label}</span>
      <span className="font-mono" style={{ fontSize: 9, color, letterSpacing: '0.03em' }}>{value}</span>
    </div>
  );

  const Section = ({ title, children }) => (
    <div className="flex flex-col gap-0.5 mb-2">
      <div className="font-display" style={{ fontSize: 8, color: 'rgba(0,212,255,0.5)', letterSpacing: '0.2em', marginBottom: 2 }}>
        // {title}
      </div>
      {children}
    </div>
  );

  return (
    <>
      {/* Toggle hint */}
      <div
        className="absolute bottom-4 left-1/2 -translate-x-1/2 font-mono pointer-events-none"
        style={{ fontSize: 9, color: 'rgba(224,240,255,0.15)', zIndex: 100, letterSpacing: '0.1em' }}
      >
        PRESS ` TO TOGGLE DEBUG
      </div>

      <AnimatePresence>
        {visible && (
          <motion.div
            className="absolute top-16 right-4 w-64 hud-panel p-3 overflow-y-auto"
            style={{ maxHeight: 'calc(100vh - 80px)', zIndex: 200, borderColor: 'rgba(0,212,255,0.3)' }}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
          >
            <div className="font-display text-xs tracking-widest mb-3" style={{ color: '#00d4ff', textShadow: '0 0 8px #00d4ff' }}>
              DEBUG PANEL
            </div>

            <Section title="PERFORMANCE">
              <Row label="FPS" value={fps} color={fps >= 50 ? '#00ff88' : fps >= 30 ? '#ffaa00' : '#ff0040'} />
              <Row label="FRAME" value={frameCount} />
              <Row label="PARTICLES" value="live" />
            </Section>

            <Section title="HAND TRACKING">
              <Row label="CAMERA" value={cameraActive ? 'ACTIVE' : 'DEMO'} color={cameraActive ? '#00ff88' : '#ffaa00'} />
              <Row label="DETECTED" value={handData ? 'YES' : 'NO'} color={handData ? '#00ff88' : '#ff0040'} />
              {palmData && <>
                <Row label="PALM X" value={palmData.x} />
                <Row label="PALM Y" value={palmData.y} />
                <Row label="PALM Z" value={palmData.z} />
              </>}
            </Section>

            {fingerExt && (
              <Section title="FINGER EXTENSIONS">
                {Object.entries(fingerExt).map(([finger, val]) => (
                  <Row key={finger} label={finger.toUpperCase()} value={val}
                    color={parseFloat(val) > 0.7 ? '#00ff88' : parseFloat(val) > 0.4 ? '#ffaa00' : '#ff0040'} />
                ))}
              </Section>
            )}

            <Section title="GESTURE SCORES">
              {Object.entries(gestureScores).map(([key, score]) => (
                <Row key={key}
                  label={key.replace(/([A-Z])/g, ' $1').toUpperCase().slice(0, 14)}
                  value={score}
                  color={parseFloat(score) > 0.75 ? '#00ff88' : parseFloat(score) > 0.5 ? '#ffaa00' : 'rgba(224,240,255,0.3)'} />
              ))}
            </Section>

            <Section title="CURRENT GESTURE">
              <Row label="GESTURE" value={currentGesture || '---'} color="#00d4ff" />
              <Row label="CONFIDENCE" value={`${Math.round(gestureConfidence * 100)}%`} color="#00d4ff" />
            </Section>

            <Section title="TRAJECTORY">
              <Row label="PALM PTS" value={palmTracker.length} />
              <Row label="PALM SPEED" value={palmTracker.currentSpeed().toFixed(2)} />
              <Row label="CIRCLE CONF" value={palmTracker.detectCircle().toFixed(2)} />
              <Row label="SWIPE H" value={palmTracker.detectSwipe() || '---'} />
              <Row label="SWIPE V" value={palmTracker.detectVerticalSwipe() || '---'} />
            </Section>

            <Section title="COMBAT STATE">
              <Row label="MODE" value={activeMode.toUpperCase()} color="#00d4ff" />
              <Row label="ENERGY" value={`${Math.round(cursedEnergy)}/100`} />
              <Row label="TECHNIQUE" value={activeTechnique || '---'} color={techniqueActive ? '#ff0040' : 'rgba(224,240,255,0.4)'} />
              <Row label="COMBO" value={comboCount} />
              <Row label="ENEMY HP" value={`${enemy.hp}/${enemy.maxHp}`} />
              <Row label="ENEMY STATE" value={enemy.state.toUpperCase()} />
            </Section>

            <Section title="COOLDOWNS">
              {Object.entries(cooldowns).map(([key, val]) => (
                <Row key={key}
                  label={key.replace(/([A-Z])/g, ' $1').toUpperCase().slice(0, 14)}
                  value={val > 0 ? `${(val / 1000).toFixed(1)}s` : 'RDY'}
                  color={val === 0 ? '#00ff88' : '#ffaa00'} />
              ))}
            </Section>

            <motion.button
              className="w-full mt-2 py-1 font-display cursor-pointer"
              style={{ fontSize: 8, letterSpacing: '0.1em', border: '1px solid rgba(255,0,64,0.3)', color: '#ff0040' }}
              whileHover={{ background: 'rgba(255,0,64,0.08)' }}
              onClick={() => setVisible(false)}
            >
              CLOSE [` ]
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
