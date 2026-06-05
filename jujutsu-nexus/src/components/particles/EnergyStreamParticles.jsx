import { useEffect, useRef, useCallback } from 'react';
import useStore from '../../stores/useStore';

const modeColors = {
  sukuna:   { stream: '#ff0040', core: '#ff4080', glow: 'rgba(255,0,64,0.9)' },
  gojo:     { stream: '#00d4ff', core: '#80f0ff', glow: 'rgba(0,212,255,0.9)' },
  megumi:   { stream: '#8800ff', core: '#bb44ff', glow: 'rgba(136,0,255,0.9)' },
  mahoraga: { stream: '#ffaa00', core: '#ffdd66', glow: 'rgba(255,170,0,0.9)' },
};

// All connection pairs for energy streams
const STREAM_CONNECTIONS = [
  [0, 5], [0, 9], [0, 13], [0, 17], // Wrist to knuckles
  [5, 9], [9, 13], [13, 17],          // Palm cross-bars
  [1, 2], [2, 3], [3, 4],             // Thumb
  [5, 6], [6, 7], [7, 8],             // Index
  [9, 10], [10, 11], [11, 12],        // Middle
  [13, 14], [14, 15], [15, 16],       // Ring
  [17, 18], [18, 19], [19, 20],       // Pinky
];

// Animated particle along a line
class StreamParticle {
  constructor(ax, ay, bx, by, color) {
    this.ax = ax; this.ay = ay;
    this.bx = bx; this.by = by;
    this.t = Math.random(); // position along line 0-1
    this.speed = 0.008 + Math.random() * 0.016;
    this.size = 1.5 + Math.random() * 2;
    this.color = color;
    this.opacity = 0.5 + Math.random() * 0.5;
  }

  update() {
    this.t += this.speed;
    if (this.t > 1) this.t = 0;
  }

  get x() { return this.ax + (this.bx - this.ax) * this.t; }
  get y() { return this.ay + (this.by - this.ay) * this.t; }
}

export default function EnergyStreamParticles({ width = 1280, height = 720 }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const streamParticlesRef = useRef([]);
  const timeRef = useRef(0);
  const { handData, activeMode, techniqueActive, gestureConfidence, settings } = useStore();
  const colors = modeColors[activeMode] || modeColors.gojo;

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) { animRef.current = requestAnimationFrame(draw); return; }
    const ctx = canvas.getContext('2d');
    timeRef.current += 0.04;
    const t = timeRef.current;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!settings.showEnergyStreams || !handData?.landmarks) {
      animRef.current = requestAnimationFrame(draw);
      return;
    }

    const landmarks = handData.landmarks;
    const toCanvas = (lm) => ({
      x: (1 - lm.x) * canvas.width,
      y: lm.y * canvas.height,
    });

    const pts = landmarks.map(toCanvas);

    // Rebuild stream particles when landmarks change
    if (streamParticlesRef.current.length !== STREAM_CONNECTIONS.length * 3) {
      streamParticlesRef.current = [];
      STREAM_CONNECTIONS.forEach(([a, b]) => {
        for (let p = 0; p < 3; p++) {
          streamParticlesRef.current.push(
            new StreamParticle(pts[a].x, pts[a].y, pts[b].x, pts[b].y, colors.core)
          );
        }
      });
    }

    // Update particle start/end positions from current landmarks
    let pidx = 0;
    STREAM_CONNECTIONS.forEach(([a, b]) => {
      for (let p = 0; p < 3; p++) {
        const sp = streamParticlesRef.current[pidx];
        if (sp) {
          sp.ax = pts[a].x; sp.ay = pts[a].y;
          sp.bx = pts[b].x; sp.by = pts[b].y;
          sp.update();
        }
        pidx++;
      }
    });

    // Draw energy streams (lines between landmarks)
    STREAM_CONNECTIONS.forEach(([a, b], i) => {
      const phase = Math.sin(t * 3 + i * 0.5);
      const alpha = techniqueActive
        ? 0.6 + Math.abs(phase) * 0.4
        : gestureConfidence * (0.25 + Math.abs(phase) * 0.2);

      if (alpha < 0.05) return;

      // Glow pass (thick, low alpha)
      ctx.save();
      ctx.strokeStyle = colors.stream;
      ctx.lineWidth = techniqueActive ? 5 : 3;
      ctx.globalAlpha = alpha * 0.3;
      ctx.shadowBlur = techniqueActive ? 25 : 12;
      ctx.shadowColor = colors.glow;
      ctx.beginPath();
      ctx.moveTo(pts[a].x, pts[a].y);
      ctx.lineTo(pts[b].x, pts[b].y);
      ctx.stroke();
      ctx.restore();

      // Core pass (thin, high alpha)
      ctx.save();
      ctx.strokeStyle = colors.core;
      ctx.lineWidth = techniqueActive ? 2 : 1;
      ctx.globalAlpha = alpha * 0.8;
      ctx.shadowBlur = 6;
      ctx.shadowColor = colors.glow;

      // Animated dash offset for flow effect
      ctx.setLineDash([4, 6]);
      ctx.lineDashOffset = -t * 10 * (i % 2 === 0 ? 1 : -1);
      ctx.beginPath();
      ctx.moveTo(pts[a].x, pts[a].y);
      ctx.lineTo(pts[b].x, pts[b].y);
      ctx.stroke();
      ctx.restore();
    });

    // Draw stream particles
    streamParticlesRef.current.forEach((sp) => {
      const alpha = sp.opacity * (techniqueActive ? 1 : gestureConfidence * 0.8);
      if (alpha < 0.05) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = sp.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = colors.glow;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Fingertip halos
    const fingertips = [4, 8, 12, 16, 20];
    fingertips.forEach((idx, i) => {
      const p = pts[idx];
      const pulse = (Math.sin(t * 4 + i * 1.2) + 1) / 2;
      const haloR = (techniqueActive ? 14 : 8) + pulse * (techniqueActive ? 10 : 5);
      const alpha = (techniqueActive ? 0.8 : gestureConfidence * 0.5) * (0.4 + pulse * 0.6);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = colors.stream;
      ctx.lineWidth = 1.5;
      ctx.shadowBlur = 15;
      ctx.shadowColor = colors.glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Inner dot
      ctx.save();
      ctx.globalAlpha = alpha * 1.5;
      ctx.fillStyle = colors.core;
      ctx.shadowBlur = 8;
      ctx.shadowColor = colors.glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, techniqueActive ? 5 : 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    animRef.current = requestAnimationFrame(draw);
  }, [handData, activeMode, techniqueActive, gestureConfidence, settings.showEnergyStreams, colors]);

  useEffect(() => {
    streamParticlesRef.current = [];
    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [draw]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="absolute inset-0 pointer-events-none"
      style={{ mixBlendMode: 'screen', zIndex: 11 }}
    />
  );
}
