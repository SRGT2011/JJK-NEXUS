import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../stores/useStore';

const BOOT_MESSAGES = [
  'INITIALIZING CURSED ENERGY DETECTION SYSTEM...',
  'LOADING MEDIAPIPE HAND TRACKING MODULE...',
  'CALIBRATING GESTURE RECOGNITION ENGINE...',
  'COMPILING THREE.JS SHADER PROGRAMS...',
  'ESTABLISHING FIREBASE CONNECTION...',
  'LOADING TECHNIQUE LIBRARY (6/6 TECHNIQUES)...',
  'INITIALIZING DOMAIN EXPANSION PROTOCOLS...',
  'SPAWNING CURSE SPIRITS...',
  'CALIBRATING CURSED ENERGY LEVELS...',
  'JUJUTSU NEXUS v1.0 READY',
];

export default function LoadingScreen() {
  const [progress, setProgress] = useState(0);
  const [msgIdx, setMsgIdx] = useState(0);
  const [done, setDone] = useState(false);
  const { setLoading } = useStore();

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        const next = Math.min(p + Math.random() * 12 + 3, 100);
        const messageProgress = Math.floor((next / 100) * (BOOT_MESSAGES.length - 1));
        setMsgIdx(messageProgress);
        if (next >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setDone(true);
            setTimeout(() => setLoading(false), 600);
          }, 500);
        }
        return next;
      });
    }, 180);
    return () => clearInterval(interval);
  }, [setLoading]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 flex flex-col items-center justify-center z-[9999] crt-grid"
          style={{ background: '#020408' }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Ambient glow */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse at 50% 50%, rgba(0,212,255,0.04) 0%, transparent 70%)',
            }}
          />

          {/* Scan line */}
          <div className="scan-overlay absolute inset-0" />

          {/* Central content */}
          <div className="flex flex-col items-center gap-8 relative z-10 w-full max-w-lg px-8">
            {/* Logo */}
            <motion.div
              className="flex flex-col items-center gap-2"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              {/* Symbol */}
              <motion.div
                className="relative"
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              >
                <div
                  className="text-8xl font-display"
                  style={{
                    color: '#00d4ff',
                    textShadow: '0 0 30px #00d4ff, 0 0 60px #00d4ff, 0 0 100px #00d4ff',
                  }}
                >
                  ✦
                </div>
              </motion.div>

              <div className="font-display text-4xl font-black tracking-widest" style={{ color: '#00d4ff', textShadow: '0 0 20px #00d4ff' }}>
                JUJUTSU NEXUS
              </div>
              <div className="font-mono tracking-widest" style={{ fontSize: 11, color: 'rgba(0,212,255,0.5)', letterSpacing: '0.3em' }}>
                CURSED ENERGY DETECTION SYSTEM v1.0
              </div>
            </motion.div>

            {/* Decorative hex rings */}
            <div className="relative w-32 h-32 -mt-4">
              {[40, 55, 70].map((r, i) => (
                <motion.div
                  key={i}
                  className="absolute inset-0 flex items-center justify-center"
                  animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
                  transition={{ duration: 3 + i * 2, repeat: Infinity, ease: 'linear' }}
                >
                  <div
                    className="rounded-full"
                    style={{
                      width: r * 2,
                      height: r * 2,
                      border: `1px ${i === 1 ? 'dashed' : 'solid'} rgba(0,212,255,${0.3 - i * 0.08})`,
                    }}
                  />
                </motion.div>
              ))}
            </div>

            {/* Progress bar */}
            <div className="w-full flex flex-col gap-3">
              {/* Bar */}
              <div
                className="w-full h-1 rounded-full overflow-hidden relative"
                style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)' }}
              >
                <motion.div
                  className="h-full rounded-full relative overflow-hidden"
                  style={{
                    background: 'linear-gradient(90deg, #0066ff, #00d4ff)',
                    boxShadow: '0 0 10px #00d4ff',
                  }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.2 }}
                >
                  <motion.div
                    className="absolute inset-0"
                    style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)' }}
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  />
                </motion.div>
              </div>

              {/* Percentage */}
              <div className="flex items-center justify-between">
                <motion.div
                  className="font-mono text-xs"
                  style={{ color: 'rgba(0,212,255,0.6)' }}
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                >
                  {BOOT_MESSAGES[msgIdx]}
                </motion.div>
                <span className="font-display text-sm font-bold" style={{ color: '#00d4ff' }}>
                  {Math.floor(progress)}%
                </span>
              </div>
            </div>

            {/* Boot log */}
            <div
              className="w-full hud-panel p-3 h-28 overflow-hidden"
              style={{ borderColor: 'rgba(0,212,255,0.15)' }}
            >
              <div className="flex flex-col-reverse gap-0.5">
                {BOOT_MESSAGES.slice(0, msgIdx + 1).reverse().map((msg, i) => (
                  <motion.div
                    key={msg}
                    className="font-mono"
                    style={{
                      fontSize: 9,
                      color: i === 0 ? '#00d4ff' : `rgba(0,212,255,${0.4 - i * 0.08})`,
                      letterSpacing: '0.05em',
                    }}
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    {'>'} {msg}
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Corner decorations */}
          {['tl', 'tr', 'bl', 'br'].map((corner) => (
            <div
              key={corner}
              className={`absolute ${corner.includes('t') ? 'top-4' : 'bottom-4'} ${corner.includes('l') ? 'left-4' : 'right-4'} w-8 h-8`}
              style={{
                borderTop: corner.includes('t') ? '1px solid rgba(0,212,255,0.4)' : 'none',
                borderBottom: corner.includes('b') ? '1px solid rgba(0,212,255,0.4)' : 'none',
                borderLeft: corner.includes('l') ? '1px solid rgba(0,212,255,0.4)' : 'none',
                borderRight: corner.includes('r') ? '1px solid rgba(0,212,255,0.4)' : 'none',
              }}
            />
          ))}

          {/* Bottom text */}
          <div
            className="absolute bottom-4 font-mono"
            style={{ fontSize: 9, color: 'rgba(224,240,255,0.15)', letterSpacing: '0.15em' }}
          >
            ANTHROPIC x JUJUTSU KAISEN // UNAUTHORIZED REPLICATION PROHIBITED
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
