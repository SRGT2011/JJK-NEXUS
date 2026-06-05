import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../stores/useStore';

const TECHNIQUES = [
  {
    id: 'malevolentShrine',
    name: 'MALEVOLENT SHRINE',
    user: 'RYOMEN SUKUNA',
    mode: 'sukuna',
    rank: 'SPECIAL GRADE',
    description: 'Sukuna\'s Domain Expansion. Expands the Shrine, manifesting a giant demonic structure with two mouths that allows his innate technique to activate at 100% efficiency, continuously slashing everything within range.',
    gesture: 'Extend all fingers, curl pinky inward',
    energyCost: 40,
    cooldown: '8s',
    damage: '40-70',
    range: 'DOMAIN',
    color: '#ff0040',
    symbol: '✦',
    effects: ['SLASH TRAILS', 'SHRINE AURA', 'SCREEN SHAKE', 'BLOOD RED TINT'],
  },
  {
    id: 'unlimitedVoid',
    name: 'UNLIMITED VOID',
    user: 'SATORU GOJO',
    mode: 'gojo',
    rank: 'SPECIAL GRADE',
    description: 'Gojo\'s Domain Expansion. Traps targets in the Infinity itself - a space between everything and nothing where infinite information floods the mind, rendering victims incapable of thought or action.',
    gesture: 'Open palm, fingers maximally spread',
    energyCost: 50,
    cooldown: '12s',
    damage: '45-75',
    range: 'DOMAIN',
    color: '#00d4ff',
    symbol: '◈',
    effects: ['INFINITY RINGS', 'SPATIAL DISTORTION', 'BLUE LATTICE', 'VOID PARTICLES'],
  },
  {
    id: 'chimeraShadowGarden',
    name: 'CHIMERA SHADOW GARDEN',
    user: 'MEGUMI FUSHIGURO',
    mode: 'megumi',
    rank: 'GRADE 1',
    description: 'Megumi\'s Domain Expansion. Expands the shadows themselves to create a fluid, ever-shifting territory filled with countless shikigami manifestations waiting within the darkness.',
    gesture: 'Form a claw with all fingers curled',
    energyCost: 35,
    cooldown: '7s',
    damage: '30-55',
    range: 'DOMAIN',
    color: '#8800ff',
    symbol: '⬡',
    effects: ['SHADOW FLOOD', 'SHIKIGAMI ARMY', 'SMOKE PARTICLES', 'DARK AURA'],
  },
  {
    id: 'hollowPurple',
    name: 'HOLLOW PURPLE',
    user: 'SATORU GOJO',
    mode: 'gojo',
    rank: 'SPECIAL GRADE',
    description: 'The convergence of Red and Blue - the imaginary mass created by combining the Limitless techniques. Hollow Purple erases everything in its path from existence.',
    gesture: 'Extend index and middle in V shape',
    energyCost: 60,
    cooldown: '15s',
    damage: '55-90',
    range: 'LONG',
    color: '#cc44ff',
    symbol: '◉',
    effects: ['PURPLE BEAM', 'ERASURE FIELD', 'CONVERGENCE FLASH', 'VOID TRAIL'],
  },
  {
    id: 'blackFlash',
    name: 'BLACK FLASH',
    user: 'MULTIPLE USERS',
    mode: 'all',
    rank: 'GRADE 1',
    description: 'A phenomenon where cursed energy impacts are compressed within 0.000001 seconds of a physical strike, causing spatial distortion. Creates a flash of black-tinted cursed energy that multiplies damage by 2.5.',
    gesture: 'Make a tight fist',
    energyCost: 20,
    cooldown: '3s',
    damage: '20-40 x2.5',
    range: 'CLOSE',
    color: '#ffffff',
    symbol: '⚡',
    effects: ['BLACK FLASH', 'TIME DISTORTION', 'IMPACT WAVE', 'WHITE SCREEN'],
  },
  {
    id: 'maharagaAdaptation',
    name: 'MAHORAGA ADAPTATION',
    user: 'MEGUMI FUSHIGURO',
    mode: 'mahoraga',
    rank: 'SPECIAL GRADE',
    description: 'Eight-Handled Sword Divergent Sila Divine General Mahoraga - the most powerful shikigami of the Ten Shadows Technique. Can adapt to any cursed technique after being hit enough times.',
    gesture: 'Thumbs up with fingers semi-curled',
    energyCost: 45,
    cooldown: '10s',
    damage: '35-65 + ADAPTATION',
    range: 'MEDIUM',
    color: '#ffaa00',
    symbol: '⊛',
    effects: ['GOLDEN WHEEL', 'SACRED RINGS', 'DIVINE SYMBOLS', 'ADAPTATION AURA'],
  },
];

const RANK_COLORS = {
  'SPECIAL GRADE': '#ff0040',
  'GRADE 1': '#ffaa00',
  'GRADE 2': '#00d4ff',
  'SEMI-GRADE 1': '#8800ff',
};

