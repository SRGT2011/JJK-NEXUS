import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../stores/useStore';

// Corner decorations component
function HudCorners({ color }) {
  return (
    <>
      <div className="hud-corner hud-corner-tl" style={{ borderColor: color }} />
      <div className="hud-corner hud-corner-tr" style={{ borderColor: color }} />
      <div className="hud-corner hud-corner-bl" style={{ borderColor: color }} />
      <div className="hud-corner hud-corner-br" style={{ borderColor: color }} />
    </>
  );
}

// FPS Counter
function FPSCounter({ fps }) {
  const color = fps >= 55 ? '#00ff88' : fps >= 30 ? '#ffaa00' : '#ff0040';
  return (
    <div className="flex items-center gap-1">
      <span className="font-mono text-xs" style={{ color: 'rgba(224,240,255,0.4)' }}>FPS</span>
      <span className="font-display text-sm font-bold" style={{ color, textShadow: `0 0 8px ${color}` }}>
        {fps}
      </span>
    </div>
  );
}

// Energy Meter
function EnergyMeter({ energy, maxEnergy, mode }) {
  const pct = energy / maxEnergy;
  const modeColors = {
    sukuna: '#ff0040',
    gojo: '#00d4ff',
    megumi: '#8800ff',
    mahoraga: '#ffaa00',
  };
  const color = modeColors[mode] || '#00d4ff';
  const segments = 20;
  const filled = Math.round(pct * segments);

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="font-display text-xs tracking-widest" style={{ color: 'rgba(224,240,255,0.5)' }}>
          CURSED ENERGY
        </span>
        <span className="font-mono text-xs" style={{ color }}>
          {Math.round(energy)}/{maxEnergy}
        </span>
      </div>
      <div className="flex gap-0.5 items-center">
        {Array.from({ length: segments }).map((_, i) => (
          <motion.div
            key={i}
            className="h-3 flex-1 rounded-sm"
            style={{
              background: i < filled ? color : 'rgba(255,255,255,0.08)',
              boxShadow: i < filled ? `0 0 4px ${color}` : 'none',
            }}
            animate={i < filled ? { opacity: [0.8, 1, 0.8] } : { opacity: 0.15 }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.03 }}
          />
        ))}
      </div>
    </div>
  );
}

