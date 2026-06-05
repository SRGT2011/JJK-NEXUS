import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../stores/useStore';

const NAV_ITEMS = [
  { id: 'combat', label: 'COMBAT', icon: '⚔', description: 'Live battle arena' },
  { id: 'techniques', label: 'TECHNIQUES', icon: '⚡', description: 'Technique library' },
  { id: 'training', label: 'TRAINING', icon: '◎', description: 'Gesture training' },
  { id: 'profile', label: 'PROFILE', icon: '◈', description: 'Sorcerer profile' },
  { id: 'leaderboard', label: 'RANKINGS', icon: '★', description: 'Global rankings' },
  { id: 'community', label: 'COMMUNITY', icon: '⬡', description: 'Community hub' },
  { id: 'settings', label: 'SETTINGS', icon: '⊛', description: 'System settings' },
];

const modeColors = {
  sukuna: '#ff0040', gojo: '#00d4ff', megumi: '#8800ff', mahoraga: '#ffaa00',
};

export default function Navigation() {
  const { currentView, setView, activeMode, handDetected, cameraActive, fps } = useStore();
  const color = modeColors[activeMode] || '#00d4ff';

  return (
    <nav
      className="flex flex-col h-full w-16 flex-shrink-0 border-r"
      style={{ borderColor: 'rgba(10,32,53,0.8)', background: 'rgba(2,4,8,0.95)', zIndex: 60 }}
    >
      {/* Logo mark */}
      <div className="flex items-center justify-center py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
        <motion.div
          className="text-2xl"
          style={{ color, textShadow: `0 0 15px ${color}` }}
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          ✦
        </motion.div>
      </div>

      {/* Nav items */}
      <div className="flex flex-col flex-1 py-2">
        {NAV_ITEMS.map((item, i) => {
          const isActive = currentView === item.id;
          return (
            <div key={item.id} className="relative group">
              <motion.button
                className="w-full flex flex-col items-center justify-center py-3 px-1 cursor-pointer transition-colors duration-200 relative"
                style={{
                  background: isActive ? `${color}15` : 'transparent',
                  borderLeft: isActive ? `2px solid ${color}` : '2px solid transparent',
                }}
                onClick={() => setView(item.id)}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                {/* Active glow */}
                {isActive && (
                  <motion.div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(90deg, ${color}20, transparent)`,
                    }}
                    layoutId="activeNav"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}

                {/* Icon */}
                <span
                  className="text-lg relative z-10"
                  style={{
                    color: isActive ? color : 'rgba(224,240,255,0.25)',
                    textShadow: isActive ? `0 0 10px ${color}` : 'none',
                    transition: 'all 0.2s',
                  }}
                >
                  {item.icon}
                </span>

                {/* Label */}
                <span
                  className="font-display relative z-10 mt-0.5"
                  style={{
                    fontSize: 7,
                    letterSpacing: '0.08em',
                    color: isActive ? color : 'rgba(224,240,255,0.2)',
                    transition: 'all 0.2s',
                  }}
                >
                  {item.label}
                </span>

                {/* Notification dot for combat when hand detected */}
                {item.id === 'combat' && handDetected && (
                  <motion.div
                    className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full"
                    style={{ background: '#00ff88' }}
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                )}
              </motion.button>

              {/* Tooltip */}
              <div
                className="absolute left-full top-1/2 -translate-y-1/2 ml-2 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-50 whitespace-nowrap"
              >
                <div
                  className="hud-panel px-3 py-1.5 flex flex-col gap-0.5"
                  style={{ borderColor: `${color}60` }}
                >
                  <span className="font-display text-xs" style={{ color }}>{item.label}</span>
                  <span className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.4)' }}>
                    {item.description}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom status indicators */}
      <div className="flex flex-col items-center gap-2 py-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
        {/* Camera status */}
        <motion.div
          className="w-2 h-2 rounded-full"
          style={{ background: cameraActive ? '#00ff88' : '#ff0040' }}
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          title={cameraActive ? 'Camera active' : 'Camera offline'}
        />

        {/* FPS mini */}
        <span className="font-mono" style={{ fontSize: 8, color: fps >= 30 ? 'rgba(224,240,255,0.3)' : '#ff0040' }}>
          {fps}
        </span>
      </div>
    </nav>
  );
}
