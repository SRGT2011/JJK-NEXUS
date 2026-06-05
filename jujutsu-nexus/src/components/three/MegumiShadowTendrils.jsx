import { useEffect, useRef } from 'react';

/**
 * MegumiShadowTendrils
 * Draws animated dark shadow tendrils growing from the hand for Megumi mode.
 */
export default function MegumiShadowTendrils({ canvasPoints, width, height, techniqueActive, gestureConfidence }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const timeRef = useRef(0);
  const tendrilsRef = useRef([]);

  // Build tendril paths from fingertip positions
  useEffect(() => {
    if (!canvasPoints) { tendrilsRef.current = []; return; }
    tendrilsRef.current = [4, 8, 12, 16, 20].map((idx, i) => ({
      baseX: canvasPoints[idx]?.x || 0,
      baseY: canvasPoints[idx]?.y || 0,
      phase: i * 1.2,
      length: 30 + i * 8,
      segments: 8,
    }));
  }, [canvasPoints]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const draw = () => {
      timeRef.current += 0.05;
      const t = timeRef.current;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const alpha = gestureConfidence * (techniqueActive ? 1.0 : 0.6);
      if (alpha < 0.05 || !canvasPoints || tendrilsRef.current.length === 0) {
        animRef.current = requestAnimationFrame(draw);
        return;
      }

      // Shadow pool beneath palm
      if (canvasPoints[9]) {
        const palmX = canvasPoints[9].x;
        const palmY = canvasPoints[9].y;
        const poolR = techniqueActive ? 80 : 50;
        const grad = ctx.createRadialGradient(palmX, palmY + 20, 0, palmX, palmY + 20, poolR);
        grad.addColorStop(0, `rgba(80,0,160,${alpha * 0.5})`);
        grad.addColorStop(0.5, `rgba(40,0,80,${alpha * 0.25})`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(palmX, palmY + 20, poolR, poolR * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Tendrils from fingertips
      tendrilsRef.current.forEach((tendril, ti) => {
        const tipX = canvasPoints[[4,8,12,16,20][ti]]?.x ?? tendril.baseX;
        const tipY = canvasPoints[[4,8,12,16,20][ti]]?.y ?? tendril.baseY;

        const points = [{ x: tipX, y: tipY }];
        for (let s = 1; s <= tendril.segments; s++) {
          const frac = s / tendril.segments;
          const noise = Math.sin(t * 2.5 + tendril.phase + s * 0.8) * 8 * frac;
          const noise2 = Math.cos(t * 2 + tendril.phase + s * 1.1) * 5 * frac;
          const len = tendril.length * (techniqueActive ? 1.6 : 1.0) * frac;
          points.push({
            x: tipX + noise + noise2,
            y: tipY - len + Math.sin(t + s) * 4,
          });
        }

        // Draw tendril as bezier path
        ctx.save();
        ctx.globalAlpha = alpha * (0.6 + Math.sin(t * 3 + ti) * 0.3);
        ctx.strokeStyle = `rgba(${techniqueActive ? '180,80,255' : '136,0,255'}, 1)`;
        ctx.lineWidth = techniqueActive ? 2.5 : 1.5;
        ctx.shadowBlur = techniqueActive ? 15 : 8;
        ctx.shadowColor = 'rgba(136,0,255,0.9)';
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length - 1; i++) {
          const cpx = (points[i].x + points[i + 1].x) / 2;
          const cpy = (points[i].y + points[i + 1].y) / 2;
          ctx.quadraticCurveTo(points[i].x, points[i].y, cpx, cpy);
        }
        ctx.stroke();

        // Hexagon tip
        const tip = points[points.length - 1];
        ctx.strokeStyle = '#aa44ff';
        ctx.globalAlpha = alpha * 0.8;
        ctx.shadowBlur = 10;
        const hexR = 4 + Math.sin(t * 4 + ti) * 2;
        ctx.beginPath();
        for (let h = 0; h < 6; h++) {
          const angle = (h / 6) * Math.PI * 2 + t;
          const hx = tip.x + hexR * Math.cos(angle);
          const hy = tip.y + hexR * Math.sin(angle);
          if (h === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      });

      // Shikigami shadow circles on ground when technique active
      if (techniqueActive) {
        [canvasPoints[0], canvasPoints[9]].forEach((pt, i) => {
          if (!pt) return;
          const r = 35 + Math.sin(t * 2 + i) * 10;
          ctx.save();
          ctx.globalAlpha = alpha * 0.4;
          ctx.strokeStyle = '#7700cc';
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 9]);
          ctx.lineDashOffset = -t * 5;
          ctx.shadowBlur = 8;
          ctx.shadowColor = 'rgba(119,0,204,0.8)';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        });
      }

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
