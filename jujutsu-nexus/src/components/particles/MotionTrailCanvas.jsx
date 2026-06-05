import { useEffect, useRef, useCallback } from 'react';
import useStore from '../../stores/useStore';
import { palmTracker, wristTracker, indexTipTracker, updateTrackers } from '../../utils/gestureTrajectory';

const modeColors = {
  sukuna: { primary: '#ff0040', secondary: '#ff2060', glow: 'rgba(255,0,64,0.8)' },
  gojo:   { primary: '#00d4ff', secondary: '#40e0ff', glow: 'rgba(0,212,255,0.8)' },
  megumi: { primary: '#8800ff', secondary: '#aa44ff', glow: 'rgba(136,0,255,0.8)' },
  mahoraga: { primary: '#ffaa00', secondary: '#ffcc44', glow: 'rgba(255,170,0,0.8)' },
};

export default function MotionTrailCanvas({ width = 1280, height = 720 }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const { handData, activeMode, techniqueActive, currentGesture } = useStore();
  const colors = modeColors[activeMode] || modeColors.gojo;

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Update trajectory trackers from hand data
    updateTrackers(handData?.landmarks);

    // Fade out old content
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const toCanvas = (pt) => ({
      x: (1 - pt.x) * canvas.width,
      y: pt.y * canvas.height,
    });

    // Draw palm trajectory trail
    const palmPts = palmTracker.getTrailPoints(30);
    if (palmPts.length >= 2) {
      const now = Date.now();
      ctx.save();
      for (let i = 1; i < palmPts.length; i++) {
        const a = toCanvas(palmPts[i - 1]);
        const b = toCanvas(palmPts[i]);
        const age = (now - palmPts[i].t) / palmTracker.maxAge;
        const alpha = Math.max(0, 1 - age);
        const width = (1 - age) * (techniqueActive ? 6 : 3);

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = colors.primary;
        ctx.lineWidth = width;
        ctx.globalAlpha = alpha * 0.8;
        ctx.shadowBlur = techniqueActive ? 20 : 8;
        ctx.shadowColor = colors.glow;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw index finger tip trail (more precise, thinner)
    const tipPts = indexTipTracker.getTrailPoints(25);
    if (tipPts.length >= 2) {
      const now = Date.now();
      ctx.save();
      for (let i = 1; i < tipPts.length; i++) {
        const a = toCanvas(tipPts[i - 1]);
        const b = toCanvas(tipPts[i]);
        const age = (now - tipPts[i].t) / indexTipTracker.maxAge;
        const alpha = Math.max(0, 1 - age) * 0.5;

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = colors.secondary;
        ctx.lineWidth = (1 - age) * 1.5;
        ctx.globalAlpha = alpha;
        ctx.shadowBlur = 6;
        ctx.shadowColor = colors.glow;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw gesture detection indicator at trail end
    const speed = palmTracker.currentSpeed();
    const circleConf = palmTracker.detectCircle();
    const swipeH = palmTracker.detectSwipe(0.12);
    const swipeV = palmTracker.detectVerticalSwipe(0.12);

    if (palmPts.length > 0) {
      const tip = toCanvas(palmPts[palmPts.length - 1]);

      // Speed pulse
      if (speed > 0.3) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, 4 + speed * 12, 0, Math.PI * 2);
        ctx.strokeStyle = colors.primary;
        ctx.lineWidth = 1;
        ctx.globalAlpha = speed * 0.7;
        ctx.shadowBlur = 10;
        ctx.shadowColor = colors.glow;
        ctx.stroke();
        ctx.restore();
      }

      // Circle detected indicator
      if (circleConf > 0.5) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, 30, 0, Math.PI * 2);
        ctx.strokeStyle = colors.primary;
        ctx.lineWidth = 2;
        ctx.globalAlpha = circleConf * 0.6;
        ctx.setLineDash([4, 8]);
        ctx.shadowBlur = 15;
        ctx.shadowColor = colors.glow;
        ctx.stroke();
        ctx.restore();
      }

      // Swipe arrows
      if (swipeH || swipeV) {
        ctx.save();
        ctx.font = `bold ${16 + speed * 10}px monospace`;
        ctx.fillStyle = colors.primary;
        ctx.globalAlpha = 0.9;
        ctx.shadowBlur = 10;
        ctx.shadowColor = colors.glow;
        const arrows = { left: '←', right: '→', up: '↑', down: '↓' };
        const arrow = arrows[swipeH || swipeV];
        if (arrow) ctx.fillText(arrow, tip.x + 15, tip.y - 15);
        ctx.restore();
      }
    }

    // Technique activation burst - radial lines from palm
    if (techniqueActive && palmPts.length > 0) {
      const center = toCanvas(palmPts[palmPts.length - 1]);
      const burstRays = 16;
      ctx.save();
      for (let r = 0; r < burstRays; r++) {
        const angle = (r / burstRays) * Math.PI * 2;
        const len = 20 + Math.random() * 60;
        ctx.beginPath();
        ctx.moveTo(center.x, center.y);
        ctx.lineTo(center.x + Math.cos(angle) * len, center.y + Math.sin(angle) * len);
        ctx.strokeStyle = colors.primary;
        ctx.lineWidth = 1 + Math.random() * 2;
        ctx.globalAlpha = Math.random() * 0.8;
        ctx.shadowBlur = 15;
        ctx.shadowColor = colors.glow;
        ctx.stroke();
      }
      ctx.restore();
    }

    animRef.current = requestAnimationFrame(draw);
  }, [handData, activeMode, techniqueActive, currentGesture, colors]);

  useEffect(() => {
    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [draw]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="absolute inset-0 pointer-events-none"
      style={{ mixBlendMode: 'screen', zIndex: 12 }}
    />
  );
}
