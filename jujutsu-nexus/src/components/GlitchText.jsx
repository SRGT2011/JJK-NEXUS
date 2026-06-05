import { useEffect, useRef, useState } from 'react';

const GLITCH_CHARS = '!@#$%^&*<>?/\\|[]{}~`ΔΩΨΦΛΞΠΣΘαβγδεζηθ01';

function randomGlitchChar() {
  return GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
}

function glitchString(original, intensity = 0.3) {
  return original
    .split('')
    .map((ch) => {
      if (ch === ' ') return ch;
      return Math.random() < intensity ? randomGlitchChar() : ch;
    })
    .join('');
}

/**
 * GlitchText
 * Props:
 *  - text: string
 *  - color: string (CSS color)
 *  - className: string
 *  - style: object
 *  - intensity: 0-1 (how often chars get replaced)
 *  - interval: ms between glitch frames (default 80)
 *  - active: boolean (default true)
 *  - redColor: override for glitch layer 1
 *  - blueColor: override for glitch layer 2
 */
export default function GlitchText({
  text,
  color = '#00d4ff',
  className = '',
  style = {},
  intensity = 0.15,
  interval = 80,
  active = true,
  redColor = '#ff0040',
  blueColor = '#0066ff',
}) {
  const [displayed, setDisplayed] = useState(text);
  const [offset1, setOffset1] = useState({ x: 0, y: 0 });
  const [offset2, setOffset2] = useState({ x: 0, y: 0 });
  const [glitching, setGlitching] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    setDisplayed(text);
  }, [text]);

  useEffect(() => {
    if (!active) return;

    // Periodic random glitch bursts
    const scheduleGlitch = () => {
      const delay = 1500 + Math.random() * 4000;
      timerRef.current = setTimeout(() => {
        setGlitching(true);
        let frames = 0;
        const maxFrames = 4 + Math.floor(Math.random() * 6);
        const glitchInterval = setInterval(() => {
          frames++;
          setDisplayed(glitchString(text, intensity));
          setOffset1({ x: (Math.random() - 0.5) * 6, y: (Math.random() - 0.5) * 2 });
          setOffset2({ x: (Math.random() - 0.5) * 4, y: (Math.random() - 0.5) * 2 });
          if (frames >= maxFrames) {
            clearInterval(glitchInterval);
            setDisplayed(text);
            setOffset1({ x: 0, y: 0 });
            setOffset2({ x: 0, y: 0 });
            setGlitching(false);
            scheduleGlitch();
          }
        }, interval);
      }, delay);
    };

    scheduleGlitch();
    return () => clearTimeout(timerRef.current);
  }, [text, active, intensity, interval]);

  return (
    <span
      className={`relative inline-block ${className}`}
      style={{ color, ...style }}
    >
      {/* Red chromatic aberration layer */}
      {glitching && (
        <span
          aria-hidden
          className="absolute inset-0"
          style={{
            color: redColor,
            opacity: 0.6,
            transform: `translate(${offset1.x}px, ${offset1.y}px)`,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        >
          {displayed}
        </span>
      )}
      {/* Blue chromatic aberration layer */}
      {glitching && (
        <span
          aria-hidden
          className="absolute inset-0"
          style={{
            color: blueColor,
            opacity: 0.5,
            transform: `translate(${offset2.x}px, ${offset2.y}px)`,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        >
          {displayed}
        </span>
      )}
      {/* Main text */}
      <span style={{ position: 'relative', zIndex: 1 }}>{displayed}</span>
    </span>
  );
}
