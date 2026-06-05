import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../stores/useStore';
import { signInWithGoogle, signOutUser } from '../../firebase/config';

const modeColors = {
  sukuna: '#ff0040', gojo: '#00d4ff', megumi: '#8800ff', mahoraga: '#ffaa00',
};

const RANKS = [
  { name: 'Grade 4', minXP: 0, color: '#888888' },
  { name: 'Grade 3', minXP: 500, color: '#aaaaaa' },
  { name: 'Grade 2', minXP: 1500, color: '#00ff88' },
  { name: 'Semi-Grade 1', minXP: 3000, color: '#00d4ff' },
  { name: 'Grade 1', minXP: 6000, color: '#ffaa00' },
  { name: 'Special Grade', minXP: 12000, color: '#ff0040' },
];

function getRank(xp) {
  let current = RANKS[0];
  let next = RANKS[1];
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (xp >= RANKS[i].minXP) {
      current = RANKS[i];
      next = RANKS[i + 1] || null;
      break;
    }
  }
  return { current, next };
}

function XPBar({ xp }) {
  const { current, next } = getRank(xp);
  const progress = next
    ? ((xp - current.minXP) / (next.minXP - current.minXP)) * 100
    : 100;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="font-display text-xs tracking-widest" style={{ color: current.color }}>
          {current.name}
        </span>
        {next && (
          <span className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.4)' }}>
            {xp} / {next.minXP} XP → {next.name}
          </span>
        )}
      </div>
      <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full relative overflow-hidden"
          style={{ background: `linear-gradient(90deg, ${current.color}, ${next?.color || current.color})`, width: `${progress}%` }}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
        >
          <motion.div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)' }}
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          />
        </motion.div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color, icon }) {
  return (
    <motion.div
      className="hud-panel p-3 flex flex-col gap-1"
      style={{ borderColor: `${color}30` }}
      whileHover={{ borderColor: color, boxShadow: `0 0 10px ${color}20` }}
    >
      <div className="flex items-center gap-1">
        <span style={{ color, fontSize: 14 }}>{icon}</span>
        <span className="font-mono" style={{ fontSize: 8, color: 'rgba(224,240,255,0.3)', letterSpacing: '0.1em' }}>{label}</span>
      </div>
      <div className="font-display text-xl font-black" style={{ color, textShadow: `0 0 8px ${color}` }}>
        {value}
      </div>
    </motion.div>
  );
}

