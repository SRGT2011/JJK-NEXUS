import { motion } from 'framer-motion';
import useStore from '../stores/useStore';

const modeColors = {
  sukuna: '#ff0040', gojo: '#00d4ff', megumi: '#8800ff', mahoraga: '#ffaa00',
};

/**
 * NexusPanel
 * Reusable holographic panel container.
 *
 * Props:
 *  - title: string (optional header)
 *  - subtitle: string
 *  - color: hex override (defaults to mode color)
 *  - className
 *  - children
 *  - scanline: boolean (adds scan line animation)
 *  - corners: boolean (shows corner decorations)
 *  - glow: boolean
 *  - animate: boolean (entrance animation)
 *  - tag: string (small tag shown top-right, e.g. "LIVE")
 */
export default function NexusPanel({
  title,
  subtitle,
  color: colorProp,
  className = '',
  children,
  scanline = false,
  corners = true,
  glow = false,
  animate = true,
  tag,
  style = {},
}) {
  const { activeMode } = useStore();
  const color = colorProp || modeColors[activeMode] || '#00d4ff';

  const inner = (
    <div
      className={`hud-panel relative overflow-hidden flex flex-col ${className}`}
      style={{
        borderColor: `${color}40`,
        boxShadow: glow ? `0 0 20px ${color}20, inset 0 0 20px ${color}05` : undefined,
        ...style,
      }}
    >
      {/* Corner decorations */}
      {corners && (
        <>
          <div className="absolute top-0 left-0 w-3 h-3 pointer-events-none" style={{ borderTop: `1px solid ${color}`, borderLeft: `1px solid ${color}` }} />
          <div className="absolute top-0 right-0 w-3 h-3 pointer-events-none" style={{ borderTop: `1px solid ${color}`, borderRight: `1px solid ${color}` }} />
          <div className="absolute bottom-0 left-0 w-3 h-3 pointer-events-none" style={{ borderBottom: `1px solid ${color}`, borderLeft: `1px solid ${color}` }} />
          <div className="absolute bottom-0 right-0 w-3 h-3 pointer-events-none" style={{ borderBottom: `1px solid ${color}`, borderRight: `1px solid ${color}` }} />
        </>
      )}

      {/* Scan line */}
      {scanline && (
        <div className="scan-overlay absolute inset-0 pointer-events-none" />
      )}

      {/* Ambient gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(135deg, ${color}04 0%, transparent 60%)`,
        }}
      />

      {/* Header */}
      {(title || tag) && (
        <div
          className="flex items-center justify-between px-4 py-2 border-b relative z-10 flex-shrink-0"
          style={{ borderColor: `${color}20` }}
        >
          <div className="flex flex-col gap-0.5">
            {title && (
              <span
                className="font-display text-xs font-bold tracking-widest"
                style={{ color, letterSpacing: '0.15em' }}
              >
                {title}
              </span>
            )}
            {subtitle && (
              <span
                className="font-mono"
                style={{ fontSize: 9, color: 'rgba(224,240,255,0.3)', letterSpacing: '0.1em' }}
              >
                {subtitle}
              </span>
            )}
          </div>
          {tag && (
            <motion.div
              className="font-display px-2 py-0.5"
              style={{
                fontSize: 8,
                letterSpacing: '0.15em',
                color,
                border: `1px solid ${color}40`,
                background: `${color}10`,
              }}
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              {tag}
            </motion.div>
          )}
        </div>
      )}

      {/* Content */}
      <div className="relative z-10 flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  );

  if (!animate) return inner;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="contents"
    >
      {inner}
    </motion.div>
  );
}
