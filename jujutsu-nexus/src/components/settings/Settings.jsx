import { useState } from 'react';
import { motion } from 'framer-motion';
import useStore from '../../stores/useStore';

const modeColors = {
  sukuna: '#ff0040', gojo: '#00d4ff', megumi: '#8800ff', mahoraga: '#ffaa00',
};

function Toggle({ label, description, value, onChange, color }) {
  return (
    <div className="flex items-center justify-between py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
      <div className="flex flex-col">
        <span className="font-display text-xs tracking-wider" style={{ color: 'rgba(224,240,255,0.8)' }}>{label}</span>
        {description && (
          <span className="font-mono mt-0.5" style={{ fontSize: 9, color: 'rgba(224,240,255,0.3)' }}>{description}</span>
        )}
      </div>
      <motion.button
        className="relative w-12 h-6 rounded-full cursor-pointer flex-shrink-0"
        style={{
          background: value ? `${color}40` : 'rgba(255,255,255,0.1)',
          border: `1px solid ${value ? color : 'rgba(255,255,255,0.15)'}`,
          boxShadow: value ? `0 0 10px ${color}40` : 'none',
        }}
        onClick={() => onChange(!value)}
        whileTap={{ scale: 0.95 }}
      >
        <motion.div
          className="absolute top-0.5 w-5 h-5 rounded-full"
          style={{ background: value ? color : 'rgba(224,240,255,0.4)' }}
          animate={{ left: value ? '24px' : '2px' }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </motion.button>
    </div>
  );
}

function Slider({ label, description, value, min, max, step, onChange, color, format }) {
  return (
    <div className="flex flex-col gap-2 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <span className="font-display text-xs tracking-wider" style={{ color: 'rgba(224,240,255,0.8)' }}>{label}</span>
          {description && (
            <span className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.3)' }}>{description}</span>
          )}
        </div>
        <span className="font-display text-sm font-bold" style={{ color }}>
          {format ? format(value) : value}
        </span>
      </div>
      <div className="relative h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
        <motion.div
          className="absolute left-0 top-0 h-full rounded-full"
          style={{ background: color, width: `${((value - min) / (max - min)) * 100}%` }}
          transition={{ duration: 0.1 }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer"
          style={{ height: '100%' }}
        />
      </div>
    </div>
  );
}

function Select({ label, description, value, options, onChange, color }) {
  return (
    <div className="flex items-center justify-between py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
      <div className="flex flex-col">
        <span className="font-display text-xs tracking-wider" style={{ color: 'rgba(224,240,255,0.8)' }}>{label}</span>
        {description && (
          <span className="font-mono mt-0.5" style={{ fontSize: 9, color: 'rgba(224,240,255,0.3)' }}>{description}</span>
        )}
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="hud-panel px-3 py-1.5 font-mono text-xs cursor-pointer outline-none"
        style={{
          color,
          borderColor: `${color}40`,
          background: 'rgba(4,12,20,0.9)',
          minWidth: 120,
        }}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} style={{ background: '#040c14' }}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function SectionHeader({ title }) {
  return (
    <div className="flex items-center gap-3 py-2 mt-4 first:mt-0">
      <span className="font-display text-xs tracking-widest" style={{ color: 'rgba(224,240,255,0.3)', letterSpacing: '0.2em' }}>
        // {title}
      </span>
      <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.05)' }} />
    </div>
  );
}

export default function Settings() {
  const { settings, updateSettings, activeMode } = useStore();
  const color = modeColors[activeMode] || '#00d4ff';
  const [saved, setSaved] = useState(false);

  const save = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="w-full h-full flex flex-col gap-4 p-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between flex-shrink-0">
        <div className="font-display text-2xl font-black tracking-widest" style={{ color: '#00d4ff', textShadow: '0 0 15px #00d4ff' }}>
          SYSTEM SETTINGS
        </div>
        <motion.button
          className="hud-panel px-4 py-2 font-display text-xs tracking-widest cursor-pointer"
          style={{
            borderColor: saved ? '#00ff88' : color,
            color: saved ? '#00ff88' : color,
            boxShadow: saved ? '0 0 15px rgba(0,255,136,0.4)' : 'none',
          }}
          whileHover={{ scale: 1.02 }}
          onClick={save}
        >
          {saved ? '✓ SAVED' : 'SAVE SETTINGS'}
        </motion.button>
      </div>

      <div className="flex-1 overflow-y-auto pr-1">
        <div className="grid grid-cols-2 gap-6">
          {/* Left column */}
          <div className="flex flex-col">
            <SectionHeader title="VISUAL SETTINGS" />
            <div className="hud-panel p-4 flex flex-col" style={{ borderColor: `${color}30` }}>
              <Toggle
                label="SHOW ENERGY STREAMS"
                description="Animate cursed energy connections between landmarks"
                value={settings.showEnergyStreams}
                onChange={(v) => updateSettings({ showEnergyStreams: v })}
                color={color}
              />
              <Toggle
                label="PARTICLE EFFECTS"
                description="Enable particle emission from fingertips"
                value={settings.particlesEnabled}
                onChange={(v) => updateSettings({ particlesEnabled: v })}
                color={color}
              />
              <Toggle
                label="SHOW LANDMARKS"
                description="Display hand skeleton landmark nodes"
                value={settings.showLandmarks}
                onChange={(v) => updateSettings({ showLandmarks: v })}
                color={color}
              />
              <Select
                label="RENDER RESOLUTION"
                description="Camera capture resolution"
                value={settings.resolution}
                options={[
                  { value: '480p', label: '480p (Performance)' },
                  { value: '720p', label: '720p (Balanced)' },
                  { value: '1080p', label: '1080p (Quality)' },
                ]}
                onChange={(v) => updateSettings({ resolution: v })}
                color={color}
              />
            </div>

            <SectionHeader title="AUDIO SETTINGS" />
            <div className="hud-panel p-4 flex flex-col" style={{ borderColor: `${color}30` }}>
              <Slider
                label="MASTER VOLUME"
                description="Overall sound effect volume"
                value={settings.volume}
                min={0} max={1} step={0.05}
                onChange={(v) => updateSettings({ volume: v })}
                color={color}
                format={(v) => `${Math.round(v * 100)}%`}
              />
              <Toggle
                label="HAPTIC FEEDBACK"
                description="Vibration on mobile devices (if supported)"
                value={settings.hapticFeedback}
                onChange={(v) => updateSettings({ hapticFeedback: v })}
                color={color}
              />
            </div>
          </div>

          {/* Right column */}
          <div className="flex flex-col">
            <SectionHeader title="TRACKING SETTINGS" />
            <div className="hud-panel p-4 flex flex-col" style={{ borderColor: `${color}30` }}>
              <Slider
                label="DETECTION SENSITIVITY"
                description="Gesture recognition threshold"
                value={settings.sensitivity}
                min={0.3} max={1} step={0.05}
                onChange={(v) => updateSettings({ sensitivity: v })}
                color={color}
                format={(v) => `${Math.round(v * 100)}%`}
              />
              <Select
                label="DOMINANT HAND"
                description="Which hand to prioritize for tracking"
                value={settings.dominantHand || 'right'}
                options={[
                  { value: 'right', label: 'Right Hand' },
                  { value: 'left', label: 'Left Hand' },
                  { value: 'both', label: 'Both Hands' },
                ]}
                onChange={(v) => updateSettings({ dominantHand: v })}
                color={color}
              />
              <Select
                label="MODEL COMPLEXITY"
                description="Higher = more accurate but slower"
                value={settings.modelComplexity || '1'}
                options={[
                  { value: '0', label: 'Lite (60+ FPS)' },
                  { value: '1', label: 'Full (30-60 FPS)' },
                ]}
                onChange={(v) => updateSettings({ modelComplexity: v })}
                color={color}
              />
            </div>

            <SectionHeader title="SYSTEM INFO" />
            <div className="hud-panel p-4 flex flex-col gap-3" style={{ borderColor: `${color}30` }}>
              {[
                { label: 'NEXUS VERSION', value: 'v1.0.0' },
                { label: 'MEDIAPIPE', value: '0.4.x' },
                { label: 'RENDERER', value: 'WebGL 2.0' },
                { label: 'BUILD', value: 'PRODUCTION' },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.3)', letterSpacing: '0.1em' }}>{label}</span>
                  <span className="font-mono text-xs" style={{ color }}>{value}</span>
                </div>
              ))}

              <div className="w-full h-px my-1" style={{ background: 'rgba(255,255,255,0.05)' }} />

              <motion.button
                className="w-full py-2 font-display text-xs tracking-widest cursor-pointer"
                style={{ border: '1px solid rgba(255,0,64,0.3)', color: '#ff0040' }}
                whileHover={{ background: 'rgba(255,0,64,0.08)', borderColor: '#ff0040' }}
              >
                RESET ALL SETTINGS
              </motion.button>
              <motion.button
                className="w-full py-2 font-display text-xs tracking-widest cursor-pointer"
                style={{ border: '1px solid rgba(255,0,64,0.3)', color: '#ff0040' }}
                whileHover={{ background: 'rgba(255,0,64,0.08)', borderColor: '#ff0040' }}
              >
                CLEAR ALL DATA
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
