import { useMemo, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

/**
 * GojoBlueLattice
 * Renders an animated blue hexagonal lattice / infinity overlay for Gojo mode.
 */
export default function GojoBlueLattice({ canvasPoints, width, height, techniqueActive, gestureConfidence }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const draw = () => {
      timeRef.current += 0.04;
      const t = timeRef.current;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (!canvasPoints || canvasPoints.length < 21) {
        animRef.current = requestAnimationFrame(draw);
        return;
      }

      const alpha = gestureConfidence * (techniqueActive ? 1.0 : 0.7);
      if (alpha < 0.05) { animRef.current = requestAnimationFrame(draw); return; }

      // Palm center
      const cx = canvasPoints.slice(0, 5).reduce((a, p) => a + p.x, 0) / 5;
      const cy = canvasPoints.slice(0, 5).reduce((a, p) => a + p.y, 0) / 5;

      // Infinity symbol at palm
      ctx.save();
      ctx.globalAlpha = alpha * (0.4 + Math.sin(t * 2) * 0.2);
      ctx.strokeStyle = '#00d4ff';
      ctx.lineWidth = techniqueActive ? 2 : 1;
      ctx.shadowBlur = techniqueActive ? 20 : 10;
      ctx.shadowColor = 'rgba(0,212,255,0.8)';

      const r = 18 + Math.sin(t) * 4;
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2; a += 0.05) {
        const scale = r / (1 + Math.sin(a) ** 2);
        const x = cx + scale * Math.cos(a);
        const y = cy + scale * Math.sin(a) * Math.cos(a);
        if (a === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Expanding void rings
      if (techniqueActive) {
        for (let ring = 0; ring < 4; ring++) {
          const progress = ((t * 0.5 + ring * 0.25) % 1);
          const ringR = progress * 120;
          ctx.save();
          ctx.globalAlpha = (1 - progress) * 0.6;
          ctx.strokeStyle = '#00d4ff';
          ctx.lineWidth = 1.5;
          ctx.shadowBlur = 15;
          ctx.shadowColor = 'rgba(0,212,255,0.9)';
          ctx.beginPath();
          ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Lattice lines between knuckles — animated dash
      const knuckles = [canvasPoints[5], canvasPoints[9], canvasPoints[13], canvasPoints[17]];
      knuckles.forEach((a, i) => {
        const b = knuckles[(i + 1) % knuckles.length];
        if (!a || !b) return;
        ctx.save();
        ctx.globalAlpha = alpha * (0.3 + Math.sin(t * 3 + i) * 0.2);
        ctx.strokeStyle = '#40e0ff';
        ctx.lineWidth = 1;
        ctx.shadowBlur = 6;
        ctx.shadowColor = 'rgba(0,212,255,0.7)';
        ctx.setLineDash([3, 5]);
        ctx.lineDashOffset = -t * 8;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.restore();
      });

      // Blue dots at fingertips
      [4, 8, 12, 16, 20].forEach((idx, i) => {
        const pt = canvasPoints[idx];
        const pulse = (Math.sin(t * 4 + i * 1.2) + 1) / 2;
        const dotR = (techniqueActive ? 6 : 4) + pulse * 3;

        ctx.save();
        ctx.globalAlpha = alpha * (0.5 + pulse * 0.5);
        ctx.strokeStyle = '#00d4ff';
        ctx.lineWidth = 1.5;
        ctx.shadowBlur = 12;
        ctx.shadowColor = 'rgba(0,212,255,0.9)';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, dotR, 0, Math.PI * 2);
        ctx.stroke();

        // Inner filled dot
        ctx.fillStyle = '#80f0ff';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [canvasPoints, techniqueActive, gestureConfidence]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="absolute inset-0 pointer-events-none"
      style={{ mixBlendMode: 'screen', zIndex: 14 }}
    />
  );
}
