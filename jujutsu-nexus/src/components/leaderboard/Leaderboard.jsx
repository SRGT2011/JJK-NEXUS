import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../stores/useStore';

const modeColors = {
  sukuna: '#ff0040', gojo: '#00d4ff', megumi: '#8800ff', mahoraga: '#ffaa00',
};

const LEADERBOARD_DATA = {
  totalActivations: [
    { rank: 1, name: 'GOJO_MAIN', score: 28470, mode: 'gojo', rank_title: 'Special Grade', streak: 14, change: 0 },
    { rank: 2, name: 'SUKUNA_REX', score: 21030, mode: 'sukuna', rank_title: 'Grade 1', streak: 8, change: 1 },
    { rank: 3, name: 'SHADOW_FUSHI', score: 18920, mode: 'megumi', rank_title: 'Grade 1', streak: 21, change: -1 },
    { rank: 4, name: 'DIVINE_GENERAL', score: 16540, mode: 'mahoraga', rank_title: 'Grade 2', streak: 5, change: 0 },
    { rank: 5, name: 'CURSED_WARD', score: 12030, mode: 'gojo', rank_title: 'Grade 2', streak: 3, change: 2 },
    { rank: 6, name: 'VOID_WALKER', score: 9870, mode: 'gojo', rank_title: 'Semi-Grade 1', streak: 7, change: -1 },
    { rank: 7, name: 'BLACK_FLASH_PRO', score: 8540, mode: 'sukuna', rank_title: 'Grade 2', streak: 4, change: 1 },
    { rank: 8, name: 'FINGER_BEARER', score: 7230, mode: 'sukuna', rank_title: 'Grade 3', streak: 2, change: 0 },
    { rank: 9, name: 'PHANTOM_FIST', score: 6890, mode: 'megumi', rank_title: 'Grade 3', streak: 0, change: -2 },
    { rank: 10, name: 'YUJI_CLONE', score: 5670, mode: 'sukuna', rank_title: 'Grade 4', streak: 1, change: 3 },
  ],
  accuracy: [
    { rank: 1, name: 'GOJO_MAIN', score: 99.2, mode: 'gojo', rank_title: 'Special Grade', streak: 14, change: 0 },
    { rank: 2, name: 'VOID_WALKER', score: 97.8, mode: 'gojo', rank_title: 'Semi-Grade 1', streak: 7, change: 4 },
    { rank: 3, name: 'SHADOW_FUSHI', score: 96.4, mode: 'megumi', rank_title: 'Grade 1', streak: 21, change: 1 },
    { rank: 4, name: 'SUKUNA_REX', score: 95.1, mode: 'sukuna', rank_title: 'Grade 1', streak: 8, change: -2 },
    { rank: 5, name: 'CURSED_WARD', score: 93.7, mode: 'gojo', rank_title: 'Grade 2', streak: 3, change: 0 },
    { rank: 6, name: 'DIVINE_GENERAL', score: 92.3, mode: 'mahoraga', rank_title: 'Grade 2', streak: 5, change: -1 },
    { rank: 7, name: 'BLACK_FLASH_PRO', score: 91.0, mode: 'sukuna', rank_title: 'Grade 2', streak: 4, change: 2 },
    { rank: 8, name: 'PHANTOM_FIST', score: 89.5, mode: 'megumi', rank_title: 'Grade 3', streak: 0, change: 1 },
    { rank: 9, name: 'YUJI_CLONE', score: 87.2, mode: 'sukuna', rank_title: 'Grade 4', streak: 1, change: -3 },
    { rank: 10, name: 'FINGER_BEARER', score: 85.9, mode: 'sukuna', rank_title: 'Grade 3', streak: 2, change: 0 },
  ],
  streak: [
    { rank: 1, name: 'SHADOW_FUSHI', score: 21, mode: 'megumi', rank_title: 'Grade 1', streak: 21, change: 2 },
    { rank: 2, name: 'GOJO_MAIN', score: 14, mode: 'gojo', rank_title: 'Special Grade', streak: 14, change: 0 },
    { rank: 3, name: 'SUKUNA_REX', score: 8, mode: 'sukuna', rank_title: 'Grade 1', streak: 8, change: 1 },
    { rank: 4, name: 'VOID_WALKER', score: 7, mode: 'gojo', rank_title: 'Semi-Grade 1', streak: 7, change: -1 },
    { rank: 5, name: 'DIVINE_GENERAL', score: 5, mode: 'mahoraga', rank_title: 'Grade 2', streak: 5, change: 0 },
    { rank: 6, name: 'BLACK_FLASH_PRO', score: 4, mode: 'sukuna', rank_title: 'Grade 2', streak: 4, change: 0 },
    { rank: 7, name: 'CURSED_WARD', score: 3, mode: 'gojo', rank_title: 'Grade 2', streak: 3, change: -2 },
    { rank: 8, name: 'FINGER_BEARER', score: 2, mode: 'sukuna', rank_title: 'Grade 3', streak: 2, change: 0 },
    { rank: 9, name: 'YUJI_CLONE', score: 1, mode: 'sukuna', rank_title: 'Grade 4', streak: 1, change: 0 },
    { rank: 10, name: 'PHANTOM_FIST', score: 0, mode: 'megumi', rank_title: 'Grade 3', streak: 0, change: -4 },
  ],
};