// Hand detection status indicator
function HandDetectionStatus({ detected, confidence, gesture }) {
  const modeColors = {
    sukuna: '#ff0040',
    gojo: '#00d4ff',
    megumi: '#8800ff',
    mahoraga: '#ffaa00',
  };
  const { activeMode } = useStore();
  const color = modeColors[activeMode] || '#00d4ff';

  return (
    <div className="flex items-center gap-2">
      <motion.div
        className="w-2 h-2 rounded-full"
        style={{ background: detected ? color : '#333' }}
        animate={detected ? { opacity: [0.5, 1, 0.5], scale: [0.9, 1.2, 0.9] } : { opacity: 0.3 }}
        transition={{ duration: 1, repeat: Infinity }}
      />
      <div className="flex flex-col">
        <span className="font-mono text-xs" style={{ color: detected ? color : 'rgba(224,240,255,0.3)' }}>
          {detected ? 'HAND DETECTED' : 'SCANNING...'}
        </span>
        {detected && gesture && (
          <span className="font-display text-xs" style={{ color, fontSize: '9px', letterSpacing: '0.1em' }}>
            {gesture.replace(/([A-Z])/g, ' $1').toUpperCase()}
          </span>
        )}
      </div>
      {detected && (
        <div className="ml-auto flex items-center gap-1">
          <div className="w-10 h-1.5 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: color }}
              animate={{ width: `${confidence * 100}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
          <span className="font-mono text-xs" style={{ color: 'rgba(224,240,255,0.4)' }}>
            {Math.round(confidence * 100)}%
          </span>
        </div>
      )}
    </div>
  );
}

// Technique cooldowns panel
function CooldownsPanel({ cooldowns, activeMode }) {
  const techniques = {
    malevolentShrine: { label: 'MAL. SHRINE', mode: 'sukuna' },
    unlimitedVoid: { label: 'UNLIMITED VOID', mode: 'gojo' },
    chimeraShadowGarden: { label: 'CHIMERA SHADOW', mode: 'megumi' },
    hollowPurple: { label: 'HOLLOW PURPLE', mode: 'gojo' },
    blackFlash: { label: 'BLACK FLASH', mode: 'all' },
    maharagaAdaptation: { label: 'MAHORAGA ADAPT', mode: 'mahoraga' },
  };

  const maxCooldowns = {
    malevolentShrine: 8000,
    unlimitedVoid: 12000,
    chimeraShadowGarden: 7000,
    hollowPurple: 15000,
    blackFlash: 3000,
    maharagaAdaptation: 10000,
  };

  const modeColors = {
    sukuna: '#ff0040',
    gojo: '#00d4ff',
    megumi: '#8800ff',
    mahoraga: '#ffaa00',
    all: '#00ff88',
  };

  return (
    <div className="flex flex-col gap-1">
      <span className="font-display text-xs tracking-widest" style={{ color: 'rgba(224,240,255,0.4)' }}>
        TECHNIQUE COOLDOWNS
      </span>
      {Object.entries(cooldowns).map(([key, cd]) => {
        const tech = techniques[key];
        const max = maxCooldowns[key] || 10000;
        const pct = cd / max;
        const color = modeColors[tech?.mode || 'all'];
        const ready = cd === 0;

        return (
          <div key={key} className="flex items-center gap-2">
            <span
              className="font-mono w-28 text-right"
              style={{
                fontSize: '9px',
                color: ready ? color : 'rgba(224,240,255,0.3)',
                letterSpacing: '0.05em',
              }}
            >
              {tech?.label}
            </span>
            <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
              {!ready ? (
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: color, width: `${pct * 100}%`, opacity: 0.6 }}
                />
              ) : (
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: color }}
                  animate={{ opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              )}
            </div>
            <span className="font-mono text-xs w-8" style={{ color: ready ? color : 'rgba(224,240,255,0.2)', fontSize: '9px' }}>
              {ready ? 'RDY' : `${(cd / 1000).toFixed(1)}s`}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// Notification toast system
function NotificationToasts({ notifications }) {
  const typeStyles = {
    technique: { color: '#00d4ff', icon: '⚡' },
    damage: { color: '#ff0040', icon: '💥' },
    victory: { color: '#ffaa00', icon: '⚔' },
    info: { color: '#00ff88', icon: 'ℹ' },
  };

  return (
    <div className="flex flex-col gap-2">
      <AnimatePresence mode="popLayout">
        {notifications.map((n) => {
          const style = typeStyles[n.type] || typeStyles.info;
          return (
            <motion.div
              key={n.id}
              className="hud-panel px-3 py-2 flex items-center gap-2"
              style={{ borderColor: style.color, minWidth: 200 }}
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 50, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <span style={{ color: style.color }}>{style.icon}</span>
              <div className="flex flex-col">
                <span className="font-display text-xs tracking-wider" style={{ color: style.color }}>
                  {n.message}
                </span>
                {n.damage !== 0 && (
                  <span className="font-mono" style={{ fontSize: '10px', color: n.damage > 0 ? '#ff0040' : style.color }}>
                    {n.damage > 0 ? `-${n.damage} HP` : `${Math.abs(n.damage)} DMG`}
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

// Mode selector badge
function ModeSelector({ activeMode, onModeChange }) {
  const modes = [
    { id: 'gojo', label: 'GOJO', color: '#00d4ff', symbol: '◈' },
    { id: 'sukuna', label: 'SUKUNA', color: '#ff0040', symbol: '✦' },
    { id: 'megumi', label: 'MEGUMI', color: '#8800ff', symbol: '⬡' },
    { id: 'mahoraga', label: 'MAHORAGA', color: '#ffaa00', symbol: '⊛' },
  ];

  return (
    <div className="flex gap-1">
      {modes.map((m) => (
        <button
          key={m.id}
          onClick={() => onModeChange(m.id)}
          className="hud-panel px-2 py-1 flex flex-col items-center gap-0.5 transition-all duration-200 cursor-pointer"
          style={{
            borderColor: activeMode === m.id ? m.color : 'rgba(255,255,255,0.1)',
            boxShadow: activeMode === m.id ? `0 0 12px ${m.color}60` : 'none',
          }}
        >
          <span style={{ color: m.color, fontSize: 14 }}>{m.symbol}</span>
          <span className="font-display" style={{ fontSize: 8, color: activeMode === m.id ? m.color : 'rgba(224,240,255,0.4)', letterSpacing: '0.1em' }}>
            {m.label}
          </span>
        </button>
      ))}
    </div>
  );
}

// System time + scan line indicator
function SystemStatus() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="flex items-center gap-3" style={{ color: 'rgba(224,240,255,0.3)' }}>
      <span className="font-mono text-xs">
        {time.toLocaleTimeString('en-US', { hour12: false })}
      </span>
      <span className="font-mono" style={{ fontSize: 9 }}>NEXUS OS v1.0</span>
      <motion.div
        className="w-1.5 h-1.5 rounded-full bg-green-400"
        animate={{ opacity: [1, 0.3, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
    </div>
  );
}

// Main HUD component
export default function HUD() {
  const {
    fps, cursedEnergy, maxEnergy, activeMode, handDetected, gestureConfidence,
    currentGesture, cooldowns, notifications, setMode, profile, enemy, playerHp, playerMaxHp,
    comboCount,
  } = useStore();

  const modeColors = {
    sukuna: '#ff0040',
    gojo: '#00d4ff',
    megumi: '#8800ff',
    mahoraga: '#ffaa00',
  };
  const color = modeColors[activeMode] || '#00d4ff';

  return (
    <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 50 }}>
      {/* TOP BAR */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 py-2 pointer-events-auto">
        {/* Logo */}
        <motion.div
          className="flex items-center gap-3"
          initial={{ x: -30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="hud-panel px-3 py-1.5 flex items-center gap-2">
            <HudCorners color={color} />
            <div className="flex flex-col">
              <span className="font-display text-sm font-black tracking-widest" style={{ color }}>
                JUJUTSU NEXUS
              </span>
              <span className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.4)', letterSpacing: '0.2em' }}>
                CURSED ENERGY DETECTION SYSTEM
              </span>
            </div>
          </div>
          <FPSCounter fps={fps} />
        </motion.div>

        {/* Center: Mode selector */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="pointer-events-auto"
        >
          <ModeSelector activeMode={activeMode} onModeChange={setMode} />
        </motion.div>

        {/* Right: Time + profile */}
        <motion.div
          className="flex items-center gap-3"
          initial={{ x: 30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <SystemStatus />
          <div className="hud-panel px-3 py-1.5" style={{ borderColor: `${color}60` }}>
            <HudCorners color={color} />
            <div className="flex flex-col items-end">
              <span className="font-display text-xs tracking-wider" style={{ color }}>
                {profile.name}
              </span>
              <span className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.4)' }}>
                {profile.rank} // XP {profile.xp}
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* LEFT PANEL: Energy + Hand status */}
      <motion.div
        className="absolute left-4 top-20 flex flex-col gap-3 w-64"
        initial={{ x: -30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        <div className="hud-panel p-3 flex flex-col gap-3 pointer-events-none">
          <HudCorners color={color} />
          <div className="scan-overlay" />
          <EnergyMeter energy={cursedEnergy} maxEnergy={maxEnergy} mode={activeMode} />
          <div className="w-full h-px" style={{ background: `linear-gradient(to right, transparent, ${color}40, transparent)` }} />
          <HandDetectionStatus detected={handDetected} confidence={gestureConfidence} gesture={currentGesture} />
        </div>

        {/* Player HP */}
        <div className="hud-panel p-3 flex flex-col gap-2">
          <HudCorners color={color} />
          <div className="flex items-center justify-between">
            <span className="font-display text-xs tracking-wider" style={{ color: 'rgba(224,240,255,0.5)' }}>PLAYER HP</span>
            <span className="font-mono text-xs" style={{ color: '#00ff88' }}>{playerHp}/{playerMaxHp}</span>
          </div>
          <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: playerHp > 50 ? '#00ff88' : playerHp > 25 ? '#ffaa00' : '#ff0040' }}
              animate={{ width: `${(playerHp / playerMaxHp) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Cooldowns */}
        <div className="hud-panel p-3">
          <HudCorners color={color} />
          <CooldownsPanel cooldowns={cooldowns} activeMode={activeMode} />
        </div>
      </motion.div>

      {/* RIGHT PANEL: Notifications */}
      <motion.div
        className="absolute right-4 top-20 flex flex-col gap-2 w-56"
        initial={{ x: 30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.9 }}
      >
        <NotificationToasts notifications={notifications} />
      </motion.div>

      {/* BOTTOM BAR */}
      <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between px-4 py-3">
        {/* Gesture accuracy visual */}
        <motion.div
          className="hud-panel px-3 py-2 flex items-center gap-3"
          style={{ borderColor: `${color}40` }}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <HudCorners color={color} />
          <span className="font-display text-xs tracking-widest" style={{ color: 'rgba(224,240,255,0.4)' }}>GESTURE ACC.</span>
          <motion.span
            className="font-display text-lg font-black"
            style={{ color, textShadow: `0 0 10px ${color}` }}
            animate={{ opacity: handDetected ? 1 : 0.3 }}
          >
            {Math.round(gestureConfidence * 100)}%
          </motion.span>
        </motion.div>

        {/* Center: Gesture hint */}
        <AnimatePresence>
          {currentGesture && (
            <motion.div
              className="hud-panel px-6 py-2 flex items-center gap-3"
              style={{ borderColor: color, boxShadow: `0 0 20px ${color}40` }}
              initial={{ y: 30, opacity: 0, scale: 0.8 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 30, opacity: 0, scale: 0.8 }}
            >
              <HudCorners color={color} />
              <span className="font-mono text-xs" style={{ color: 'rgba(224,240,255,0.5)' }}>DETECTED //</span>
              <span className="font-display text-sm tracking-widest font-bold" style={{ color, textShadow: `0 0 10px ${color}` }}>
                {currentGesture.replace(/([A-Z])/g, ' $1').toUpperCase()}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Right: Combo counter */}
        <motion.div
          className="hud-panel px-3 py-2"
          style={{ borderColor: `${color}40` }}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <HudCorners color={color} />
          <div className="flex flex-col items-end">
            <span className="font-display text-xs tracking-widest" style={{ color: 'rgba(224,240,255,0.4)' }}>COMBO</span>
            <AnimatePresence mode="wait">
              <motion.span
                key={comboCount}
                className="font-display text-2xl font-black"
                style={{ color, textShadow: `0 0 15px ${color}` }}
                initial={{ scale: 1.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {comboCount}x
              </motion.span>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Corner decorative elements - full screen */}
      <div className="absolute top-0 left-0 w-16 h-16 pointer-events-none" style={{ borderTop: `2px solid ${color}40`, borderLeft: `2px solid ${color}40` }} />
      <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none" style={{ borderTop: `2px solid ${color}40`, borderRight: `2px solid ${color}40` }} />
      <div className="absolute bottom-0 left-0 w-16 h-16 pointer-events-none" style={{ borderBottom: `2px solid ${color}40`, borderLeft: `2px solid ${color}40` }} />
      <div className="absolute bottom-0 right-0 w-16 h-16 pointer-events-none" style={{ borderBottom: `2px solid ${color}40`, borderRight: `2px solid ${color}40` }} />
    </div>
  );
}
