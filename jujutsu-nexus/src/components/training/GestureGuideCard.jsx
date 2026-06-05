import { motion } from 'framer-motion';
import { GESTURE_CONFIGS } from '../../hooks/useHandTracking';

const modeColors = {
  sukuna: '#ff0040', gojo: '#00d4ff', megumi: '#8800ff', mahoraga: '#ffaa00',
};

// SVG hand diagram per gesture
const GESTURE_SVGS = {
  malevolentShrine: ({ color }) => (
    <g stroke={color} strokeWidth="2" fill="none" strokeLinecap="round">
      <ellipse cx="60" cy="80" rx="32" ry="36" opacity="0.2" />
      {/* Wrist */}
      <line x1="44" y1="112" x2="76" y2="112" strokeWidth="3" />
      {/* Thumb */}
      <path d="M 32 90 Q 26 74 30 58 Q 34 46 40 50" strokeDasharray="4 2" opacity="0.7" />
      {/* Index — extended */}
      <line x1="44" y1="46" x2="43" y2="12" strokeWidth="3" />
      <circle cx="43" cy="10" r="4" fill={color} />
      {/* Middle — extended */}
      <line x1="56" y1="42" x2="55" y2="8" strokeWidth="3" />
      <circle cx="55" cy="6" r="4" fill={color} />
      {/* Ring — extended */}
      <line x1="67" y1="44" x2="68" y2="10" strokeWidth="3" />
      <circle cx="68" cy="8" r="4" fill={color} />
      {/* Pinky — CURLED (X mark) */}
      <path d="M 77 52 Q 84 56 82 64" opacity="0.5" strokeDasharray="3 3" />
      <line x1="76" y1="50" x2="83" y2="57" stroke={color} strokeWidth="2" />
      <line x1="83" y1="50" x2="76" y2="57" stroke={color} strokeWidth="2" />
    </g>
  ),
  unlimitedVoid: ({ color }) => (
    <g stroke={color} strokeWidth="2" fill="none" strokeLinecap="round">
      <ellipse cx="60" cy="80" rx="32" ry="36" opacity="0.2" />
      <line x1="44" y1="112" x2="76" y2="112" strokeWidth="3" />
      {/* All fingers spread wide */}
      <line x1="28" y1="64" x2="18" y2="28" strokeWidth="3" /><circle cx="17" cy="26" r="4" fill={color} />
      <line x1="42" y1="46" x2="38" y2="10" strokeWidth="3" /><circle cx="37" cy="8" r="4" fill={color} />
      <line x1="57" y1="42" x2="56" y2="6" strokeWidth="3" /><circle cx="56" cy="4" r="4" fill={color} />
      <line x1="70" y1="44" x2="74" y2="8" strokeWidth="3" /><circle cx="75" cy="6" r="4" fill={color} />
      <line x1="80" y1="54" x2="88" y2="22" strokeWidth="3" /><circle cx="90" cy="20" r="4" fill={color} />
      {/* Spread arc */}
      <path d="M 17 32 Q 56 14 90 26" opacity="0.4" strokeDasharray="3 6" />
    </g>
  ),
  chimeraShadowGarden: ({ color }) => (
    <g stroke={color} strokeWidth="2" fill="none" strokeLinecap="round">
      <ellipse cx="60" cy="80" rx="32" ry="36" opacity="0.2" />
      <line x1="44" y1="112" x2="76" y2="112" strokeWidth="3" />
      {/* All curled — claw */}
      <path d="M 44 46 Q 42 58 46 64" strokeDasharray="3 2" />
      <path d="M 56 42 Q 56 55 58 62" strokeDasharray="3 2" />
      <path d="M 67 44 Q 68 57 70 63" strokeDasharray="3 2" />
      <path d="M 77 52 Q 81 62 78 68" strokeDasharray="3 2" />
      <circle cx="46" cy="66" r="4" fill={color} fillOpacity="0.7" />
      <circle cx="59" cy="64" r="4" fill={color} fillOpacity="0.7" />
      <circle cx="71" cy="65" r="4" fill={color} fillOpacity="0.7" />
      <circle cx="79" cy="70" r="4" fill={color} fillOpacity="0.7" />
      <path d="M 42 68 Q 60 72 82 71" opacity="0.5" />
    </g>
  ),
  hollowPurple: ({ color }) => (
    <g stroke={color} strokeWidth="2" fill="none" strokeLinecap="round">
      <ellipse cx="60" cy="80" rx="32" ry="36" opacity="0.2" />
      <line x1="44" y1="112" x2="76" y2="112" strokeWidth="3" />
      {/* Index and middle V */}
      <line x1="46" y1="46" x2="42" y2="10" strokeWidth="3" /><circle cx="41" cy="8" r="4" fill={color} />
      <line x1="59" y1="42" x2="62" y2="6" strokeWidth="3" /><circle cx="63" cy="4" r="4" fill={color} />
      {/* Ring and pinky curled */}
      <path d="M 69 44 Q 72 57 69 64" strokeDasharray="3 3" opacity="0.6" />
      <path d="M 79 52 Q 83 62 79 68" strokeDasharray="3 3" opacity="0.6" />
      {/* V indicator */}
      <path d="M 41 14 L 63 4 L 63 14" strokeDasharray="2 4" opacity="0.4" />
      <circle cx="52" cy="10" r="10" strokeDasharray="4 4" opacity="0.4" />
    </g>
  ),
  blackFlash: ({ color }) => (
    <g stroke={color} strokeWidth="2" fill="none" strokeLinecap="round">
      <ellipse cx="60" cy="80" rx="32" ry="36" opacity="0.2" />
      <line x1="44" y1="112" x2="76" y2="112" strokeWidth="3" />
      {/* Full fist */}
      <path d="M 40 48 Q 40 62 44 70" strokeDasharray="3 2" />
      <path d="M 52 44 Q 54 58 56 67" strokeDasharray="3 2" />
      <path d="M 64 44 Q 66 58 66 68" strokeDasharray="3 2" />
      <path d="M 74 50 Q 77 62 75 70" strokeDasharray="3 2" />
      <path d="M 38 47 Q 58 38 78 47" strokeWidth="3" />
      {/* Impact lines */}
      <line x1="22" y1="34" x2="16" y2="22" opacity="0.6" />
      <line x1="38" y1="22" x2="35" y2="10" opacity="0.6" />
      <line x1="57" y1="18" x2="57" y2="6" opacity="0.6" />
      <line x1="76" y1="22" x2="82" y2="11" opacity="0.6" />
      <circle cx="57" cy="30" r="20" strokeDasharray="5 5" opacity="0.3" />
    </g>
  ),
  maharagaAdaptation: ({ color }) => (
    <g stroke={color} strokeWidth="2" fill="none" strokeLinecap="round">
      <ellipse cx="60" cy="80" rx="32" ry="36" opacity="0.2" />
      <line x1="44" y1="112" x2="76" y2="112" strokeWidth="3" />
      {/* Thumb UP */}
      <path d="M 32 76 Q 24 64 22 50 Q 20 34 24 24" strokeWidth="3" />
      <circle cx="23" cy="22" r="5" fill={color} />
      {/* Others semi-curled */}
      <path d="M 44 46 Q 44 57 47 64" strokeDasharray="3 3" opacity="0.7" />
      <path d="M 57 42 Q 59 54 60 62" strokeDasharray="3 3" opacity="0.7" />
      <path d="M 68 44 Q 70 56 69 64" strokeDasharray="3 3" opacity="0.7" />
      <path d="M 79 52 Q 82 60 79 67" strokeDasharray="3 3" opacity="0.7" />
      {/* Sacred wheel at thumb tip */}
      <circle cx="23" cy="22" r="14" strokeDasharray="4 4" opacity="0.5" />
      {[0,45,90,135,180,225,270,315].map((deg, i) => (
        <line
          key={i}
          x1="23" y1="22"
          x2={23 + 12 * Math.cos((deg * Math.PI) / 180)}
          y2={22 + 12 * Math.sin((deg * Math.PI) / 180)}
          opacity="0.3"
        />
      ))}
    </g>
  ),
};