const FILTER_LABELS = {
  totalActivations: 'ACTIVATIONS',
  accuracy: 'ACCURACY',
  streak: 'STREAK',
};

const RANK_DECORATIONS = {
  1: { symbol: '⚔', bg: 'linear-gradient(135deg, #ffaa0030, #ff880010)', border: '#ffaa00' },
  2: { symbol: '◈', bg: 'linear-gradient(135deg, #aaaaaa20, transparent)', border: '#aaaaaa' },
  3: { symbol: '✦', bg: 'linear-gradient(135deg, #cd7f3220, transparent)', border: '#cd7f32' },
};

function TopThreePodium({ entries, filter }) {
  const top3 = entries.slice(0, 3);
  const order = [1, 0, 2]; // Silver, Gold, Bronze podium order

  return (
    <div className="flex items-end justify-center gap-4 py-6">
      {order.map((idx) => {
        const entry = top3[idx];
        if (!entry) return null;
        const color = modeColors[entry.mode] || '#00d4ff';
        const deco = RANK_DECORATIONS[entry.rank];
        const heights = [140, 180, 110];
        const podiumH = heights[idx];

        return (
          <motion.div
            key={entry.rank}
            className="flex flex-col items-center gap-2"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: idx * 0.15, duration: 0.5, ease: 'easeOut' }}
          >
            {/* Player card */}
            <div
              className="hud-panel p-3 flex flex-col items-center gap-1 w-32"
              style={{ borderColor: deco?.border || color, background: deco?.bg }}
            >
              <div className="text-2xl" style={{ color, textShadow: `0 0 15px ${color}` }}>
                {entry.name.slice(0, 1)}
              </div>
              <div className="font-display text-xs tracking-wider text-center" style={{ color }}>
                {entry.name}
              </div>
              <div className="font-mono" style={{ fontSize: 8, color: 'rgba(224,240,255,0.4)' }}>
                {entry.rank_title}
              </div>
              <div className="font-display text-lg font-black" style={{ color, textShadow: `0 0 10px ${color}` }}>
                {filter === 'accuracy' ? `${entry.score}%` :
                 filter === 'streak' ? `${entry.score}d` :
                 entry.score.toLocaleString()}
              </div>
            </div>

            {/* Rank symbol */}
            <div className="font-display text-xl" style={{ color: deco?.border || color, textShadow: `0 0 10px ${deco?.border || color}` }}>
              {deco?.symbol || '◉'}
            </div>

            {/* Podium */}
            <motion.div
              className="w-32 flex items-center justify-center"
              style={{
                height: podiumH,
                background: `linear-gradient(to top, ${color}30, ${color}10)`,
                border: `1px solid ${color}40`,
                borderBottom: 'none',
              }}
              initial={{ height: 0 }}
              animate={{ height: podiumH }}
              transition={{ delay: idx * 0.15 + 0.3, duration: 0.6, ease: 'easeOut' }}
            >
              <span className="font-display text-4xl font-black" style={{ color: `${color}50` }}>
                #{entry.rank}
              </span>
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
}

function LeaderboardRow({ entry, filter, index }) {
  const color = modeColors[entry.mode] || '#00d4ff';
  const changeColor = entry.change > 0 ? '#00ff88' : entry.change < 0 ? '#ff0040' : 'rgba(224,240,255,0.3)';

  return (
    <motion.div
      className="hud-panel p-3 flex items-center gap-3"
      style={{ borderColor: `${color}20` }}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04 }}
      whileHover={{ borderColor: `${color}60`, boxShadow: `0 0 10px ${color}20` }}
    >
      {/* Rank */}
      <div className="font-display text-lg font-black w-8 text-center" style={{ color: 'rgba(224,240,255,0.3)' }}>
        {entry.rank}
      </div>

      {/* Change indicator */}
      <div className="w-6 text-center font-mono" style={{ fontSize: 10, color: changeColor }}>
        {entry.change > 0 ? `▲${entry.change}` : entry.change < 0 ? `▼${Math.abs(entry.change)}` : '—'}
      </div>

      {/* Avatar letter */}
      <div
        className="w-8 h-8 flex items-center justify-center font-display font-black text-sm flex-shrink-0"
        style={{ background: `${color}15`, border: `1px solid ${color}40`, color }}
      >
        {entry.name[0]}
      </div>

      {/* Name + rank */}
      <div className="flex-1 min-w-0">
        <div className="font-display text-sm tracking-wide truncate" style={{ color }}>{entry.name}</div>
        <div className="font-mono" style={{ fontSize: 8, color: 'rgba(224,240,255,0.3)' }}>
          {entry.rank_title} // {entry.mode.toUpperCase()} // STREAK {entry.streak}d
        </div>
      </div>

      {/* Score */}
      <div className="font-display text-lg font-bold text-right" style={{ color, textShadow: `0 0 8px ${color}` }}>
        {filter === 'accuracy' ? `${entry.score}%` :
         filter === 'streak' ? `${entry.score}d` :
         entry.score.toLocaleString()}
      </div>
    </motion.div>
  );
}

export default function Leaderboard() {
  const [filter, setFilter] = useState('totalActivations');
  const [showPodium, setShowPodium] = useState(true);
  const { activeMode } = useStore();
  const color = modeColors[activeMode] || '#00d4ff';
  const entries = LEADERBOARD_DATA[filter] || [];

  return (
    <div className="w-full h-full flex flex-col gap-4 p-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="font-display text-2xl font-black tracking-widest" style={{ color: '#ffaa00', textShadow: '0 0 15px #ffaa00' }}>
            LEADERBOARD
          </div>
          <span className="font-mono text-xs" style={{ color: 'rgba(224,240,255,0.3)' }}>
            GLOBAL RANKINGS // SEASON 1
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Podium toggle */}
          <button
            onClick={() => setShowPodium(!showPodium)}
            className="px-3 py-1 font-display cursor-pointer"
            style={{
              fontSize: 9, letterSpacing: '0.1em',
              color: showPodium ? '#ffaa00' : 'rgba(224,240,255,0.3)',
              border: `1px solid ${showPodium ? '#ffaa00' : 'rgba(255,255,255,0.08)'}`,
            }}
          >
            PODIUM
          </button>

          {/* Filter buttons */}
          {Object.entries(FILTER_LABELS).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className="px-3 py-1 font-display cursor-pointer"
              style={{
                fontSize: 9, letterSpacing: '0.1em',
                color: filter === key ? color : 'rgba(224,240,255,0.3)',
                background: filter === key ? `${color}15` : 'transparent',
                border: `1px solid ${filter === key ? color : 'rgba(255,255,255,0.08)'}`,
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col gap-4">
        {/* Podium */}
        <AnimatePresence>
          {showPodium && (
            <motion.div
              className="hud-panel overflow-hidden flex-shrink-0"
              style={{ borderColor: '#ffaa0040' }}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <TopThreePodium entries={entries} filter={filter} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Full list */}
        <div className="flex-1 overflow-y-auto flex flex-col gap-1.5 pr-1">
          <div className="flex items-center gap-3 px-3 mb-1">
            <span className="font-mono w-8" style={{ fontSize: 9, color: 'rgba(224,240,255,0.2)' }}>RANK</span>
            <span className="font-mono w-6" style={{ fontSize: 9, color: 'rgba(224,240,255,0.2)' }}>CHG</span>
            <span className="font-mono w-8" style={{ fontSize: 9, color: 'rgba(224,240,255,0.2)' }}></span>
            <span className="font-mono flex-1" style={{ fontSize: 9, color: 'rgba(224,240,255,0.2)' }}>SORCERER</span>
            <span className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.2)' }}>
              {FILTER_LABELS[filter]}
            </span>
          </div>
          <AnimatePresence mode="popLayout">
            {entries.map((entry, i) => (
              <LeaderboardRow key={`${filter}-${entry.rank}`} entry={entry} filter={filter} index={i} />
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
