import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../stores/useStore';

const DOMAIN_DATA = {
  malevolentShrine: {
    name: 'MALEVOLENT SHRINE',
    japanese: '伏魔御廚子',
    user: 'RYOMEN SUKUNA',
    color: '#ff0040',
    bgGradient: 'radial-gradient(ellipse at center, rgba(40,0,8,0.95) 0%, rgba(10,0,2,0.99) 70%)',
    circles: [
      { radius: '15vw', segments: 8, speed: 3, dashes: '8 16' },
      { radius: '25vw', segments: 12, speed: -5, dashes: '12 20' },
      { radius: '38vw', segments: 16, speed: 4, dashes: '6 30' },
      { radius: '48vw', segments: 6, speed: -2, dashes: '20 10' },
    ],
    runeSymbols: ['✦', '卍', '✦', '卍', '✦', '卍', '✦', '卍'],
    soundLabel: 'SHRINE OF MALEVOLENCE EXPANDING',
  },
  unlimitedVoid: {
    name: 'UNLIMITED VOID',
    japanese: '無量空処',
    user: 'SATORU GOJO',
    color: '#00d4ff',
    bgGradient: 'radial-gradient(ellipse at center, rgba(0,20,60,0.92) 0%, rgba(0,0,20,0.99) 70%)',
    circles: [
      { radius: '12vw', segments: 32, speed: 8, dashes: '2 6' },
      { radius: '22vw', segments: 64, speed: -12, dashes: '1 4' },
      { radius: '34vw', segments: 32, speed: 6, dashes: '3 8' },
      { radius: '46vw', segments: 16, speed: -4, dashes: '5 15' },
      { radius: '58vw', segments: 8, speed: 2, dashes: '10 25' },
    ],
    runeSymbols: ['◈', '∞', '◈', '∞', '◈', '∞', '◈', '∞'],
    soundLabel: 'INFINITE SPACE MANIFESTING',
  },
  chimeraShadowGarden: {
    name: 'CHIMERA SHADOW GARDEN',
    japanese: '嵌合暗翳庭',
    user: 'MEGUMI FUSHIGURO',
    color: '#8800ff',
    bgGradient: 'radial-gradient(ellipse at center, rgba(15,0,30,0.96) 0%, rgba(2,0,8,0.99) 70%)',
    circles: [
      { radius: '18vw', segments: 6, speed: -2, dashes: '4 12' },
      { radius: '30vw', segments: 6, speed: 3, dashes: '6 18' },
      { radius: '42vw', segments: 6, speed: -4, dashes: '8 24' },
    ],
    runeSymbols: ['⬡', '⬢', '⬡', '⬢', '⬡', '⬢', '⬡', '⬢'],
    soundLabel: 'SHADOW GARDEN EXPANDING',
  },
  hollowPurple: {
    name: 'HOLLOW PURPLE',
    japanese: '虚式「茈」',
    user: 'SATORU GOJO',
    color: '#cc44ff',
    bgGradient: 'radial-gradient(ellipse at center, rgba(25,0,40,0.94) 0%, rgba(5,0,15,0.99) 70%)',
    circles: [
      { radius: '10vw', segments: 16, speed: 15, dashes: '3 6' },
      { radius: '20vw', segments: 8, speed: -10, dashes: '5 10' },
      { radius: '35vw', segments: 12, speed: 8, dashes: '2 8' },
    ],
    runeSymbols: ['◉', '⊕', '◉', '⊕', '◉', '⊕', '◉', '⊕'],
    soundLabel: 'CONVERGENCE INITIATED',
  },
  maharagaAdaptation: {
    name: 'MAHORAGA ADAPTATION',
    japanese: '八握剣異戒神将魔虚羅',
    user: 'MEGUMI FUSHIGURO',
    color: '#ffaa00',
    bgGradient: 'radial-gradient(ellipse at center, rgba(30,20,0,0.94) 0%, rgba(8,5,0,0.99) 70%)',
    circles: [
      { radius: '14vw', segments: 8, speed: 5, dashes: '10 10' },
      { radius: '26vw', segments: 8, speed: -3, dashes: '15 5' },
      { radius: '40vw', segments: 8, speed: 4, dashes: '8 12' },
    ],
    runeSymbols: ['⊛', 'ॐ', '⊛', 'ॐ', '⊛', 'ॐ', '⊛', 'ॐ'],
    soundLabel: 'DIVINE GENERAL SUMMONED',
  },
  blackFlash: {
    name: 'BLACK FLASH',
    japanese: '黒閃',
    user: 'YUJI ITADORI',
    color: '#ffffff',
    bgGradient: 'radial-gradient(ellipse at center, rgba(20,20,20,0.95) 0%, rgba(0,0,0,0.99) 70%)',
    circles: [
      { radius: '8vw', segments: 4, speed: 20, dashes: '2 4' },
      { radius: '18vw', segments: 4, speed: -15, dashes: '4 8' },
    ],
    runeSymbols: ['⚡', '✦', '⚡', '✦', '⚡', '✦', '⚡', '✦'],
    soundLabel: 'CURSED ENERGY COMPRESSED',
  },
};

