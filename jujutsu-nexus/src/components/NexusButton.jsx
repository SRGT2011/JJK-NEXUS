import { motion } from 'framer-motion';

/**
 * NexusButton
 * A holographic HUD-style button used throughout the interface.
 *
 * Props:
 *  - onClick
 *  - color: hex color string
 *  - children: content
 *  - className
 *  - disabled
 *  - size: 'sm' | 'md' | 'lg'
 *  - variant: 'solid' | 'ghost' | 'danger'
 *  - icon: string/jsx shown before label
 *  - fullWidth: boolean
 *  - glow: boolean (extra glow effect)
 */
export default function NexusButton({
  onClick,
  color = '#00d4ff',
  children,
  className = '',
  disabled = false,
  size = 'md',
  variant = 'solid',
  icon = null,
  fullWidth = false,
  glow = false,
}) {
  const sizeStyles = {
    sm: { padding: '4px 12px', fontSize: 9,  letterSpacing: '0.1em' },
    md: { padding: '8px 20px', fontSize: 11, letterSpacing: '0.12em' },
    lg: { padding: '12px 32px', fontSize: 13, letterSpacing: '0.15em' },
  };

  const variantStyles = {
    solid: {
      background: disabled ? 'rgba(255,255,255,0.04)' : `${color}18`,
      border: `1px solid ${disabled ? 'rgba(255,255,255,0.08)' : color}`,
      color: disabled ? 'rgba(224,240,255,0.2)' : color,
    },
    ghost: {
      background: 'transparent',
      border: `1px solid ${disabled ? 'rgba(255,255,255,0.08)' : `${color}50`}`,
      color: disabled ? 'rgba(224,240,255,0.2)' : `${color}cc`,
    },
    danger: {
      background: disabled ? 'rgba(255,255,255,0.04)' : 'rgba(255,0,64,0.12)',
      border: `1px solid ${disabled ? 'rgba(255,255,255,0.08)' : 'rgba(255,0,64,0.6)'}`,
      color: disabled ? 'rgba(224,240,255,0.2)' : '#ff0040',
    },
  };

  const vs = variantStyles[variant] || variantStyles.solid;
  const ss = sizeStyles[size] || sizeStyles.md;

  return (
    <motion.button
      onClick={disabled ? undefined : onClick}
      className={`font-display relative overflow-hidden flex items-center justify-center gap-2 cursor-pointer ${fullWidth ? 'w-full' : ''} ${className}`}
      style={{
        ...vs,
        ...ss,
        boxShadow: glow && !disabled ? `0 0 20px ${color}40, inset 0 0 20px ${color}08` : 'none',
        transition: 'box-shadow 0.2s, background 0.2s',
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}
      whileHover={disabled ? {} : {
        background: variant === 'danger'
          ? 'rgba(255,0,64,0.22)'
          : `${color}28`,
        boxShadow: glow && !disabled
          ? `0 0 28px ${color}60, inset 0 0 20px ${color}12`
          : `0 0 16px ${color}40`,
      }}
      whileTap={disabled ? {} : { scale: 0.97 }}
      disabled={disabled}
    >
      {/* Shine sweep on hover */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(90deg, transparent, ${color}15, transparent)`,
          transform: 'translateX(-100%)',
        }}
        whileHover={{ transform: 'translateX(200%)' }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
      />

      {/* Corner marks */}
      {!disabled && (
        <>
          <div className="absolute top-0 left-0 w-2 h-2" style={{ borderTop: `1px solid ${color}`, borderLeft: `1px solid ${color}` }} />
          <div className="absolute top-0 right-0 w-2 h-2" style={{ borderTop: `1px solid ${color}`, borderRight: `1px solid ${color}` }} />
          <div className="absolute bottom-0 left-0 w-2 h-2" style={{ borderBottom: `1px solid ${color}`, borderLeft: `1px solid ${color}` }} />
          <div className="absolute bottom-0 right-0 w-2 h-2" style={{ borderBottom: `1px solid ${color}`, borderRight: `1px solid ${color}` }} />
        </>
      )}

      {/* Content */}
      {icon && <span style={{ fontSize: ss.fontSize + 2 }}>{icon}</span>}
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
}
