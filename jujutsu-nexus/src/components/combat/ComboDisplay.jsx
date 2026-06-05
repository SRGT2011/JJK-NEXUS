import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../stores/useStore';

const modeColors = {
  sukuna: '#ff0040',
  gojo: '#00d4ff',
  megumi: '#8800ff',
  mahoraga: '#ffaa00',
};

const COMBO_RANKS = [
  { min: 0,  label: '',           multiplier: 1.0, color: null },
  { min: 3,  label: 'NICE',       multiplier: 1.2, color: '#00ff88' },
  { min: 6,  label: 'GOOD',       multiplier: 1.5, color: '#00d4ff' },
  { min: 10, label: 'GREAT',      multiplier: 1.8, color: '#ffaa00' },
  { min: 15, label: 'AMAZING',    multiplier: 2.2, color: '#ff6600' },
  { min: 20, label: 'CURSED',     multiplier: 2.8, color: '#ff0040' },
  { min: 30, label: 'SPECIAL GRADE', multiplier: 3.5, color: '#ff0040' },
];

function getComboRank(combo) {
  let rank = COMBO_RANKS[0];
  for (const r of COMBO_RANKS) {
    if (combo >= r.min) rank = r;
  }
  return rank;
}

export default function ComboDisplay() {
  const { comboCount, activeMode } = useStore();
  const [prevCombo, setPrevCombo] = useState(comboCount);
  const [pulseKey, setPulseKey] = useState(0);
  const modeColor = modeColors[activeMode] || '#00d4ff';

  useEffect(() => {
    if (comboCount !== prevCombo && comboCount > 0) {
      setPulseKey((k) => k + 1);
      setPrevCombo(comboCount);
    }
  }, [comboCount, prevCombo]);

  const rank = getComboRank(comboCount);
  const color = rank.color || modeColor;

  if (comboCount < 2) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="flex flex-col items-end gap-1"
        initial={{ opacity: 0, x: 20, scale: 0.8 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: 20, scale: 0.8 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      >
        {/* Rank label */}
        <AnimatePresence mode="wait">
          {rank.label && (
            <motion.div
              key={rank.label}
              className="font-display font-black tracking-widest"
              style={{
                fontSize: 11,
                color,
                letterSpacing: '0.3em',
                textShadow: `0 0 12px ${color}`,
              }}
              initial={{ opacity: 0, y: -8, scale: 1.4 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
            >
              {rank.label}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Combo number */}
        <AnimatePresence mode="popLayout">
          <motion.div
            key={pulseKey}
            className="font-display font-black"
            style={{
              fontSize: 48,
              color,
              textShadow: `0 0 20px ${color}, 0 0 40px ${color}60`,
              lineHeight: 1,
            }}
            initial={{ scale: 1.6, opacity: 0.5 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 600, damping: 20 }}
          >
            {comboCount}
            <span
              className="font-display font-black"
              style={{ fontSize: 20, color: `${color}80`, marginLeft: 2 }}
            >
              HIT
            </span>
          </motion.div>
        </AnimatePresence>

        {/* Multiplier */}
        {rank.multiplier > 1 && (
          <motion.div
            className="font-mono tracking-widest"
            style={{ fontSize: 10, color: `${color}80`, letterSpacing: '0.15em' }}
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            ×{rank.multiplier.toFixed(1)} DMG MULTIPLIER
          </motion.div>
        )}

        {/* Combo bar - decays over time */}
        <ComboDecayBar combo={comboCount} color={color} />
      </motion.div>
    </AnimatePresence>
  );
}

function ComboDecayBar({ combo, color }) {
  const [width, setWidth] = useState(100);
  const timerRef = useRef(null);
  const prevComboRef = useRef(combo);

  useEffect(() => {
    // Reset on new hit
    if (combo !== prevComboRef.current) {
      prevComboRef.current = combo;
      setWidth(100);
      clearInterval(timerRef.current);
    }

    // Decay bar
    timerRef.current = setInterval(() => {
      setWidth((w) => {
        if (w <= 0) {
          clearInterval(timerRef.current);
          return 0;
        }
        return w - 2; // 50 steps × 100ms = 5s decay
      });
    }, 100);

    return () => clearInterval(timerRef.current);
  }, [combo]);

  return (
    <div
      className="w-32 h-0.5 rounded-full overflow-hidden"
      style={{ background: 'rgba(255,255,255,0.1)' }}
    >
      <motion.div
        className="h-full rounded-full"
        style={{ background: color, width: `${width}%`, boxShadow: `0 0 4px ${color}` }}
        transition={{ duration: 0.1 }}
      />
    </div>
  );
}