// Spinning circle SVG element
function DomainCircle({ radius, segments, speed, dashes, color, delay = 0 }) {
  const size = '100vw';
  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center pointer-events-none"
      initial={{ rotate: 0 }}
      animate={{ rotate: speed > 0 ? 360 : -360 }}
      transition={{ duration: Math.abs(60 / speed), repeat: Infinity, ease: 'linear', delay }}
    >
      <svg
        width="100vw" height="100vh"
        viewBox="-500 -500 1000 1000"
        xmlns="http://www.w3.org/2000/svg"
        style={{ position: 'absolute', overflow: 'visible' }}
      >
        {/* Polygon circle with segments */}
        {Array.from({ length: segments }).map((_, i) => {
          const angle = (i / segments) * Math.PI * 2;
          const nextAngle = ((i + 1) / segments) * Math.PI * 2;
          const r = parseFloat(radius) * 5; // scale to SVG units
          const x1 = Math.cos(angle) * r, y1 = Math.sin(angle) * r;
          const x2 = Math.cos(nextAngle) * r, y2 = Math.sin(nextAngle) * r;
          return (
            <line
              key={i} x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={color} strokeWidth="1" strokeOpacity="0.5"
              strokeDasharray={dashes}
            />
          );
        })}
        {/* Arc */}
        <circle
          cx="0" cy="0"
          r={parseFloat(radius) * 5}
          fill="none"
          stroke={color}
          strokeWidth="0.5"
          strokeOpacity="0.3"
          strokeDasharray={dashes}
        />
      </svg>
    </motion.div>
  );
}

// Rune symbols orbiting around the domain
function OrbitingRunes({ symbols, radius, color, speed }) {
  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center pointer-events-none"
      animate={{ rotate: 360 }}
      transition={{ duration: speed, repeat: Infinity, ease: 'linear' }}
    >
      {symbols.map((sym, i) => {
        const angle = (i / symbols.length) * Math.PI * 2;
        const r = parseFloat(radius);
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        return (
          <div
            key={i}
            className="absolute font-display"
            style={{
              left: `calc(50% + ${x}px)`,
              top: `calc(50% + ${y}px)`,
              transform: 'translate(-50%, -50%)',
              color,
              textShadow: `0 0 15px ${color}`,
              fontSize: 16,
              opacity: 0.7,
            }}
          >
            {sym}
          </div>
        );
      })}
    </motion.div>
  );
}

