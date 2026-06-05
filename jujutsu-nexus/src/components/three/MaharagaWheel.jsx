import { useEffect, useRef } from 'react';

/**
 * MaharagaWheel
 * Renders Mahoraga's eight-handled sacred wheel centered on the palm,
 * with golden spokes, concentric rings, and adaptation sparks.
 */
export default function MaharagaWheel({ canvasPoints, width, height, techniqueActive, gestureConfidence }) {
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

      const alpha = gestureConfidence * (techniqueActive ? 1.0 : 0.65);
      if (alpha < 0.05 || !canvasPoints || canvasPoints.length < 21) {
        animRef.current = requestAnimationFrame(draw);
        return;
      }

      // Palm center
      const pIndices = [0, 5, 9, 13, 17];
      let cx = 0, cy = 0;
      pIndices.forEach((i) => { cx += canvasPoints[i].x; cy += canvasPoints[i].y; });
      cx /= pIndices.length; cy /= pIndices.length;

      const baseR = techniqueActive ? 70 : 50;
      const wheelR = baseR + Math.sin(t * 1.5) * 8;
      const spokes = 8;

      // Outer glow
      const grd = ctx.createRadialGradient(cx, cy, wheelR * 0.3, cx, cy, wheelR * 1.4);
      grd.addColorStop(0, `rgba(255,170,0,${alpha * 0.15})`);
      grd.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(cx, cy, wheelR * 1.4, 0, Math.PI * 2);
      ctx.fill();

      // Outer ring — rotates clockwise
      const outerAngle = t * 0.5;
      ctx.save();
      ctx.globalAlpha = alpha * 0.7;
      ctx.strokeStyle = '#ffaa00';
      ctx.lineWidth = techniqueActive ? 2.5 : 1.5;
      ctx.shadowBlur = 18;
      ctx.shadowColor = 'rgba(255,170,0,0.9)';
      ctx.setLineDash([8, 8]);
      ctx.lineDashOffset = -t * 15;
      ctx.beginPath();
      ctx.arc(cx, cy, wheelR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Inner ring — rotates counter-clockwise
      ctx.save();
      ctx.globalAlpha = alpha * 0.5;
      ctx.strokeStyle = '#ffcc44';
      ctx.lineWidth = 1;
      ctx.shadowBlur = 10;
      ctx.shadowColor = 'rgba(255,204,68,0.8)';
      ctx.setLineDash([4, 12]);
      ctx.lineDashOffset = t * 10;
      ctx.beginPath();
      ctx.arc(cx, cy, wheelR * 0.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Spokes
      for (let s = 0; s < spokes; s++) {
        const angle = (s / spokes) * Math.PI * 2 + outerAngle;
        const innerR = wheelR * 0.12;
        const pulse = Math.sin(t * 3 + s * 0.8) * 0.3 + 0.7;

        ctx.save();
        ctx.globalAlpha = alpha * pulse;
        ctx.strokeStyle = '#ffaa00';
        ctx.lineWidth = techniqueActive ? 2 : 1.2;
        ctx.shadowBlur = 12;
        ctx.shadowColor = 'rgba(255,170,0,0.9)';
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(
          cx + innerR * Math.cos(angle),
          cy + innerR * Math.sin(angle)
        );
        ctx.lineTo(
          cx + wheelR * Math.cos(angle),
          cy + wheelR * Math.sin(angle)
        );
        ctx.stroke();
        ctx.restore();

        // Spoke tips — eight-pointed star segments
        const tipX = cx + wheelR * Math.cos(angle);
        const tipY = cy + wheelR * Math.sin(angle);
        const starR = techniqueActive ? 6 : 4;

        ctx.save();
        ctx.globalAlpha = alpha * (0.6 + Math.sin(t * 4 + s) * 0.3);
        ctx.fillStyle = '#ffdd66';
        ctx.shadowBlur = 12;
        ctx.shadowColor = 'rgba(255,220,80,1)';
        ctx.beginPath();
        for (let st = 0; st < 4; st++) {
          const a1 = angle + (st / 4) * Math.PI * 2;
          const a2 = a1 + Math.PI / 4;
          ctx.lineTo(tipX + starR * Math.cos(a1), tipY + starR * Math.sin(a1));
          ctx.lineTo(tipX + starR * 0.4 * Math.cos(a2), tipY + starR * 0.4 * Math.sin(a2));
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Center hub
      const hubR = wheelR * 0.12;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ffaa00';
      ctx.shadowBlur = 20;
      ctx.shadowColor = 'rgba(255,170,0,1)';
      ctx.beginPath();
      ctx.arc(cx, cy, hubR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Adaptation sparks when technique fires
      if (techniqueActive) {
        for (let sp = 0; sp < 8; sp++) {
          const sparkAngle = (sp / 8) * Math.PI * 2 + t * 6;
          const sparkR = wheelR * 0.8 + Math.sin(t * 8 + sp) * 15;
          const sparkX = cx + sparkR * Math.cos(sparkAngle);
          const sparkY = cy + sparkR * Math.sin(sparkAngle);

          ctx.save();
          ctx.globalAlpha = alpha * (0.4 + Math.random() * 0.6);
          ctx.fillStyle = '#ffcc44';
          ctx.shadowBlur = 15;
          ctx.shadowColor = 'rgba(255,204,68,1)';
          ctx.beginPath();
          ctx.arc(sparkX, sparkY, 2 + Math.random() * 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Golden dots at fingertips
      [4, 8, 12, 16, 20].forEach((idx, i) => {
        const pt = canvasPoints[idx];
        if (!pt) return;
        const pulse = (Math.sin(t * 3 + i * 1.2) + 1) / 2;
        const r = (techniqueActive ? 7 : 4) + pulse * 3;

        ctx.save();
        ctx.globalAlpha = alpha * (0.6 + pulse * 0.4);
        ctx.strokeStyle = '#ffaa00';
        ctx.lineWidth = 1.5;
        ctx.shadowBlur = 14;
        ctx.shadowColor = 'rgba(255,170,0,0.9)';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#ffdd66';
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