function AvatarEditor({ mode, onModeChange }) {
  const modes = [
    { id: 'gojo', symbol: '◈', name: 'GOJO', color: '#00d4ff' },
    { id: 'sukuna', symbol: '✦', name: 'SUKUNA', color: '#ff0040' },
    { id: 'megumi', symbol: '⬡', name: 'MEGUMI', color: '#8800ff' },
    { id: 'mahoraga', symbol: '⊛', name: 'MAHORAGA', color: '#ffaa00' },
  ];
  const currentColor = modeColors[mode] || '#00d4ff';

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Main avatar display */}
      <motion.div
        className="relative w-32 h-32 flex items-center justify-center"
        style={{
          background: `radial-gradient(ellipse, ${currentColor}20 0%, transparent 70%)`,
          border: `2px solid ${currentColor}40`,
        }}
      >
        {/* Rotating ring */}
        <motion.div
          className="absolute inset-2 rounded-full"
          style={{ border: `1px dashed ${currentColor}60` }}
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute inset-4 rounded-full"
          style={{ border: `1px dashed ${currentColor}30` }}
          animate={{ rotate: -360 }}
          transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
        />

        {/* Symbol */}
        <span
          className="font-display text-5xl"
          style={{ color: currentColor, textShadow: `0 0 20px ${currentColor}, 0 0 40px ${currentColor}` }}
        >
          {modes.find((m) => m.id === mode)?.symbol || '◈'}
        </span>
      </motion.div>

      {/* Mode selection */}
      <div className="flex gap-2">
        {modes.map((m) => (
          <motion.button
            key={m.id}
            onClick={() => onModeChange(m.id)}
            className="flex flex-col items-center gap-1 px-3 py-2 hud-panel cursor-pointer"
            style={{ borderColor: mode === m.id ? m.color : 'rgba(255,255,255,0.08)' }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
          >
            <span style={{ color: m.color, fontSize: 18, textShadow: mode === m.id ? `0 0 10px ${m.color}` : 'none' }}>
              {m.symbol}
            </span>
            <span className="font-display" style={{ fontSize: 8, color: mode === m.id ? m.color : 'rgba(224,240,255,0.3)', letterSpacing: '0.1em' }}>
              {m.name}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

function TechniqueHistory() {
  const { activeMode } = useStore();
  const color = modeColors[activeMode] || '#00d4ff';

  const history = [
    { technique: 'Unlimited Void', time: '2m ago', damage: 67, accuracy: 94 },
    { technique: 'Black Flash', time: '5m ago', damage: 48, accuracy: 88 },
    { technique: 'Hollow Purple', time: '12m ago', damage: 89, accuracy: 96 },
    { technique: 'Unlimited Void', time: '18m ago', damage: 71, accuracy: 91 },
    { technique: 'Black Flash', time: '24m ago', damage: 52, accuracy: 85 },
  ];

  return (
    <div className="flex flex-col gap-2">
      <div className="font-display text-xs tracking-widest" style={{ color: 'rgba(224,240,255,0.3)' }}>
        RECENT TECHNIQUE ACTIVATIONS
      </div>
      {history.map((h, i) => (
        <motion.div
          key={i}
          className="hud-panel p-2 flex items-center gap-3"
          style={{ borderColor: `${color}20` }}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}
        >
          <div className="font-display text-xs tracking-wide flex-1" style={{ color }}>
            {h.technique.toUpperCase()}
          </div>
          <div className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.4)' }}>{h.time}</div>
          <div className="font-display text-xs" style={{ color: '#ff0040' }}>-{h.damage} DMG</div>
          <div className="font-display text-xs" style={{ color: '#00ff88' }}>{h.accuracy}%</div>
        </motion.div>
      ))}
    </div>
  );
}

export default function Profile() {
  const { user, profile, activeMode, setMode, setUser, updateProfile } = useStore();
  const color = modeColors[activeMode] || '#00d4ff';
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(profile.name);
  const { current: rankData } = getRank(profile.xp);

  const handleSignIn = async () => {
    const { user: u, error } = await signInWithGoogle();
    if (u) {
      setUser(u);
      updateProfile({ name: u.displayName || 'SORCERER' });
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setUser(null);
  };

  const handleSaveName = () => {
    updateProfile({ name: editName });
    setIsEditing(false);
  };

  return (
    <div className="w-full h-full flex flex-col gap-4 p-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between flex-shrink-0">
        <div className="font-display text-2xl font-black tracking-widest" style={{ color: '#00d4ff', textShadow: '0 0 15px #00d4ff' }}>
          SORCERER PROFILE
        </div>
        {user ? (
          <motion.button
            className="hud-panel px-3 py-1.5 font-display text-xs tracking-widest cursor-pointer"
            style={{ borderColor: '#ff004040', color: '#ff0040' }}
            whileHover={{ borderColor: '#ff0040', boxShadow: '0 0 10px rgba(255,0,64,0.3)' }}
            onClick={handleSignOut}
          >
            SIGN OUT
          </motion.button>
        ) : (
          <motion.button
            className="hud-panel px-3 py-1.5 font-display text-xs tracking-widest cursor-pointer"
            style={{ borderColor: color, color }}
            whileHover={{ boxShadow: `0 0 15px ${color}40` }}
            onClick={handleSignIn}
          >
            SIGN IN WITH GOOGLE
          </motion.button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto flex flex-col gap-4 pr-1">
        {/* Profile card */}
        <div className="hud-panel p-6" style={{ borderColor: `${color}40` }}>
          <div className="flex gap-6 items-start">
            {/* Avatar + mode */}
            <AvatarEditor mode={activeMode} onModeChange={setMode} />

            {/* Identity */}
            <div className="flex-1 flex flex-col gap-4">
              {/* Name */}
              <div className="flex items-center gap-3">
                {isEditing ? (
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value.toUpperCase())}
                      className="font-display text-2xl font-black tracking-wider bg-transparent outline-none flex-1"
                      style={{ color, borderBottom: `1px solid ${color}`, paddingBottom: 2 }}
                      maxLength={16}
                      autoFocus
                    />
                    <button onClick={handleSaveName}
                      className="font-display text-xs px-2 py-1 cursor-pointer"
                      style={{ color: '#00ff88', border: '1px solid #00ff8840' }}>SAVE</button>
                    <button onClick={() => setIsEditing(false)}
                      className="font-display text-xs px-2 py-1 cursor-pointer"
                      style={{ color: '#ff0040', border: '1px solid #ff004040' }}>CANCEL</button>
                  </div>
                ) : (
                  <>
                    <div className="font-display text-2xl font-black tracking-wider" style={{ color, textShadow: `0 0 15px ${color}` }}>
                      {profile.name}
                    </div>
                    <button
                      onClick={() => setIsEditing(true)}
                      className="font-mono cursor-pointer opacity-40 hover:opacity-100 transition-opacity"
                      style={{ fontSize: 10, color }}
                    >
                      [EDIT]
                    </button>
                  </>
                )}
              </div>

              {/* Rank */}
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold" style={{ color: rankData.color, textShadow: `0 0 8px ${rankData.color}` }}>
                  {rankData.name}
                </span>
                <span className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.3)' }}>
                  // LEVEL {Math.floor(profile.xp / 100) + 1}
                </span>
              </div>

              {/* XP bar */}
              <XPBar xp={profile.xp} />

              {/* User status */}
              <div className="flex items-center gap-2">
                <motion.div
                  className="w-2 h-2 rounded-full"
                  style={{ background: user ? '#00ff88' : '#ffaa00' }}
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <span className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.4)' }}>
                  {user ? `AUTHENTICATED // ${user.email}` : 'ANONYMOUS SORCERER'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-4 gap-3">
          <StatCard label="TOTAL ACTIVATIONS" value={profile.totalActivations.toLocaleString()} color={color} icon="⚡" />
          <StatCard label="BEST ACCURACY" value={`${profile.bestAccuracy}%`} color="#00ff88" icon="◎" />
          <StatCard label="TRAINING STREAK" value={`${profile.trainingStreak}d`} color="#ffaa00" icon="🔥" />
          <StatCard label="TOTAL XP" value={profile.xp.toLocaleString()} color="#cc44ff" icon="✦" />
        </div>

        {/* Technique breakdown */}
        <div className="hud-panel p-4" style={{ borderColor: `${color}30` }}>
          <div className="font-display text-xs tracking-widest mb-3" style={{ color: 'rgba(224,240,255,0.4)' }}>
            TECHNIQUE MASTERY
          </div>
          <div className="flex flex-col gap-2">
            {[
              { name: 'UNLIMITED VOID', progress: 78, color: '#00d4ff' },
              { name: 'BLACK FLASH', progress: 65, color: '#ffffff' },
              { name: 'HOLLOW PURPLE', progress: 45, color: '#cc44ff' },
              { name: 'MALEVOLENT SHRINE', progress: 32, color: '#ff0040' },
              { name: 'CHIMERA SHADOW', progress: 20, color: '#8800ff' },
              { name: 'MAHORAGA ADAPT', progress: 10, color: '#ffaa00' },
            ].map((tech) => (
              <div key={tech.name} className="flex items-center gap-3">
                <span className="font-mono w-44 text-right" style={{ fontSize: 9, color: 'rgba(224,240,255,0.4)' }}>
                  {tech.name}
                </span>
                <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: tech.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${tech.progress}%` }}
                    transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
                  />
                </div>
                <span className="font-mono w-8" style={{ fontSize: 9, color: tech.color }}>{tech.progress}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* History */}
        <TechniqueHistory />
      </div>
    </div>
  );
}