export default function DomainExpansionOverlay() {
  const { domainActive, domainExpansion, activeTechnique, techniqueActive, closeDomain } = useStore();
  const [showSubtitle, setShowSubtitle] = useState(false);
  const [cameraShake, setCameraShake] = useState(false);

  const activeDomain = domainExpansion || (techniqueActive ? activeTechnique : null);
  const domainData = activeDomain ? DOMAIN_DATA[activeDomain] : null;

  useEffect(() => {
    if (!domainData) { setShowSubtitle(false); return; }
    // Trigger camera shake
    setCameraShake(true);
    setTimeout(() => setCameraShake(false), 800);
    // Show subtitle after initial flash
    const t = setTimeout(() => setShowSubtitle(true), 600);
    return () => clearTimeout(t);
  }, [domainData]);

  // Auto-close domain after 8 seconds if it's a technique (not a held domain)
  useEffect(() => {
    if (!domainActive || !domainExpansion) return;
    const t = setTimeout(() => closeDomain(), 8000);
    return () => clearTimeout(t);
  }, [domainActive, domainExpansion, closeDomain]);

  const isVisible = domainActive || (techniqueActive && domainData);

  return (
    <AnimatePresence>
      {isVisible && domainData && (
        <motion.div
          className="fixed inset-0 pointer-events-none overflow-hidden"
          style={{ zIndex: 45 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Background */}
          <motion.div
            className="absolute inset-0"
            style={{ background: domainData.bgGradient }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
          />

          {/* Initial flash */}
          <motion.div
            className="absolute inset-0"
            style={{ background: domainData.color, zIndex: 1 }}
            initial={{ opacity: 0.9 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          />

          {/* Domain circles */}
          {domainData.circles.map((circle, i) => (
            <DomainCircle
              key={i}
              {...circle}
              color={domainData.color}
              delay={i * 0.1}
            />
          ))}

          {/* Orbiting runes */}
          <OrbitingRunes
            symbols={domainData.runeSymbols}
            radius={Math.min(window.innerWidth, window.innerHeight) * 0.35}
            color={domainData.color}
            speed={12}
          />

          {/* Central glow */}
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            style={{ zIndex: 2 }}
          >
            <motion.div
              className="rounded-full"
              style={{
                width: 200, height: 200,
                background: `radial-gradient(ellipse, ${domainData.color}30 0%, transparent 70%)`,
                boxShadow: `0 0 80px ${domainData.color}40`,
              }}
              animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>

          {/* Domain name text */}
          <AnimatePresence>
            {showSubtitle && (
              <motion.div
                className="absolute bottom-32 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none"
                style={{ zIndex: 10 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              >
                {/* Sound label */}
                <motion.div
                  className="font-mono tracking-widest"
                  style={{ fontSize: 10, color: `${domainData.color}80`, letterSpacing: '0.3em' }}
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  {domainData.soundLabel}
                </motion.div>

                {/* User */}
                <div className="font-mono text-sm tracking-widest" style={{ color: `${domainData.color}70` }}>
                  {domainData.user}
                </div>

                {/* Japanese name */}
                <div
                  className="font-display text-2xl tracking-widest"
                  style={{ color: `${domainData.color}90`, letterSpacing: '0.2em' }}
                >
                  {domainData.japanese}
                </div>

                {/* English name */}
                <div
                  className="font-display text-4xl font-black tracking-widest text-center"
                  style={{
                    color: domainData.color,
                    textShadow: `0 0 20px ${domainData.color}, 0 0 40px ${domainData.color}, 0 0 80px ${domainData.color}`,
                    letterSpacing: '0.15em',
                  }}
                >
                  {domainData.name}
                </div>

                {/* Separator line */}
                <motion.div
                  className="h-px"
                  style={{ background: `linear-gradient(to right, transparent, ${domainData.color}, transparent)` }}
                  initial={{ width: 0 }}
                  animate={{ width: 400 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Scanline effect over domain */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.1) 3px, rgba(0,0,0,0.1) 4px)',
              zIndex: 3,
            }}
          />

          {/* Vignette */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse at center, transparent 20%, rgba(0,0,0,0.6) 100%)',
              zIndex: 4,
            }}
          />

          {/* Camera shake wrapper */}
          <AnimatePresence>
            {cameraShake && (
              <motion.div
                className="absolute inset-0"
                style={{ zIndex: 5 }}
                animate={{
                  x: [0, -8, 6, -4, 7, -3, 5, -2, 3, 0],
                  y: [0, 5, -3, 6, -4, 3, -5, 2, -1, 0],
                }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
