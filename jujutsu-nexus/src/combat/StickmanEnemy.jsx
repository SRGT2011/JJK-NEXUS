import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../stores/useStore';

const ENEMY_COLORS = {
  'CURSE SPIRIT α': '#ff3366',
  'SPECIAL GRADE': '#ff6600',
  'FINGER BEARER': '#cc00ff',
  'MAHITO': '#0066ff',
  'HANAMI': '#00aa44',
};

const ATTACK_PATTERNS = ['slash', 'kick', 'rush', 'blast'];

export default function StickmanEnemy() {
  const { enemy, playerHp, activeTechnique, techniqueActive } = useStore();
  const [enemyState, setEnemyState] = useState('idle');
  const [attackType, setAttackType] = useState('slash');
  const [hitFlash, setHitFlash] = useState(false);
  const [attackWarning, setAttackWarning] = useState(false);
  const [damageNumbers, setDamageNumbers] = useState([]);
  const attackTimerRef = useRef(null);
  const svgRef = useRef(null);
  const color = ENEMY_COLORS[enemy.name] || '#ff3366';

  // Enemy attacks player periodically
  useEffect(() => {
    if (enemy.state === 'dead') {
      setEnemyState('dead');
      return;
    }

    const scheduleAttack = () => {
      const delay = 3000 + Math.random() * 4000;
      attackTimerRef.current = setTimeout(() => {
        if (enemy.state !== 'dead') {
          setAttackWarning(true);
          const type = ATTACK_PATTERNS[Math.floor(Math.random() * ATTACK_PATTERNS.length)];
          setAttackType(type);

          setTimeout(() => {
            setAttackWarning(false);
            setEnemyState('attacking');
            useStore.getState().addNotification({
              type: 'damage',
              message: `ENEMY ${type.toUpperCase()} HIT`,
              damage: -Math.floor(5 + Math.random() * 15),
            });
            setTimeout(() => setEnemyState('idle'), 800);
          }, 500);

          scheduleAttack();
        }
      }, delay);
    };

    scheduleAttack();
    return () => clearTimeout(attackTimerRef.current);
  }, [enemy.state]);

  // React to being hit by technique
  useEffect(() => {
    if (techniqueActive) {
      setEnemyState('hurt');
      setHitFlash(true);

      const dmg = Math.floor(20 + Math.random() * 30);
      const id = Date.now();
      setDamageNumbers((prev) => [...prev, { id, value: dmg, x: 50 + (Math.random() - 0.5) * 30 }]);

      setTimeout(() => setHitFlash(false), 300);
      setTimeout(() => {
        if (enemy.state !== 'dead') setEnemyState('idle');
        setDamageNumbers((prev) => prev.filter((d) => d.id !== id));
      }, 1500);
    }
  }, [techniqueActive, enemy.state]);

  useEffect(() => {
    if (enemy.state === 'dead') setEnemyState('dead');
    else if (enemyState === 'dead') setEnemyState('idle');
  }, [enemy.state]);

  const hpPercent = enemy.hp / enemy.maxHp;

  return (
    <div className="relative flex flex-col items-center justify-end h-full select-none">
      {/* Enemy name + HP */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 w-48">
        <div className="font-display text-xs tracking-widest" style={{ color }}>
          {enemy.name}
        </div>
        <div className="w-full h-2 bg-black/80 border border-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: color, boxShadow: `0 0 8px ${color}` }}
            animate={{ width: `${hpPercent * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <div className="font-mono text-xs" style={{ color }}>
          LVL {enemy.level} // HP {enemy.hp}/{enemy.maxHp}
        </div>
      </div>

      {/* Attack warning */}
      <AnimatePresence>
        {attackWarning && (
          <motion.div
            className="absolute top-16 left-1/2 -translate-x-1/2 font-display text-sm tracking-widest"
            style={{ color: '#ffaa00', textShadow: '0 0 10px #ffaa00' }}
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: [1, 0.5, 1], y: 0 }}
            exit={{ opacity: 0 }}
          >
            ⚠ INCOMING {attackType.toUpperCase()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating damage numbers */}
      <AnimatePresence>
        {damageNumbers.map((d) => (
          <motion.div
            key={d.id}
            className="absolute font-display text-2xl font-black pointer-events-none"
            style={{
              left: `${d.x}%`,
              top: '30%',
              color: '#ff4080',
              textShadow: '0 0 15px #ff0040, 0 0 30px #ff0040',
            }}
            initial={{ opacity: 0, y: 0, scale: 0.5 }}
            animate={{ opacity: [0, 1, 1, 0], y: -60, scale: [0.5, 1.3, 1.1, 0.8] }}
            transition={{ duration: 1.2 }}
          >
            -{d.value}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* The stickman SVG */}
      <motion.div
        className="relative"
        animate={
          enemyState === 'idle' ? { y: [0, -6, 0] } :
          enemyState === 'attacking' ? { x: [-30, 20, -10, 0], rotate: [-5, 10, -3, 0] } :
          enemyState === 'hurt' ? { x: [0, 20, -15, 0], filter: ['brightness(1)', 'brightness(4)', 'brightness(1)'] } :
          enemyState === 'dead' ? { rotate: 90, x: 60, scaleY: 0, opacity: 0 } :
          {}
        }
        transition={
          enemyState === 'idle' ? { duration: 2, repeat: Infinity, ease: 'easeInOut' } :
          enemyState === 'attacking' ? { duration: 0.6, ease: 'easeInOut' } :
          enemyState === 'hurt' ? { duration: 0.4, ease: 'easeOut' } :
          enemyState === 'dead' ? { duration: 0.8, ease: 'easeIn' } :
          {}
        }
      >
        <svg
          ref={svgRef}
          width="120"
          height="220"
          viewBox="0 0 120 220"
          xmlns="http://www.w3.org/2000/svg"
          style={{ filter: hitFlash ? `brightness(4) hue-rotate(180deg)` : 'none', transition: 'filter 0.1s' }}
        >
          <defs>
            <filter id="enemyGlow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="curseAura">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feColorMatrix in="blur" type="matrix"
                values="2 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="colored" />
              <feMerge>
                <feMergeNode in="colored" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <g filter="url(#enemyGlow)" stroke={color} strokeLinecap="round" strokeLinejoin="round" fill="none">
            {/* Curse aura / energy rings */}
            <AnimatedEnergyRings color={color} cx={60} cy={60} />

            {/* Head */}
            <circle cx="60" cy="35" r="18" strokeWidth="3" />

            {/* Eyes - menacing */}
            <line x1="52" y1="31" x2="56" y2="35" strokeWidth="2.5" />
            <line x1="56" y1="31" x2="52" y2="35" strokeWidth="2.5" />
            <line x1="64" y1="31" x2="68" y2="35" strokeWidth="2.5" />
            <line x1="68" y1="31" x2="64" y2="35" strokeWidth="2.5" />

            {/* Sinister smile */}
            <path d="M 50 41 Q 60 47 70 41" strokeWidth="2" />

            {/* Neck */}
            <line x1="60" y1="53" x2="60" y2="65" strokeWidth="3" />

            {/* Torso */}
            <line x1="60" y1="65" x2="60" y2="130" strokeWidth="4" />

            {/* Shoulders */}
            <line x1="60" y1="70" x2="20" y2="90" strokeWidth="3" />
            <line x1="60" y1="70" x2="100" y2="90" strokeWidth="3" />

            {/* Arms - dynamic based on state */}
            {enemyState === 'attacking' ? (
              <>
                {/* Attack pose: arms forward */}
                <line x1="20" y1="90" x2="5" y2="120" strokeWidth="2.5" />
                <line x1="100" y1="90" x2="115" y2="60" strokeWidth="2.5" />
                {/* Weapon hand */}
                <circle cx="115" cy="58" r="5" fill={color} fillOpacity="0.8" />
                {/* Slash line */}
                <line x1="110" y1="40" x2="130" y2="80" strokeWidth="3" strokeOpacity="0.6" />
              </>
            ) : (
              <>
                {/* Idle/hurt pose */}
                <line x1="20" y1="90" x2="10" y2="115" strokeWidth="2.5" />
                <line x1="100" y1="90" x2="110" y2="115" strokeWidth="2.5" />
                {/* Hands */}
                <circle cx="10" cy="117" r="4" fill={color} fillOpacity="0.6" />
                <circle cx="110" cy="117" r="4" fill={color} fillOpacity="0.6" />
              </>
            )}

            {/* Hips */}
            <line x1="40" y1="130" x2="80" y2="130" strokeWidth="3" />

            {/* Legs */}
            <line x1="45" y1="130" x2="30" y2="185" strokeWidth="3" />
            <line x1="75" y1="130" x2="90" y2="185" strokeWidth="3" />

            {/* Feet */}
            <line x1="30" y1="185" x2="15" y2="195" strokeWidth="2.5" />
            <line x1="30" y1="185" x2="35" y2="200" strokeWidth="2.5" />
            <line x1="90" y1="185" x2="75" y2="200" strokeWidth="2.5" />
            <line x1="90" y1="185" x2="105" y2="195" strokeWidth="2.5" />

            {/* Cursed energy marks on body */}
            <EnemyCurseMarks color={color} level={enemy.level} />
          </g>
        </svg>

        {/* Enemy level badge */}
        <div
          className="absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center font-display text-xs font-bold"
          style={{ background: color, color: '#000', boxShadow: `0 0 8px ${color}` }}
        >
          {enemy.level}
        </div>
      </motion.div>

      {/* Ground shadow */}
      <motion.div
        className="w-24 h-3 rounded-full mt-1"
        style={{
          background: `radial-gradient(ellipse, ${color}40 0%, transparent 70%)`,
          filter: 'blur(4px)',
        }}
        animate={{ scaleX: enemyState === 'attacking' ? 1.4 : 1 }}
        transition={{ duration: 0.3 }}
      />
    </div>
  );
}

// SVG animated energy rings around enemy head
function AnimatedEnergyRings({ color, cx, cy }) {
  return (
    <>
      <motion.circle
        cx={cx} cy={cy} r="28"
        stroke={color} strokeWidth="0.5" fill="none"
        strokeOpacity="0.4"
        style={{ strokeDasharray: '5 10' }}
        animate={{ rotate: 360 }}
        transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        transformOrigin={`${cx}px ${cy}px`}
      />
      <motion.circle
        cx={cx} cy={cy} r="34"
        stroke={color} strokeWidth="0.5" fill="none"
        strokeOpacity="0.25"
        style={{ strokeDasharray: '3 15' }}
        animate={{ rotate: -360 }}
        transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
        transformOrigin={`${cx}px ${cy}px`}
      />
    </>
  );
}

// Dynamic curse marks based on level
function EnemyCurseMarks({ color, level }) {
  if (level < 2) return null;
  return (
    <g strokeOpacity="0.5" strokeWidth="1.5">
      {level >= 2 && <line x1="48" y1="70" x2="72" y2="80" stroke={color} />}
      {level >= 3 && <line x1="50" y1="80" x2="70" y2="70" stroke={color} />}
      {level >= 4 && <line x1="45" y1="100" x2="75" y2="105" stroke={color} />}
      {level >= 5 && (
        <>
          <line x1="43" y1="110" x2="77" y2="115" stroke={color} />
          <path d="M50 28 Q60 22 70 28" stroke={color} strokeWidth="1" />
        </>
      )}
    </g>
  );
}
