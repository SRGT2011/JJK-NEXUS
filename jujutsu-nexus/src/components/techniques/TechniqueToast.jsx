import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../stores/useStore';

const TYPE_STYLES = {
  technique: { icon: '⚡', baseColor: '#00d4ff' },
  damage:    { icon: '💥', baseColor: '#ff0040' },
  victory:   { icon: '⚔', baseColor: '#ffaa00' },
  info:      { icon: 'ℹ', baseColor: '#00ff88' },
};

const modeColors = {
  sukuna: '#ff0040', gojo: '#00d4ff', megumi: '#8800ff', mahoraga: '#ffaa00',
};

export default function TechniqueToast() {
  const { notifications, activeMode } = useStore();
  const modeColor = modeColors[activeMode] || '#00d4ff';

  return (
    <div
      className="fixed top-20 right-4 flex flex-col gap-2 pointer-events-none"
      style={{ zIndex: 5500, minWidth: 220, maxWidth: 280 }}
    >
      <AnimatePresence mode="popLayout">
        {notifications.slice(0, 5).map((n) => {
          const ts = TYPE_STYLES[n.type] || TYPE_STYLES.info;
          const color = n.type === 'technique' ? modeColor : ts.baseColor;

          return (
            <motion.div
              key={n.id}
              layout
              className="hud-panel px-3 py-2 flex items-start gap-2"
              style={{ borderColor: `${color}60`, boxShadow: `0 0 12px ${color}20` }}
              initial={{ opacity: 0, x: 40, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.85 }}
              transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            >
              {/* Icon */}
              <span className="flex-shrink-0 mt-0.5" style={{ color, fontSize: 14 }}>
                {ts.icon}
              </span>

              {/* Content */}
              <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                <span
                  className="font-display tracking-wider truncate"
                  style={{ fontSize: 10, color, letterSpacing: '0.12em' }}
                >
                  {n.message}
                </span>
                {n.damage !== 0 && n.damage !== undefined && (
                  <span
                    className="font-mono"
                    style={{
                      fontSize: 9,
                      color: n.damage < 0 ? '#ff0040' : '#00ff88',
                    }}
                  >
                    {n.damage < 0
                      ? `${n.damage} HP`
                      : `+${n.damage} DMG`}
                  </span>
                )}
              </div>

              {/* Decay bar */}
              <motion.div
                className="absolute bottom-0 left-0 h-0.5 rounded-b"
                style={{ background: color }}
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: 3, ease: 'linear' }}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
