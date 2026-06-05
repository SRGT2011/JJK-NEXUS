import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../stores/useStore';

const MODE_DATA = {
  gojo: {
    color: '#00d4ff',
    name: 'SATORU GOJO',
    subtitle: 'THE STRONGEST',
    symbol: '◈',
    gradient: 'radial-gradient(ellipse at center, rgba(0,212,255,0.4) 0%, transparent 70%)',
  },
  sukuna: {
    color: '#ff0040',
    name: 'RYOMEN SUKUNA',
    subtitle: 'KING OF CURSES',
    symbol: '✦',
    gradient: 'radial-gradient(ellipse at center, rgba(255,0,64,0.4) 0%, transparent 70%)',
  },
  megumi: {
    color: '#8800ff',
    name: 'MEGUMI FUSHIGURO',
    subtitle: 'TEN SHADOWS TECHNIQUE',
    symbol: '⬡',
    gradient: 'radial-gradient(ellipse at center, rgba(136,0,255,0.4) 0%, transparent 70%)',
  },
  mahoraga: {
    color: '#ffaa00',
    name: 'DIVINE GENERAL MAHORAGA',
    subtitle: 'ADAPTIVE SHIKIGAMI',
    symbol: '⊛',
    gradient: 'radial-gradient(ellipse at center, rgba(255,170,0,0.4) 0%, transparent 70%)',
  },
};

export default function ModeTransitionEffect() {
  const { activeMode } = useStore();
  const prevModeRef = useRef(activeMode);
  const [transitioning, setTransitioning] = useState(false);
  const [displayMode, setDisplayMode] = useState(activeMode);

  useEffect(() => {
    if (activeMode === prevModeRef.current) return;
    prevModeRef.current = activeMode;
    setDisplayMode(activeMode);
    setTransitioning(true);
    const t = setTimeout(() => setTransitioning(false), 1200);
    return () => clearTimeout(t);
  }, [activeMode]);

  const data = MODE_DATA[displayMode] || MODE_DATA.gojo;

  return (
    <AnimatePresence>
      {transitioning && (
        <motion.div
          className="fixed inset-0 pointer-events-none flex items-center justify-center"
          style={{ zIndex: 8000 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Full screen color flash */}
          <motion.div
            className="absolute inset-0"
            style={{ background: data.color }}
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />

          {/* Radial glow */}
          <motion.div
            className="absolute inset-0"
            style={{ background: data.gradient }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 2] }}
            transition={{ duration: 0.8 }}
          />

          {/* Mode name card */}
          <motion.div
            className="relative flex flex-col items-center gap-3"
            initial={{ scale: 1.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            {/* Symbol */}
            <motion.div
              className="font-display text-8xl"
              style={{
                color: data.color,
                textShadow: `0 0 40px ${data.color}, 0 0 80px ${data.color}`,
              }}
              animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.2, 1] }}
              transition={{ duration: 0.6 }}
            >
              {data.symbol}
            </motion.div>

            {/* Name */}
            <motion.div
              className="font-display text-4xl font-black tracking-widest text-center"
              style={{ color: data.color, textShadow: `0 0 20px ${data.color}` }}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              {data.name}
            </motion.div>

            {/* Subtitle */}
            <motion.div
              className="font-mono tracking-widest"
              style={{ fontSize: 11, color: `${data.color}80`, letterSpacing: '0.3em' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {data.subtitle}
            </motion.div>

            {/* Line sweep */}
            <motion.div
              className="h-px"
              style={{ background: `linear-gradient(to right, transparent, ${data.color}, transparent)` }}
              initial={{ width: 0 }}
              animate={{ width: 320 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            />
          </motion.div>

          {/* Horizontal scan lines sweep */}
          <motion.div
            className="absolute left-0 right-0 h-px"
            style={{ background: `linear-gradient(to right, transparent, ${data.color}, transparent)`, top: '30%' }}
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{ scaleX: 1, opacity: 0 }}
            transition={{ duration: 0.5 }}
          />
          <motion.div
            className="absolute left-0 right-0 h-px"
            style={{ background: `linear-gradient(to right, transparent, ${data.color}, transparent)`, top: '70%' }}
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{ scaleX: 1, opacity: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
