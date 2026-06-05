/**
 * Nexus utility functions
 */

// ---- MATH ----

export function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothStep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function dist2D(ax, ay, bx, by) {
  const dx = ax - bx, dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy);
}

export function dist3D(a, b) {
  const dx = a.x - b.x, dy = a.y - b.y, dz = (a.z || 0) - (b.z || 0);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function angle2D(ax, ay, bx, by) {
  return Math.atan2(by - ay, bx - ax);
}

export function normalizeAngle(rad) {
  while (rad > Math.PI) rad -= Math.PI * 2;
  while (rad < -Math.PI) rad += Math.PI * 2;
  return rad;
}

export function mapRange(val, inMin, inMax, outMin, outMax) {
  return outMin + ((val - inMin) / (inMax - inMin)) * (outMax - outMin);
}

export function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

export function randomInt(min, max) {
  return Math.floor(randomBetween(min, max + 1));
}

// ---- COLOR ----

export function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  } : null;
}

export function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}

export function hexToRgba(hex, alpha) {
  const rgb = hexToRgb(hex);
  if (!rgb) return `rgba(0,0,0,${alpha})`;
  return `rgba(${rgb.r},${rgb.g},${rgb.b},${alpha})`;
}

export function lerpColor(hexA, hexB, t) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  if (!a || !b) return hexA;
  return rgbToHex(
    lerp(a.r, b.r, t),
    lerp(a.g, b.g, t),
    lerp(a.b, b.b, t)
  );
}

export function pulseColor(hex, time, speed = 2, minAlpha = 0.4, maxAlpha = 1.0) {
  const alpha = lerp(minAlpha, maxAlpha, (Math.sin(time * speed) + 1) / 2);
  return hexToRgba(hex, alpha);
}

// ---- CANVAS ----

export function drawGlowLine(ctx, x1, y1, x2, y2, color, width, glowWidth) {
  ctx.save();
  ctx.shadowBlur = glowWidth;
  ctx.shadowColor = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function drawGlowCircle(ctx, x, y, radius, color, lineWidth = 2, glowWidth = 15) {
  ctx.save();
  ctx.shadowBlur = glowWidth;
  ctx.shadowColor = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawGlowDot(ctx, x, y, radius, color, glowWidth = 10) {
  ctx.save();
  ctx.shadowBlur = glowWidth;
  ctx.shadowColor = color;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPolygon(ctx, cx, cy, radius, sides, rotation = 0) {
  ctx.beginPath();
  for (let i = 0; i <= sides; i++) {
    const angle = (i / sides) * Math.PI * 2 + rotation;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function drawStar(ctx, cx, cy, outerR, innerR, points, rotation = 0) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const angle = (i / (points * 2)) * Math.PI * 2 + rotation;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

// ---- EASING ----

export function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}

export function easeOut(t) {
  return 1 - Math.pow(1 - t, 3);
}

export function easeIn(t) {
  return t * t * t;
}

export function elasticOut(t) {
  if (t === 0) return 0;
  if (t === 1) return 1;
  const p = 0.3;
  return Math.pow(2, -10 * t) * Math.sin(((t - p / 4) * (2 * Math.PI)) / p) + 1;
}

// ---- FORMATTING ----

export function formatNumber(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return n.toLocaleString();
}

export function formatTime(ms) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  if (h > 0) return `${h}h ${m % 60}m`;
  if (m > 0) return `${m}m ${s % 60}s`;
  return `${s}s`;
}

export function formatPercent(val, decimals = 1) {
  return `${(val * 100).toFixed(decimals)}%`;
}

// ---- PERFORMANCE ----

export function throttle(fn, ms) {
  let last = 0;
  return (...args) => {
    const now = Date.now();
    if (now - last >= ms) { last = now; fn(...args); }
  };
}

export function debounce(fn, ms) {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), ms); };
}

// Simple object pool for particles/effects
export class ObjectPool {
  constructor(factory, reset, initialSize = 20) {
    this.factory = factory;
    this.reset = reset;
    this.pool = Array.from({ length: initialSize }, factory);
  }

  get() {
    return this.pool.length > 0 ? this.pool.pop() : this.factory();
  }

  release(obj) {
    this.reset(obj);
    this.pool.push(obj);
  }
}

// ---- DEVICE ----

export function isMobile() {
  return /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

export function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
  } catch {
    return false;
  }
}

export function getGPUTier() {
  // Basic GPU capability detection
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl');
    if (!gl) return 'low';
    const renderer = gl.getParameter(gl.RENDERER);
    const vendor = gl.getParameter(gl.VENDOR);
    if (/Intel/.test(renderer)) return 'medium';
    if (/NVIDIA|AMD|Radeon|GeForce/.test(renderer)) return 'high';
    return 'medium';
  } catch {
    return 'low';
  }
}

// ---- LANDMARK HELPERS ----

export function landmarkToCanvas(landmark, canvasW, canvasH, mirror = true) {
  return {
    x: (mirror ? 1 - landmark.x : landmark.x) * canvasW,
    y: landmark.y * canvasH,
  };
}

export function landmarkDistance(a, b) {
  return dist3D(a, b);
}

export function landmarkAngle(a, b) {
  return angle2D(a.x, a.y, b.x, b.y);
}

export function landmarkMidpoint(a, b) {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    z: ((a.z || 0) + (b.z || 0)) / 2,
  };
}

export function palmCenterFromLandmarks(landmarks) {
  const indices = [0, 1, 5, 9, 13, 17];
  let x = 0, y = 0, z = 0;
  indices.forEach((i) => { x += landmarks[i].x; y += landmarks[i].y; z += (landmarks[i].z || 0); });
  const n = indices.length;
  return { x: x / n, y: y / n, z: z / n };
}

export function handRotationAngle(landmarks) {
  const wrist = landmarks[0];
  const middleMCP = landmarks[9];
  return angle2D(wrist.x, wrist.y, middleMCP.x, middleMCP.y);
}

export function handScale(landmarks) {
  // Distance from wrist to middle finger MCP as reference scale
  return dist3D(landmarks[0], landmarks[9]);
}