function TechniqueCard({ tech, isSelected, onSelect }) {
  const color = tech.color;
  const rankColor = RANK_COLORS[tech.rank] || '#00d4ff';
  const { cooldowns, cursedEnergy } = useStore();
  const cd = cooldowns[tech.id] || 0;
  const ready = cd === 0 && cursedEnergy >= tech.energyCost;

  return (
    <motion.div
      className="hud-panel p-4 cursor-pointer technique-card relative"
      style={{
        borderColor: isSelected ? color : 'rgba(255,255,255,0.08)',
        boxShadow: isSelected ? `0 0 20px ${color}40` : 'none',
      }}
      onClick={() => onSelect(tech)}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      layout
    >
      {/* Corners */}
      <div className="absolute top-0 left-0 w-3 h-3" style={{ borderTop: `1px solid ${color}`, borderLeft: `1px solid ${color}` }} />
      <div className="absolute top-0 right-0 w-3 h-3" style={{ borderTop: `1px solid ${color}`, borderRight: `1px solid ${color}` }} />
      <div className="absolute bottom-0 left-0 w-3 h-3" style={{ borderBottom: `1px solid ${color}`, borderLeft: `1px solid ${color}` }} />
      <div className="absolute bottom-0 right-0 w-3 h-3" style={{ borderBottom: `1px solid ${color}`, borderRight: `1px solid ${color}` }} />

      {/* Ready indicator */}
      <motion.div
        className="absolute top-2 right-2 w-2 h-2 rounded-full"
        style={{ background: ready ? color : '#333' }}
        animate={ready ? { opacity: [0.5, 1, 0.5] } : { opacity: 0.3 }}
        transition={{ duration: 1, repeat: Infinity }}
      />

      <div className="flex items-start gap-3">
        {/* Symbol */}
        <div
          className="text-4xl flex-shrink-0 flex items-center justify-center w-12 h-12"
          style={{
            color,
            textShadow: `0 0 15px ${color}`,
            background: `${color}10`,
            border: `1px solid ${color}30`,
          }}
        >
          {tech.symbol}
        </div>

        <div className="flex-1 min-w-0">
          {/* Name */}
          <div className="font-display text-sm font-bold tracking-wider truncate" style={{ color }}>
            {tech.name}
          </div>
          {/* User + rank */}
          <div className="flex items-center gap-2 mt-0.5">
            <span className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.4)' }}>{tech.user}</span>
            <span className="font-display" style={{ fontSize: 8, color: rankColor, letterSpacing: '0.1em' }}>// {tech.rank}</span>
          </div>

          {/* Stats row */}
          <div className="flex items-center gap-3 mt-2">
            <div className="flex flex-col">
              <span className="font-mono" style={{ fontSize: 8, color: 'rgba(224,240,255,0.3)' }}>COST</span>
              <span className="font-display text-xs" style={{ color: cursedEnergy >= tech.energyCost ? '#00ff88' : '#ff0040' }}>
                {tech.energyCost} CE
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-mono" style={{ fontSize: 8, color: 'rgba(224,240,255,0.3)' }}>DMG</span>
              <span className="font-display text-xs" style={{ color }}>{tech.damage}</span>
            </div>
            <div className="flex flex-col">
              <span className="font-mono" style={{ fontSize: 8, color: 'rgba(224,240,255,0.3)' }}>CD</span>
              <span className="font-display text-xs" style={{ color: cd > 0 ? '#ffaa00' : '#00ff88' }}>
                {cd > 0 ? `${(cd / 1000).toFixed(1)}s` : tech.cooldown}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-mono" style={{ fontSize: 8, color: 'rgba(224,240,255,0.3)' }}>RANGE</span>
              <span className="font-display text-xs" style={{ color }}>{tech.range}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Cooldown bar */}
      {cd > 0 && (
        <div className="mt-2 w-full h-0.5 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: color, opacity: 0.6 }}
            animate={{ width: `${(cd / (parseFloat(tech.cooldown) * 1000)) * 100}%` }}
          />
        </div>
      )}
    </motion.div>
  );
}