export default function GestureGuideCard({ gesture, mode, showLabel = true, size = 120 }) {
  const color = modeColors[mode] || '#00d4ff';
  const config = gesture ? GESTURE_CONFIGS[gesture] : null;
  const SvgContent = gesture ? GESTURE_SVGS[gesture] : null;

  if (!gesture || !SvgContent) {
    return (
      <div
        className="flex items-center justify-center"
        style={{ width: size, height: size, border: `1px solid rgba(255,255,255,0.08)` }}
      >
        <span style={{ color: 'rgba(224,240,255,0.2)', fontSize: 12, fontFamily: 'monospace' }}>
          NO GESTURE
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <motion.div
        className="relative"
        style={{
          width: size,
          height: size,
          background: `${color}08`,
          border: `1px solid ${color}30`,
        }}
        whileHover={{ borderColor: color, background: `${color}12` }}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 120 120"
          xmlns="http://www.w3.org/2000/svg"
        >
          <SvgContent color={color} />
        </svg>

        {/* Subtle corner marks */}
        {['tl','tr','bl','br'].map((c) => (
          <div
            key={c}
            className="absolute w-2 h-2"
            style={{
              top: c.includes('t') ? 2 : 'auto',
              bottom: c.includes('b') ? 2 : 'auto',
              left: c.includes('l') ? 2 : 'auto',
              right: c.includes('r') ? 2 : 'auto',
              borderTop: c.includes('t') ? `1px solid ${color}60` : 'none',
              borderBottom: c.includes('b') ? `1px solid ${color}60` : 'none',
              borderLeft: c.includes('l') ? `1px solid ${color}60` : 'none',
              borderRight: c.includes('r') ? `1px solid ${color}60` : 'none',
            }}
          />
        ))}
      </motion.div>

      {showLabel && config && (
        <div className="flex flex-col items-center gap-0.5 text-center">
          <span
            className="font-display text-xs tracking-wider"
            style={{ color, letterSpacing: '0.1em', fontSize: 10 }}
          >
            {config.displayName || gesture.replace(/([A-Z])/g, ' $1').toUpperCase()}
          </span>
          {config.description && (
            <span
              className="font-mono text-center"
              style={{ fontSize: 8, color: 'rgba(224,240,255,0.4)', maxWidth: size }}
            >
              {config.description}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
