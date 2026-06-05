import { useEffect, useRef, useCallback } from 'react';
import useStore from '../stores/useStore';
import { getPalmCenter, getHandRotation } from '../hooks/useHandTracking';

// Landmark connection pairs (MediaPipe hand skeleton)
const CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],        // Index
  [0, 9], [9, 10], [10, 11], [11, 12],   // Middle
  [0, 13], [13, 14], [14, 15], [15, 16], // Ring
  [0, 17], [17, 18], [18, 19], [19, 20], // Pinky
  [5, 9], [9, 13], [13, 17],             // Palm
  [5, 17],                                // Palm base
];

const FINGERTIP_INDICES = [4, 8, 12, 16, 20];
const KNUCKLE_INDICES = [1, 5, 9, 13, 17];

// Mode-specific visual configs
const MODE_CONFIGS = {
  sukuna: {
    nodeColor: '#ff0040',
    streamColor: '#ff2060',
    glowColor: 'rgba(255, 0, 64, 0.8)',
    particleColor: '#ff4080',
    pulseColor: 'rgba(255, 0, 32, 0.4)',
    symbol: '✦',
    name: 'CURSED ENERGY: MALEVOLENT',
  },
  gojo: {
    nodeColor: '#00d4ff',
    streamColor: '#40e0ff',
    glowColor: 'rgba(0, 212, 255, 0.8)',
    particleColor: '#80f0ff',
    pulseColor: 'rgba(0, 180, 255, 0.3)',
    symbol: '◈',
    name: 'INFINITY LATTICE: ACTIVE',
  },
  megumi: {
    nodeColor: '#8b00ff',
    streamColor: '#6600cc',
    glowColor: 'rgba(130, 0, 255, 0.8)',
    particleColor: '#aa44ff',
    pulseColor: 'rgba(100, 0, 200, 0.35)',
    symbol: '⬡',
    name: 'TEN SHADOWS: MANIFESTING',
  },
  mahoraga: {
    nodeColor: '#ffaa00',
    streamColor: '#ffcc44',
    glowColor: 'rgba(255, 170, 0, 0.8)',
    particleColor: '#ffdd88',
    pulseColor: 'rgba(255, 140, 0, 0.35)',
    symbol: '⊛',
    name: 'DIVINE GENERAL: ADAPTED',
  },
};

export default function CursedEnergyCanvas({ videoRef, width = 1280, height = 720 }) {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const timeRef = useRef(0);
  const animRef = useRef(null);
  const { handData, activeMode, currentGesture, techniqueActive, gestureConfidence } = useStore();

  const spawnParticles = useCallback((x, y, color, count = 5) => {
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        x, y,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4 - 1,
        life: 1,
        decay: 0.02 + Math.random() * 0.04,
        size: 2 + Math.random() * 3,
        color,
      });
    }
    // Cap particles
    if (particlesRef.current.length > 200) {
      particlesRef.current = particlesRef.current.slice(-200);
    }
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const t = timeRef.current;
    timeRef.current += 0.05;

    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const mode = MODE_CONFIGS[activeMode] || MODE_CONFIGS.gojo;
    const landmarks = handData?.landmarks;

    // Draw particles
    particlesRef.current = particlesRef.current.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy -= 0.05; // slight upward drift
      p.life -= p.decay;
      if (p.life <= 0) return false;

      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    });

    if (!landmarks) return;

    // Map normalized coords to canvas
    const toCanvas = (lm) => ({
      x: (1 - lm.x) * canvas.width, // mirror
      y: lm.y * canvas.height,
    });

    const pts = landmarks.map(toCanvas);
    const palmCenter = toCanvas(getPalmCenter(landmarks));

    // === SUKUNA MODE: Black markings + slash trails ===
    if (activeMode === 'sukuna') {
      drawSukunaOverlay(ctx, pts, palmCenter, t, mode, techniqueActive);
    }
    // === GOJO MODE: Blue energy lattice + infinity particles ===
    else if (activeMode === 'gojo') {
      drawGojoOverlay(ctx, pts, palmCenter, t, mode, techniqueActive);
    }
    // === MEGUMI MODE: Shadow network + smoke ===
    else if (activeMode === 'megumi') {
      drawMegumiOverlay(ctx, pts, palmCenter, t, mode, techniqueActive);
    }
    // === MAHORAGA MODE: Golden wheel + sacred symbols ===
    else if (activeMode === 'mahoraga') {
      drawMaharagaOverlay(ctx, pts, palmCenter, t, mode, techniqueActive);
    }

    // Spawn ambient particles from fingertips
    FINGERTIP_INDICES.forEach((idx, i) => {
      if (Math.random() < 0.3) {
        spawnParticles(pts[idx].x, pts[idx].y, mode.particleColor, 1);
      }
    });

    // If technique active, burst particles
    if (techniqueActive && Math.random() < 0.5) {
      spawnParticles(palmCenter.x, palmCenter.y, mode.glowColor, 8);
    }

    // Gesture confidence ring around palm
    if (gestureConfidence > 0.5) {
      const radius = 40 + gestureConfidence * 30;
      ctx.save();
      ctx.globalAlpha = gestureConfidence * 0.6;
      ctx.strokeStyle = mode.nodeColor;
      ctx.lineWidth = 2;
      ctx.shadowBlur = 15;
      ctx.shadowColor = mode.glowColor;
      ctx.setLineDash([4, 4]);
      ctx.lineDashOffset = -t * 5;
      ctx.beginPath();
      ctx.arc(palmCenter.x, palmCenter.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    animRef.current = requestAnimationFrame(draw);
  }, [handData, activeMode, techniqueActive, gestureConfidence, spawnParticles]);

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
      style={{ mixBlendMode: 'screen', zIndex: 10 }}
    />
  );
}