function TechniqueDetail({ tech }) {
  const { activateTechnique, cooldowns, cursedEnergy } = useStore();
  const color = tech.color;
  const cd = cooldowns[tech.id] || 0;
  const canActivate = cd === 0 && cursedEnergy >= tech.energyCost;

  return (
    <motion.div
      className="hud-panel p-6 h-full flex flex-col gap-5"
      style={{ borderColor: color }}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      key={tech.id}
    >
      {/* Header */}
      <div className="flex items-center gap-4">
        <div
          className="text-6xl w-20 h-20 flex items-center justify-center"
          style={{
            color, textShadow: `0 0 30px ${color}`,
            background: `${color}10`,
            border: `1px solid ${color}40`,
          }}
        >
          {tech.symbol}
        </div>
        <div>
          <div className="font-display text-2xl font-black tracking-widest" style={{ color, textShadow: `0 0 15px ${color}` }}>
            {tech.name}
          </div>
          <div className="font-mono text-sm mt-1" style={{ color: 'rgba(224,240,255,0.5)' }}>
            USER: {tech.user}
          </div>
          <div className="font-display text-xs mt-1" style={{ color: RANK_COLORS[tech.rank] || color }}>
            {tech.rank}
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="flex flex-col gap-1">
        <span className="font-display text-xs tracking-widest" style={{ color: 'rgba(224,240,255,0.3)' }}>
          TECHNIQUE ANALYSIS
        </span>
        <p className="font-body text-sm leading-relaxed" style={{ color: 'rgba(224,240,255,0.7)' }}>
          {tech.description}
        </p>
      </div>

      {/* Gesture */}
      <div className="hud-panel p-3" style={{ borderColor: `${color}40` }}>
        <div className="font-display text-xs tracking-widest mb-1" style={{ color: 'rgba(224,240,255,0.3)' }}>
          ACTIVATION GESTURE
        </div>
        <div className="font-mono text-sm" style={{ color }}>
          ▶ {tech.gesture}
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'ENERGY COST', value: `${tech.energyCost} CE` },
          { label: 'DAMAGE RANGE', value: tech.damage },
          { label: 'COOLDOWN', value: tech.cooldown },
          { label: 'EFFECTIVE RANGE', value: tech.range },
        ].map(({ label, value }) => (
          <div key={label} className="hud-panel p-2" style={{ borderColor: `${color}20` }}>
            <div className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.3)' }}>{label}</div>
            <div className="font-display text-sm mt-0.5" style={{ color }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Effects */}
      <div className="flex flex-col gap-2">
        <span className="font-display text-xs tracking-widest" style={{ color: 'rgba(224,240,255,0.3)' }}>
          VISUAL EFFECTS
        </span>
        <div className="flex flex-wrap gap-1.5">
          {tech.effects.map((effect) => (
            <span
              key={effect}
              className="font-mono px-2 py-0.5"
              style={{ fontSize: 9, color, background: `${color}15`, border: `1px solid ${color}30` }}
            >
              {effect}
            </span>
          ))}
        </div>
      </div>

      {/* Activate button */}
      <motion.button
        className="mt-auto w-full py-3 font-display text-sm tracking-widest font-bold cursor-pointer"
        style={{
          background: canActivate ? `${color}20` : 'rgba(255,255,255,0.05)',
          border: `1px solid ${canActivate ? color : 'rgba(255,255,255,0.1)'}`,
          color: canActivate ? color : 'rgba(224,240,255,0.3)',
          boxShadow: canActivate ? `0 0 15px ${color}30` : 'none',
        }}
        whileHover={canActivate ? { scale: 1.02, boxShadow: `0 0 25px ${color}50` } : {}}
        whileTap={canActivate ? { scale: 0.98 } : {}}
        onClick={() => canActivate && activateTechnique(tech.id)}
        disabled={!canActivate}
      >
        {cd > 0 ? `COOLDOWN ${(cd / 1000).toFixed(1)}s` :
         cursedEnergy < tech.energyCost ? `INSUFFICIENT ENERGY` :
         `ACTIVATE ${tech.name}`}
      </motion.button>
    </motion.div>
  );
}

export default function TechniqueLibrary() {
  const [selected, setSelected] = useState(TECHNIQUES[0]);
  const [filter, setFilter] = useState('all');

  const modes = ['all', 'sukuna', 'gojo', 'megumi', 'mahoraga'];
  const modeColors = {
    sukuna: '#ff0040', gojo: '#00d4ff', megumi: '#8800ff', mahoraga: '#ffaa00', all: '#00ff88',
  };

  const filtered = filter === 'all' ? TECHNIQUES : TECHNIQUES.filter((t) => t.mode === filter || t.mode === 'all');

  return (
    <div className="w-full h-full flex flex-col gap-4 p-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="font-display text-2xl font-black tracking-widest" style={{ color: '#00d4ff', textShadow: '0 0 15px #00d4ff' }}>
            TECHNIQUE LIBRARY
          </div>
          <span className="font-mono text-xs" style={{ color: 'rgba(224,240,255,0.3)' }}>
            {TECHNIQUES.length} REGISTERED
          </span>
        </div>

        {/* Mode filter */}
        <div className="flex gap-1">
          {modes.map((m) => (
            <button
              key={m}
              onClick={() => setFilter(m)}
              className="px-3 py-1 font-display cursor-pointer"
              style={{
                fontSize: 10,
                letterSpacing: '0.1em',
                color: filter === m ? modeColors[m] : 'rgba(224,240,255,0.3)',
                background: filter === m ? `${modeColors[m]}15` : 'transparent',
                border: `1px solid ${filter === m ? modeColors[m] : 'rgba(255,255,255,0.08)'}`,
              }}
            >
              {m.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex gap-4 flex-1 overflow-hidden">
        {/* Left: technique list */}
        <div className="w-96 flex-shrink-0 flex flex-col gap-2 overflow-y-auto pr-1">
          <AnimatePresence mode="popLayout">
            {filtered.map((tech, i) => (
              <motion.div
                key={tech.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: i * 0.05 }}
              >
                <TechniqueCard
                  tech={tech}
                  isSelected={selected?.id === tech.id}
                  onSelect={setSelected}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Right: detail panel */}
        <div className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            {selected && <TechniqueDetail key={selected.id} tech={selected} />}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
