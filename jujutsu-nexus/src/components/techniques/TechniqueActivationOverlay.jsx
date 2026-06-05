import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../stores/useStore';

const TECHNIQUE_DATA = {
  malevolentShrine: {
    name: 'MALEVOLENT SHRINE',
    kanji: '伏魔御廚子',
    color: '#ff0040',
    secondColor: '#cc0020',
    particles: 'slash',
    bgFlash: 'rgba(255,0,64,0.25)',
  },
  unlimitedVoid: {
    name: 'UNLIMITED VOID',
    kanji: '無量空処',
    color: '#00d4ff',
    secondColor: '#0066ff',
    particles: 'scatter',
    bgFlash: 'rgba(0,212,255,0.2)',
  },
  chimeraShadowGarden: {
    name: 'CHIMERA SHADOW GARDEN',
    kanji: '嵌合暗翳庭',
    color: '#8800ff',
    secondColor: '#4400aa',
    particles: 'shadow',
    bgFlash: 'rgba(136,0,255,0.2)',
  },
  hollowPurple: {
    name: 'HOLLOW PURPLE',
    kanji: '虚式「茈」',
    color: '#cc44ff',
    secondColor: '#8800cc',
    particles: 'beam',
    bgFlash: 'rgba(204,68,255,0.3)',
  },
  blackFlash: {
    name: 'BLACK FLASH',
    kanji: '黒閃',
    color: '#ffffff',
    secondColor: '#888888',
    particles: 'impact',
    bgFlash: 'rgba(255,255,255,0.4)',
  },
  maharagaAdaptation: {
    name: 'MAHORAGA ADAPTATION',
    kanji: '魔虚羅適応',
    color: '#ffaa00',
    secondColor: '#cc7700',
    particles: 'wheel',
    bgFlash: 'rgba(255,170,0,0.25)',
  },
};

export default function TechniqueActivationOverlay() {
  const { techniqueActive, activeTechnique } = useStore();
  const [showCard, setShowCard] = useState(false);
  const [currentTech, setCurrentTech] = useState(null);
  const prevRef = useRef(null);

  useEffect(() => {
    if (techniqueActive && activeTechnique && activeTechnique !== prevRef.current) {
      prevRef.current = activeTechnique;
      setCurrentTech(activeTechnique);
      setShowCard(true);
      const t = setTimeout(() => {
        setShowCard(false);
        prevRef.current = null;
      }, 1800);
      return () => clearTimeout(t);
    }
  }, [techniqueActive, activeTechnique]);

  const data = currentTech ? TECHNIQUE_DATA[currentTech] : null;

  return (
    <AnimatePresence>
      {showCard && data && (
        <motion.div
          className="fixed inset-0 pointer-events-none flex items-center justify-center"
          style={{ zIndex: 4500 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4 } }}
        >
          {/* Background flash */}
          <motion.div
            className="absolute inset-0"
            style={{ background: data.bgFlash }}
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          />

          {/* Horizontal bars sweep */}
          <motion.div
            className="absolute left-0 right-0"
            style={{
              height: 2,
              background: `linear-gradient(to right, transparent, ${data.color}, transparent)`,
              top: '45%',
            }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1, opacity: [1, 0] }}
            transition={{ duration: 0.4 }}
          />
          <motion.div
            className="absolute left-0 right-0"
            style={{
              height: 2,
              background: `linear-gradient(to right, transparent, ${data.color}, transparent)`,
              top: '55%',
            }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1, opacity: [1, 0] }}
            transition={{ duration: 0.4, delay: 0.05 }}
          />

          {/* Name card */}
          <motion.div
            className="relative flex flex-col items-center gap-2 text-center px-12 py-6"
            style={{
              background: `linear-gradient(135deg, rgba(0,0,0,0.7), rgba(0,0,0,0.4))`,
              border: `1px solid ${data.color}60`,
              boxShadow: `0 0 40px ${data.color}40`,
              backdropFilter: 'blur(4px)',
            }}
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            exit={{ scaleX: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            {/* Corner marks */}
            {['tl','tr','bl','br'].map((c) => (
              <div
                key={c}
                className="absolute w-3 h-3"
                style={{
                  top: c.includes('t') ? -1 : 'auto',
                  bottom: c.includes('b') ? -1 : 'auto',
                  left: c.includes('l') ? -1 : 'auto',
                  right: c.includes('r') ? -1 : 'auto',
                  borderTop: c.includes('t') ? `2px solid ${data.color}` : 'none',
                  borderBottom: c.includes('b') ? `2px solid ${data.color}` : 'none',
                  borderLeft: c.includes('l') ? `2px solid ${data.color}` : 'none',
                  borderRight: c.includes('r') ? `2px solid ${data.color}` : 'none',
                }}
              />
            ))}

            {/* Kanji */}
            <motion.div
              className="font-display text-xl"
              style={{ color: `${data.color}80`, letterSpacing: '0.3em' }}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              {data.kanji}
            </motion.div>

            {/* English name */}
            <motion.div
              className="font-display text-3xl font-black tracking-widest"
              style={{
                color: data.color,
                textShadow: `0 0 20px ${data.color}, 0 0 40px ${data.color}60`,
                letterSpacing: '0.2em',
              }}
              initial={{ opacity: 0, scale: 1.3 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.05, duration: 0.3 }}
            >
              {data.name}
            </motion.div>

            {/* Bottom separator */}
            <motion.div
              className="h-px"
              style={{ background: `linear-gradient(to right, transparent, ${data.color}80, transparent)` }}
              initial={{ width: 0 }}
              animate={{ width: 280 }}
              transition={{ duration: 0.4, delay: 0.15 }}
            />

            {/* ACTIVATED label */}
            <motion.div
              className="font-mono tracking-widest"
              style={{ fontSize: 9, color: `${data.color}60`, letterSpacing: '0.4em' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ delay: 0.3, duration: 1, times: [0, 0.3, 1] }}
            >
              TECHNIQUE ACTIVATED
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
