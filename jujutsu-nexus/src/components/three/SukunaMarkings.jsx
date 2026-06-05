import { useMemo } from 'react';
import { motion } from 'framer-motion';

/**
 * SukunaMarkings
 * Renders Sukuna-style tattoo marks as SVG paths positioned over the hand canvas points.
 * Receives canvasPoints array (21 items with {x,y}).
 */
export default function SukunaMarkings({ canvasPoints, width, height, techniqueActive }) {
  if (!canvasPoints || canvasPoints.length < 21) return null;

  // Build marking paths from key landmarks
  const marks = useMemo(() => {
    const p = canvasPoints;
    const wrist = p[0];
    const indexMCP = p[5];
    const middleMCP = p[9];
    const ringMCP = p[13];
    const pinkyMCP = p[17];
    const thumbTip = p[4];
    const indexTip = p[8];

    return [
      // Horizontal bar across knuckles
      `M ${indexMCP.x} ${indexMCP.y} L ${pinkyMCP.x} ${pinkyMCP.y}`,
      // Diagonal slash across palm
      `M ${wrist.x} ${wrist.y} L ${middleMCP.x} ${middleMCP.y}`,
      // Parallel slash
      `M ${wrist.x + (indexMCP.x - wrist.x) * 0.3} ${wrist.y + (indexMCP.y - wrist.y) * 0.3}
         L ${ringMCP.x} ${ringMCP.y}`,
      // Thumb marking
      `M ${thumbTip.x} ${thumbTip.y}
         Q ${(thumbTip.x + indexMCP.x) / 2} ${(thumbTip.y + indexMCP.y) / 2}
           ${indexMCP.x} ${indexMCP.y}`,
      // Index finger diagonal
      `M ${p[5].x} ${p[5].y} L ${p[6].x} ${p[6].y}`,
      `M ${p[6].x} ${p[6].y} L ${p[7].x} ${p[7].y}`,
    ];
  }, [canvasPoints]);

  const opacity = techniqueActive ? 0.95 : 0.65;
  const strokeWidth = techniqueActive ? 2.5 : 1.5;
  const glowStrength = techniqueActive ? 12 : 6;

  return (
    <svg
      width={width}
      height={height}
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 13, mixBlendMode: 'screen' }}
    >
      <defs>
        <filter id="sukuna-glow">
          <feGaussianBlur stdDeviation={techniqueActive ? 4 : 2} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g filter="url(#sukuna-glow)" opacity={opacity}>
        {marks.map((d, i) => (
          <motion.path
            key={i}
            d={d}
            stroke="#ff0040"
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{
              pathLength: 1,
              opacity: opacity,
              strokeWidth: techniqueActive
                ? [strokeWidth, strokeWidth * 1.8, strokeWidth]
                : strokeWidth,
            }}
            transition={{
              pathLength: { duration: 0.4, delay: i * 0.06, ease: 'easeOut' },
              opacity: { duration: 0.3, delay: i * 0.06 },
              strokeWidth: techniqueActive
                ? { duration: 0.6, repeat: Infinity, ease: 'easeInOut' }
                : {},
            }}
          />
        ))}

        {/* Dots at fingertips */}
        {[4, 8, 12, 16, 20].map((idx, i) => {
          const pt = canvasPoints[idx];
          return (
            <motion.circle
              key={`dot-${i}`}
              cx={pt.x}
              cy={pt.y}
              r={techniqueActive ? 5 : 3}
              fill="#ff0040"
              stroke="#cc0020"
              strokeWidth={1}
              animate={techniqueActive ? {
                r: [3, 7, 3],
                opacity: [0.7, 1, 0.7],
              } : { r: 3, opacity: 0.7 }}
              transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
            />
          );
        })}
      </g>
    </svg>
  );
}