// ===== MODE-SPECIFIC DRAW FUNCTIONS =====

function drawSukunaOverlay(ctx, pts, palm, t, mode, active) {
  // Energy connections
  CONNECTIONS.forEach(([a, b]) => {
    const grad = ctx.createLinearGradient(pts[a].x, pts[a].y, pts[b].x, pts[b].y);
    grad.addColorStop(0, 'rgba(255, 0, 64, 0.9)');
    grad.addColorStop(0.5, 'rgba(180, 0, 40, 0.5)');
    grad.addColorStop(1, 'rgba(255, 0, 64, 0.9)');

    ctx.save();
    ctx.strokeStyle = grad;
    ctx.lineWidth = active ? 3 : 1.5;
    ctx.shadowBlur = active ? 20 : 8;
    ctx.shadowColor = '#ff0040';
    // Animated dash
    ctx.setLineDash([6, 4]);
    ctx.lineDashOffset = -t * 8;
    ctx.beginPath();
    ctx.moveTo(pts[a].x, pts[a].y);
    ctx.lineTo(pts[b].x, pts[b].y);
    ctx.stroke();
    ctx.restore();
  });

  // Nodes at landmarks
  pts.forEach((p, i) => {
    const isTip = FINGERTIP_INDICES.includes(i);
    const size = isTip ? 6 : 3;
    const pulse = Math.sin(t * 3 + i) * 0.5 + 0.5;

    ctx.save();
    ctx.shadowBlur = isTip ? 20 : 10;
    ctx.shadowColor = '#ff0040';
    ctx.fillStyle = isTip ? '#ff4080' : '#cc0030';
    ctx.globalAlpha = 0.7 + pulse * 0.3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, size + pulse * 2, 0, Math.PI * 2);
    ctx.fill();

    // Diamond shape on tips
    if (isTip) {
      ctx.strokeStyle = '#ff0040';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.8;
      const d = 10 + pulse * 4;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - d);
      ctx.lineTo(p.x + d, p.y);
      ctx.lineTo(p.x, p.y + d);
      ctx.lineTo(p.x - d, p.y);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  });

  // Sukuna markings on palm - tattooed lines
  const markings = [
    [pts[0], pts[9]],
    [pts[5], pts[17]],
  ];
  markings.forEach(([a, b]) => {
    ctx.save();
    ctx.strokeStyle = `rgba(255, 0, 64, ${0.4 + Math.sin(t * 2) * 0.2})`;
    ctx.lineWidth = 4;
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#ff0040';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.restore();
  });

  // Domain slash trails when active
  if (active) {
    for (let i = 0; i < 3; i++) {
      const angle = t * 5 + (i * Math.PI * 2) / 3;
      const r = 60 + i * 20;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 0, 64, ${0.8 - i * 0.2})`;
      ctx.lineWidth = 3 - i;
      ctx.shadowBlur = 20;
      ctx.shadowColor = '#ff0040';
      ctx.beginPath();
      ctx.arc(palm.x, palm.y, r, angle, angle + Math.PI * 0.4);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawGojoOverlay(ctx, pts, palm, t, mode, active) {
  // Infinity lattice - hexagonal energy web
  CONNECTIONS.forEach(([a, b]) => {
    const flow = (Math.sin(t * 4 + a * 0.5) + 1) / 2;
    ctx.save();
    ctx.strokeStyle = `rgba(0, ${Math.floor(180 + flow * 75)}, 255, ${0.6 + flow * 0.4})`;
    ctx.lineWidth = active ? 2.5 : 1.5;
    ctx.shadowBlur = active ? 25 : 12;
    ctx.shadowColor = '#00d4ff';
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(pts[a].x, pts[a].y);

    // Bezier curve for flowing effect
    const cx = (pts[a].x + pts[b].x) / 2 + Math.sin(t * 3 + a) * 5;
    const cy = (pts[a].y + pts[b].y) / 2 + Math.cos(t * 3 + b) * 5;
    ctx.quadraticCurveTo(cx, cy, pts[b].x, pts[b].y);
    ctx.stroke();
    ctx.restore();
  });

  // Nodes: glowing circles
  pts.forEach((p, i) => {
    const isTip = FINGERTIP_INDICES.includes(i);
    const pulse = (Math.sin(t * 3 + i * 0.7) + 1) / 2;
    const size = isTip ? 7 : 4;

    ctx.save();
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#00d4ff';

    // Outer ring
    ctx.strokeStyle = `rgba(0, 212, 255, ${0.5 + pulse * 0.5})`;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(p.x, p.y, size + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();

    // Inner core
    ctx.fillStyle = '#80f0ff';
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(p.x, p.y, size * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Infinity symbol at palm center
  ctx.save();
  ctx.strokeStyle = `rgba(0, 212, 255, ${0.4 + Math.sin(t * 2) * 0.2})`;
  ctx.lineWidth = 2;
  ctx.shadowBlur = 15;
  ctx.shadowColor = '#00d4ff';
  const r = 20 + Math.sin(t) * 5;
  ctx.beginPath();
  // Figure-8 infinity
  for (let a = 0; a <= Math.PI * 2; a += 0.05) {
    const scale = r / (1 + Math.sin(a) * Math.sin(a));
    const x = palm.x + scale * Math.cos(a);
    const y = palm.y + scale * Math.sin(a) * Math.cos(a);
    if (a === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  // Spatial distortion rings when active
  if (active) {
    for (let i = 0; i < 5; i++) {
      const progress = ((t * 0.5 + i * 0.2) % 1);
      const r = progress * 150;
      ctx.save();
      ctx.globalAlpha = (1 - progress) * 0.7;
      ctx.strokeStyle = '#00d4ff';
      ctx.lineWidth = 2;
      ctx.shadowBlur = 20;
      ctx.shadowColor = '#00d4ff';
      ctx.beginPath();
      ctx.arc(palm.x, palm.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawMegumiOverlay(ctx, pts, palm, t, mode, active) {
  // Shadow network - dark tendrils
  CONNECTIONS.forEach(([a, b]) => {
    const smoke = Math.random() < 0.1;
    ctx.save();
    ctx.strokeStyle = smoke
      ? `rgba(120, 0, 200, 0.3)`
      : `rgba(100, 0, 180, ${0.5 + Math.sin(t * 2 + a) * 0.3})`;
    ctx.lineWidth = active ? 3 : 1.5;
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#6600cc';
    ctx.setLineDash([3, 6]);
    ctx.lineDashOffset = t * -4;
    ctx.beginPath();
    ctx.moveTo(pts[a].x, pts[a].y);
    ctx.lineTo(pts[b].x, pts[b].y);
    ctx.stroke();
    ctx.restore();
  });

  // Shadow nodes - jagged stars
  pts.forEach((p, i) => {
    const isTip = FINGERTIP_INDICES.includes(i);
    const pulse = (Math.sin(t * 4 + i) + 1) / 2;

    ctx.save();
    ctx.shadowBlur = 18;
    ctx.shadowColor = '#8800ff';
    ctx.fillStyle = isTip ? '#aa44ff' : '#7700cc';
    ctx.globalAlpha = 0.7 + pulse * 0.3;

    // Draw hexagon on tips
    if (isTip) {
      const r = 6 + pulse * 3;
      ctx.beginPath();
      for (let s = 0; s < 6; s++) {
        const angle = (s / 6) * Math.PI * 2 + t;
        const x = p.x + r * Math.cos(angle);
        const y = p.y + r * Math.sin(angle);
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3 + pulse, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });

  // Ten shadows symbols
  const symbols = ['✦', '⬡', '✧', '◈', '⬢', '✦', '◇', '⬡', '✧', '◈'];
  FINGERTIP_INDICES.forEach((idx, i) => {
    ctx.save();
    ctx.fillStyle = `rgba(160, 80, 255, ${0.4 + Math.sin(t + i) * 0.3})`;
    ctx.font = `${12 + Math.sin(t * 2 + i) * 3}px monospace`;
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#8800ff';
    ctx.fillText(symbols[i], pts[idx].x - 6, pts[idx].y - 12);
    ctx.restore();
  });

  // Domain: expanding shadow circle
  if (active) {
    ctx.save();
    const shadowRadius = 80 + Math.sin(t * 3) * 20;
    const grad = ctx.createRadialGradient(palm.x, palm.y, 0, palm.x, palm.y, shadowRadius);
    grad.addColorStop(0, 'rgba(80, 0, 160, 0.6)');
    grad.addColorStop(0.6, 'rgba(40, 0, 80, 0.3)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(palm.x, palm.y, shadowRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawMaharagaOverlay(ctx, pts, palm, t, mode, active) {
  // Golden connections
  CONNECTIONS.forEach(([a, b]) => {
    const bright = (Math.sin(t * 3 + a + b) + 1) / 2;
    ctx.save();
    ctx.strokeStyle = `rgba(255, ${Math.floor(160 + bright * 70)}, 0, ${0.7 + bright * 0.3})`;
    ctx.lineWidth = active ? 3 : 2;
    ctx.shadowBlur = 18;
    ctx.shadowColor = '#ffaa00';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[a].x, pts[a].y);
    ctx.lineTo(pts[b].x, pts[b].y);
    ctx.stroke();
    ctx.restore();
  });

  // Sacred nodes - sun shapes
  pts.forEach((p, i) => {
    const isTip = FINGERTIP_INDICES.includes(i);
    const pulse = (Math.sin(t * 3 + i * 0.8) + 1) / 2;

    ctx.save();
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#ffaa00';

    if (isTip) {
      // Eight-pointed star
      const r1 = 8 + pulse * 4;
      const r2 = r1 * 0.5;
      ctx.fillStyle = `rgba(255, 200, 50, ${0.8 + pulse * 0.2})`;
      ctx.beginPath();
      for (let s = 0; s < 8; s++) {
        const a1 = (s / 8) * Math.PI * 2 + t * 0.5;
        const a2 = a1 + Math.PI / 8;
        ctx.lineTo(p.x + r1 * Math.cos(a1), p.y + r1 * Math.sin(a1));
        ctx.lineTo(p.x + r2 * Math.cos(a2), p.y + r2 * Math.sin(a2));
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = '#ffaa00';
      ctx.globalAlpha = 0.8 + pulse * 0.2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });

  // Mahoraga wheel at palm
  const wheelR = 50 + (active ? 20 : 0);
  const spokes = 8;
  ctx.save();
  ctx.strokeStyle = `rgba(255, 170, 0, ${0.5 + Math.sin(t * 2) * 0.2})`;
  ctx.lineWidth = 2;
  ctx.shadowBlur = 20;
  ctx.shadowColor = '#ffaa00';

  // Outer ring
  ctx.beginPath();
  ctx.arc(palm.x, palm.y, wheelR, 0, Math.PI * 2);
  ctx.stroke();

  // Inner ring
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.arc(palm.x, palm.y, wheelR * 0.6, 0, Math.PI * 2);
  ctx.stroke();

  // Spokes
  for (let s = 0; s < spokes; s++) {
    const angle = (s / spokes) * Math.PI * 2 + t * 0.3;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.moveTo(palm.x, palm.y);
    ctx.lineTo(palm.x + wheelR * Math.cos(angle), palm.y + wheelR * Math.sin(angle));
    ctx.stroke();
  }
  ctx.restore();

  // Sacred Sanskrit-like symbols at fingertips
  const sacredSyms = ['ॐ', '卍', '⊕', '✦', '☸'];
  FINGERTIP_INDICES.forEach((idx, i) => {
    ctx.save();
    ctx.fillStyle = `rgba(255, 200, 80, ${0.6 + Math.sin(t * 2 + i) * 0.3})`;
    ctx.font = `${11 + Math.sin(t + i) * 2}px monospace`;
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#ffaa00';
    ctx.fillText(sacredSyms[i], pts[idx].x - 6, pts[idx].y - 14);
    ctx.restore();
  });
}
