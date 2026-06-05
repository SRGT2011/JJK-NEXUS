import { useEffect, useRef, useCallback } from 'react';
import useStore from '../../stores/useStore';

const modeColors = {
  sukuna:   { a: '#ff0040', b: '#ff4080', c: '#cc0030' },
  gojo:     { a: '#00d4ff', b: '#80f0ff', c: '#0066ff' },
  megumi:   { a: '#8800ff', b: '#aa44ff', c: '#6600cc' },
  mahoraga: { a: '#ffaa00', b: '#ffcc44', c: '#ff8800' },
};

class Particle {
  constructor({ x, y, vx, vy, life, decay, size, color, glow, shape = 'circle', rotation = 0, rotSpeed = 0 }) {
    this.x = x; this.y = y;
    this.vx = vx; this.vy = vy;
    this.life = life;
    this.maxLife = life;
    this.decay = decay;
    this.size = size;
    this.color = color;
    this.glow = glow || color;
    this.shape = shape;
    this.rotation = rotation;
    this.rotSpeed = rotSpeed;
    this.gravity = 0.04;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravity;
    this.vx *= 0.98;
    this.life -= this.decay;
    this.rotation += this.rotSpeed;
    return this.life > 0;
  }

  draw(ctx) {
    const alpha = Math.pow(this.life / this.maxLife, 0.7);
    const size = this.size * alpha;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 12;
    ctx.shadowColor = this.glow;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    if (this.shape === 'diamond') {
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.lineTo(size * 0.6, 0);
      ctx.lineTo(0, size);
      ctx.lineTo(-size * 0.6, 0);
      ctx.closePath();
      ctx.fill();
    } else if (this.shape === 'star') {
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        ctx.lineTo(Math.cos(a) * size, Math.sin(a) * size);
        ctx.lineTo(Math.cos(a + Math.PI / 4) * size * 0.4, Math.sin(a + Math.PI / 4) * size * 0.4);
      }
      ctx.closePath();
      ctx.fill();
    } else if (this.shape === 'line') {
      ctx.strokeStyle = this.color;
      ctx.lineWidth = size * 0.3;
      ctx.beginPath();
      ctx.moveTo(-size, 0);
      ctx.lineTo(size, 0);
      ctx.stroke();
    } else {
      // Circle (default)
      ctx.beginPath();
      ctx.arc(0, 0, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

// Emitter that produces ambient floating particles
class AmbientEmitter {
  constructor({ x, y, color, rate, mode }) {
    this.x = x; this.y = y;
    this.color = color;
    this.rate = rate;
    this.mode = mode;
    this.timer = 0;
  }

  update(particles) {
    this.timer++;
    if (this.timer % Math.max(1, Math.floor(1 / this.rate)) !== 0) return;

    const shapes = { sukuna: 'diamond', gojo: 'circle', megumi: 'star', mahoraga: 'diamond' };
    particles.push(new Particle({
      x: this.x + (Math.random() - 0.5) * 20,
      y: this.y + (Math.random() - 0.5) * 20,
      vx: (Math.random() - 0.5) * 1.5,
      vy: -Math.random() * 2 - 0.5,
      life: 60 + Math.random() * 60,
      decay: 1,
      size: 1 + Math.random() * 3,
      color: this.color,
      glow: this.color,
      shape: shapes[this.mode] || 'circle',
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.1,
    }));
  }
}

// Burst: creates explosive particle spray from a point
function createBurst(x, y, count, colors, options = {}) {
  const particles = [];
  const { size = 6, speed = 8, shape = 'circle', gravity = true } = options;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const spd = speed * (0.5 + Math.random() * 0.5);
    particles.push(new Particle({
      x, y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - (gravity ? 1 : 0),
      life: 40 + Math.random() * 60,
      decay: 1,
      size: 2 + Math.random() * size,
      color: colors[Math.floor(Math.random() * colors.length)],
      glow: colors[0],
      shape,
      rotation: angle,
      rotSpeed: (Math.random() - 0.5) * 0.15,
    }));
  }
  return particles;
}

// Shockwave ring effect
function createShockwave(ctx, x, y, radius, color) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.globalAlpha = Math.max(0, 1 - radius / 200);
  ctx.shadowBlur = 20;
  ctx.shadowColor = color;
  ctx.stroke();
  ctx.restore();
}

export default function ParticleSystem() {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const shockwavesRef = useRef([]);
  const emittersRef = useRef([]);
  const animRef = useRef(null);
  const lastTechniqueRef = useRef(null);
  const { activeMode, techniqueActive, activeTechnique, handData, settings } = useStore();
  const colors = modeColors[activeMode] || modeColors.gojo;

  // Spawn technique burst
  useEffect(() => {
    if (!techniqueActive || activeTechnique === lastTechniqueRef.current) return;
    lastTechniqueRef.current = activeTechnique;

    if (!settings.particlesEnabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const cx = canvas.width * 0.5;
    const cy = canvas.height * 0.6;

    const techBursts = {
      malevolentShrine: () => {
        // Red explosive slashes
        const burst = createBurst(cx, cy, 40, [colors.a, colors.b, colors.c], { size: 12, speed: 15, shape: 'line' });
        particlesRef.current.push(...burst);
        for (let i = 0; i < 3; i++) {
          shockwavesRef.current.push({ x: cx, y: cy, r: 0, maxR: 200 + i * 80, color: colors.a, speed: 8 + i * 4 });
        }
      },
      unlimitedVoid: () => {
        // Blue spreading circles
        const burst = createBurst(cx, cy, 60, [colors.a, colors.b, '#ffffff'], { size: 8, speed: 10, shape: 'circle', gravity: false });
        particlesRef.current.push(...burst);
        for (let i = 0; i < 5; i++) {
          shockwavesRef.current.push({ x: cx, y: cy, r: i * 30, maxR: 300, color: colors.a, speed: 6 });
        }
      },
      chimeraShadowGarden: () => {
        // Purple shadow fragments
        const burst = createBurst(cx, cy, 35, [colors.a, colors.b, '#220044'], { size: 10, speed: 8, shape: 'star' });
        particlesRef.current.push(...burst);
        shockwavesRef.current.push({ x: cx, y: cy, r: 0, maxR: 250, color: colors.a, speed: 6 });
      },
      hollowPurple: () => {
        // Purple-red mixed beam burst
        const burst = createBurst(cx, cy, 80, ['#ff0040', '#0066ff', '#cc44ff', '#ffffff'], { size: 14, speed: 18, shape: 'circle', gravity: false });
        particlesRef.current.push(...burst);
        for (let i = 0; i < 6; i++) {
          shockwavesRef.current.push({ x: cx, y: cy, r: 0, maxR: 400, color: '#cc44ff', speed: 12 + i * 3 });
        }
      },
      blackFlash: () => {
        // White/black compressed burst
        const burst = createBurst(cx, cy, 30, ['#ffffff', '#888888', '#000000'], { size: 8, speed: 20, shape: 'diamond' });
        particlesRef.current.push(...burst);
        shockwavesRef.current.push({ x: cx, y: cy, r: 0, maxR: 150, color: '#ffffff', speed: 15 });
      },
      maharagaAdaptation: () => {
        // Golden wheel burst
        const burst = createBurst(cx, cy, 50, ['#ffaa00', '#ffcc44', '#ff8800'], { size: 10, speed: 12, shape: 'diamond' });
        particlesRef.current.push(...burst);
        for (let i = 0; i < 4; i++) {
          shockwavesRef.current.push({ x: cx, y: cy, r: i * 20, maxR: 220, color: '#ffaa00', speed: 7 });
        }
      },
    };

    const fn = techBursts[activeTechnique];
    if (fn) fn();
  }, [techniqueActive, activeTechnique, colors, settings.particlesEnabled]);

  // Update ambient emitters based on hand position
  useEffect(() => {
    if (!handData?.landmarks || !settings.particlesEnabled) {
      emittersRef.current = [];
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Fingertip emitters
    const fingertips = [4, 8, 12, 16, 20];
    emittersRef.current = fingertips.map((idx) => {
      const lm = handData.landmarks[idx];
      return new AmbientEmitter({
        x: (1 - lm.x) * canvas.width,
        y: lm.y * canvas.height,
        color: colors.a,
        rate: 0.3,
        mode: activeMode,
      });
    });
  }, [handData, activeMode, colors, settings.particlesEnabled]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) { animRef.current = requestAnimationFrame(draw); return; }
    const ctx = canvas.getContext('2d');

    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!settings.particlesEnabled) { animRef.current = requestAnimationFrame(draw); return; }

    // Update and draw shockwaves
    shockwavesRef.current = shockwavesRef.current.filter((sw) => {
      sw.r += sw.speed;
      if (sw.r > sw.maxR) return false;
      createShockwave(ctx, sw.x, sw.y, sw.r, sw.color);
      return true;
    });

    // Update ambient emitters
    emittersRef.current.forEach((em) => em.update(particlesRef.current));

    // Update and draw particles
    particlesRef.current = particlesRef.current.filter((p) => {
      const alive = p.update();
      if (alive) p.draw(ctx);
      return alive;
    });

    // Cap particle count for performance
    if (particlesRef.current.length > 600) {
      particlesRef.current = particlesRef.current.slice(-600);
    }

    animRef.current = requestAnimationFrame(draw);
  }, [settings.particlesEnabled]);

  useEffect(() => {
    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [draw]);

  // Resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ mixBlendMode: 'screen', zIndex: 30, width: '100%', height: '100%' }}
    />
  );
}
