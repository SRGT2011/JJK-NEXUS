import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../stores/useStore';

const ENEMY_AURAS = {
  'CURSE SPIRIT α': { color: '#ff3366', symbol: 'α', auraText: 'CURSED SPIRIT' },
  'SPECIAL GRADE':   { color: '#ff6600', symbol: 'S', auraText: 'SPECIAL GRADE CURSE' },
  'FINGER BEARER':   { color: '#cc00ff', symbol: 'F', auraText: 'FINGER BEARER' },
  'MAHITO':          { color: '#0066ff', symbol: 'M', auraText: 'TRANSFIGURATION ACTIVE' },
  'HANAMI':          { color: '#00aa44', symbol: 'H', auraText: 'PLANT DOMAIN' },
  'JOGO':            { color: '#ff4400', symbol: 'J', auraText: 'VOLCANO DOMAIN' },
  'DAGON':           { color: '#004488', symbol: 'D', auraText: 'HORIZON OF CAPTIVATING SKANDHA' },
  'PSEUDO-GETO':     { color: '#9900ff', symbol: 'G', auraText: 'UZUMAKI ACTIVE' },
};

export default function EnemyHealthBar() {
  const { enemy, activeMode } = useStore();
  const modeColors = { sukuna: '#ff0040', gojo: '#00d4ff', megumi: '#8800ff', mahoraga: '#ffaa00' };
  const modeColor = modeColors[activeMode] || '#00d4ff';

  const aura = ENEMY_AURAS[enemy.name] || { color: '#ff3366', symbol: '?', auraText: 'UNKNOWN CURSE' };
  const hpPct = enemy.hp / enemy.maxHp;
  const hpColor = hpPct > 0.5 ? aura.color : hpPct > 0.25 ? '#ffaa00' : '#ff0040';
  const isDead = enemy.state === 'dead';

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {/* Enemy name header */}
      <div className="flex items-center gap-2">
        {/* Avatar */}
        <motion.div
          className="w-8 h-8 flex items-center justify-center font-display font-black text-sm flex-shrink-0"
          style={{
            background: `${aura.color}20`,
            border: `1px solid ${aura.color}60`,
            color: aura.color,
            textShadow: `0 0 8px ${aura.color}`,
          }}
          animate={enemy.state === 'attacking' ? {
            scale: [1, 1.15, 1],
            borderColor: [`${aura.color}60`, aura.color, `${aura.color}60`],
          } : {}}
          transition={{ duration: 0.4 }}
        >
          {aura.symbol}
        </motion.div>

        {/* Name + aura */}
        <div className="flex flex-col flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="font-display text-sm tracking-wider truncate"
              style={{ color: aura.color, textShadow: `0 0 8px ${aura.color}` }}
            >
              {enemy.name}
            </span>
            <span
              className="font-display flex-shrink-0"
              style={{ fontSize: 8, color: aura.color, border: `1px solid ${aura.color}40`, padding: '0 4px', letterSpacing: '0.1em' }}
            >
              LVL {enemy.level}
            </span>
          </div>
          <motion.span
            className="font-mono"
            style={{ fontSize: 8, color: `${aura.color}70`, letterSpacing: '0.15em' }}
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {isDead ? 'DEFEATED' : aura.auraText}
          </motion.span>
        </div>

        {/* HP numbers */}
        <div className="flex flex-col items-end flex-shrink-0">
          <AnimatePresence mode="wait">
            <motion.span
              key={enemy.hp}
              className="font-display text-sm font-bold"
              style={{ color: hpColor }}
              initial={{ scale: 1.3, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.2 }}
            >
              {Math.max(0, enemy.hp)}
            </motion.span>
          </AnimatePresence>
          <span className="font-mono" style={{ fontSize: 8, color: 'rgba(224,240,255,0.3)' }}>
            / {enemy.maxHp}
          </span>
        </div>
      </div>

      {/* HP bar */}
      <div
        className="w-full h-3 rounded-full overflow-hidden relative"
        style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.06)' }}
      >
        {/* Base HP fill */}
        <motion.div
          className="absolute left-0 top-0 h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${hpColor}cc, ${hpColor})` }}
          animate={{ width: `${hpPct * 100}%` }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        />

        {/* Shine */}
        <motion.div
          className="absolute left-0 top-0 h-full"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)',
            width: '40%',
          }}
          animate={{ x: ['-50%', '300%'] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'linear', repeatDelay: 1 }}
        />

        {/* HP segments */}
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            className="absolute top-0 h-full w-px"
            style={{ left: `${(i + 1) * 10}%`, background: 'rgba(0,0,0,0.4)' }}
          />
        ))}
      </div>

      {/* State indicator */}
      <AnimatePresence>
        {(enemy.state === 'attacking' || enemy.state === 'windup') && (
          <motion.div
            className="font-display text-xs tracking-widest text-center"
            style={{
              color: '#ffaa00',
              textShadow: '0 0 8px #ffaa00',
              letterSpacing: '0.2em',
            }}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: [1, 0.5, 1], y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, opacity: { repeat: Infinity, duration: 0.3 } }}
          >
            {enemy.state === 'windup' ? '⚠ CHARGING ATTACK' : '⚔ ATTACKING'}
          </motion.div>
        )}
        {isDead && (
          <motion.div
            className="font-display text-xs tracking-widest text-center"
            style={{ color: '#00ff88', textShadow: '0 0 8px #00ff88', letterSpacing: '0.2em' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            ✓ CURSE ELIMINATED
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
