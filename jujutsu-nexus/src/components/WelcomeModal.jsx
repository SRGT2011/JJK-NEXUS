import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const STEPS = [
  {
    title: 'JUJUTSU NEXUS',
    subtitle: 'CURSED ENERGY DETECTION SYSTEM v1.0',
    body: 'Welcome, Sorcerer. This system detects your hand gestures via webcam and translates them into cursed technique activations. Perform the correct hand sign to unleash your power.',
    icon: '✦',
    color: '#00d4ff',
  },
  {
    title: 'HAND TRACKING',
    subtitle: 'ALLOW CAMERA ACCESS',
    body: 'Grant camera permission when prompted. Your video feed is processed locally — nothing is sent to any server. The system requires a webcam to detect hand signs in real time.',
    icon: '◈',
    color: '#00ff88',
  },
  {
    title: 'GESTURES',
    subtitle: 'LEARN YOUR TECHNIQUES',
    body: 'Each technique requires a specific hand gesture held for ~0.3 seconds. Visit the TRAINING section to master each one. Start with BLACK FLASH — make a tight fist.',
    icon: '⚡',
    color: '#ffaa00',
  },
  {
    title: 'CHARACTER MODES',
    subtitle: 'CHOOSE YOUR SORCERER',
    body: 'Select from Gojo, Sukuna, Megumi, or Mahoraga mode. Each transforms the visual energy overlays, particle systems, and ambient effects. Switch with Q / W / E / R keys.',
    icon: '⬡',
    color: '#8800ff',
  },
  {
    title: 'KEYBOARD SHORTCUTS',
    subtitle: 'QUICK REFERENCE',
    body: '1-7: Switch views  •  Q/W/E/R: Switch mode  •  Z-N: Activate techniques  •  Space: Domain Expansion  •  Backtick (`): Debug panel  •  Esc: Return to combat',
    icon: '⊛',
    color: '#ff0040',
  },
];

export default function WelcomeModal() {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    // Show on first visit
    const seen = localStorage.getItem('nexus-welcome-seen');
    if (!seen) {
      setTimeout(() => setVisible(true), 1200);
    }
  }, []);

  const close = () => {
    localStorage.setItem('nexus-welcome-seen', '1');
    setVisible(false);
  };

  const next = () => {
    if (step < STEPS.length - 1) setStep((s) => s + 1);
    else close();
  };

  const prev = () => setStep((s) => Math.max(0, s - 1));

  const current = STEPS[step];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 flex items-center justify-center z-[9000]"
          style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="hud-panel relative flex flex-col gap-6 p-8 max-w-lg w-full mx-4"
            style={{ borderColor: current.color, boxShadow: `0 0 40px ${current.color}30` }}
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            key={step}
          >
            {/* Corner decorations */}
            {['tl','tr','bl','br'].map((c) => (
              <div
                key={c}
                className="absolute w-4 h-4"
                style={{
                  top: c.includes('t') ? 0 : 'auto',
                  bottom: c.includes('b') ? 0 : 'auto',
                  left: c.includes('l') ? 0 : 'auto',
                  right: c.includes('r') ? 0 : 'auto',
                  borderTop: c.includes('t') ? `2px solid ${current.color}` : 'none',
                  borderBottom: c.includes('b') ? `2px solid ${current.color}` : 'none',
                  borderLeft: c.includes('l') ? `2px solid ${current.color}` : 'none',
                  borderRight: c.includes('r') ? `2px solid ${current.color}` : 'none',
                }}
              />
            ))}

            {/* Step indicator */}
            <div className="flex items-center gap-2">
              {STEPS.map((_, i) => (
                <div
                  key={i}
                  className="h-0.5 flex-1 rounded-full transition-all duration-300"
                  style={{ background: i <= step ? current.color : 'rgba(255,255,255,0.1)' }}
                />
              ))}
            </div>

            {/* Icon */}
            <motion.div
              className="flex justify-center"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20, delay: 0.1 }}
            >
              <div
                className="font-display text-7xl"
                style={{
                  color: current.color,
                  textShadow: `0 0 30px ${current.color}, 0 0 60px ${current.color}`,
                }}
              >
                {current.icon}
              </div>
            </motion.div>

            {/* Text */}
            <div className="flex flex-col items-center gap-2 text-center">
              <motion.div
                className="font-display text-3xl font-black tracking-widest"
                style={{ color: current.color, textShadow: `0 0 15px ${current.color}` }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                {current.title}
              </motion.div>
              <motion.div
                className="font-mono text-xs tracking-widest"
                style={{ color: `${current.color}80`, letterSpacing: '0.2em' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                {current.subtitle}
              </motion.div>
              <motion.p
                className="font-body text-sm leading-relaxed mt-2"
                style={{ color: 'rgba(224,240,255,0.7)' }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
              >
                {current.body}
              </motion.p>
            </div>

            {/* Buttons */}
            <div className="flex items-center gap-3">
              {step > 0 && (
                <motion.button
                  onClick={prev}
                  className="flex-1 py-2 font-display text-xs tracking-widest cursor-pointer"
                  style={{ border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(224,240,255,0.4)' }}
                  whileHover={{ borderColor: 'rgba(255,255,255,0.3)', color: 'rgba(224,240,255,0.8)' }}
                  whileTap={{ scale: 0.98 }}
                >
                  BACK
                </motion.button>
              )}
              <motion.button
                onClick={next}
                className="flex-1 py-2 font-display text-sm font-bold tracking-widest cursor-pointer"
                style={{
                  background: `${current.color}20`,
                  border: `1px solid ${current.color}`,
                  color: current.color,
                  boxShadow: `0 0 15px ${current.color}30`,
                  letterSpacing: '0.15em',
                }}
                whileHover={{ background: `${current.color}35`, boxShadow: `0 0 25px ${current.color}50` }}
                whileTap={{ scale: 0.98 }}
              >
                {step < STEPS.length - 1 ? 'NEXT' : 'BEGIN TRAINING'}
              </motion.button>
              <motion.button
                onClick={close}
                className="py-2 px-3 font-mono text-xs cursor-pointer"
                style={{ color: 'rgba(224,240,255,0.2)', border: '1px solid rgba(255,255,255,0.05)' }}
                whileHover={{ color: 'rgba(224,240,255,0.5)' }}
              >
                SKIP
              </motion.button>
            </div>

            {/* Step counter */}
            <div
              className="text-center font-mono"
              style={{ fontSize: 9, color: 'rgba(224,240,255,0.2)', letterSpacing: '0.2em' }}
            >
              {step + 1} / {STEPS.length}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
