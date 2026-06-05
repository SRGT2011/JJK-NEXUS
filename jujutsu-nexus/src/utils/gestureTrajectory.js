/**
 * GestureTrajectoryTracker
 * Records hand movement paths over time to detect motion-based gestures
 * (swipes, circles, figure-8s, etc.)
 */

const TRAJECTORY_WINDOW_MS = 800;
const MIN_POINTS = 8;

export class GestureTrajectoryTracker {
  constructor() {
    this.history = []; // [{x, y, z, t}]
    this.maxAge = TRAJECTORY_WINDOW_MS;
  }

  update(landmark) {
    if (!landmark) return;
    const now = Date.now();
    this.history.push({ x: landmark.x, y: landmark.y, z: landmark.z || 0, t: now });
    // Prune old points
    this.history = this.history.filter((p) => now - p.t < this.maxAge);
  }

  clear() {
    this.history = [];
  }

  get length() {
    return this.history.length;
  }

  // Get the last N points
  last(n) {
    return this.history.slice(-n);
  }

  // Total path length
  pathLength() {
    let len = 0;
    for (let i = 1; i < this.history.length; i++) {
      const dx = this.history[i].x - this.history[i - 1].x;
      const dy = this.history[i].y - this.history[i - 1].y;
      len += Math.sqrt(dx * dx + dy * dy);
    }
    return len;
  }

  // Net displacement from start to end
  displacement() {
    if (this.history.length < 2) return { x: 0, y: 0, magnitude: 0 };
    const start = this.history[0];
    const end = this.history[this.history.length - 1];
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    return { x: dx, y: dy, magnitude: Math.sqrt(dx * dx + dy * dy) };
  }

  // Average velocity (normalized coords per ms)
  velocity() {
    if (this.history.length < 2) return { x: 0, y: 0, speed: 0 };
    const recent = this.last(6);
    if (recent.length < 2) return { x: 0, y: 0, speed: 0 };
    const dt = recent[recent.length - 1].t - recent[0].t;
    if (dt === 0) return { x: 0, y: 0, speed: 0 };
    const dx = (recent[recent.length - 1].x - recent[0].x) / dt;
    const dy = (recent[recent.length - 1].y - recent[0].y) / dt;
    return { x: dx, y: dy, speed: Math.sqrt(dx * dx + dy * dy) };
  }

  // Detect horizontal swipe: returns 'left' | 'right' | null
  detectSwipe(threshold = 0.15) {
    if (this.history.length < MIN_POINTS) return null;
    const { x, magnitude } = this.displacement();
    const pathLen = this.pathLength();
    // Swipe is linear (not circular): displacement/pathLength > 0.5
    if (magnitude < threshold || pathLen === 0) return null;
    if (magnitude / pathLen < 0.5) return null; // too curved
    return x > 0 ? 'right' : 'left';
  }

  // Detect vertical swipe: returns 'up' | 'down' | null
  detectVerticalSwipe(threshold = 0.15) {
    if (this.history.length < MIN_POINTS) return null;
    const { y, magnitude } = this.displacement();
    const pathLen = this.pathLength();
    if (magnitude < threshold || pathLen === 0) return null;
    if (magnitude / pathLen < 0.5) return null;
    return y > 0 ? 'down' : 'up'; // y is flipped in normalized coords
  }

  // Detect circular motion: returns confidence 0-1
  detectCircle() {
    if (this.history.length < MIN_POINTS * 2) return 0;

    const pts = this.history;
    // Compute centroid
    let cx = 0, cy = 0;
    pts.forEach((p) => { cx += p.x; cy += p.y; });
    cx /= pts.length; cy /= pts.length;

    // Compute average radius
    const radii = pts.map((p) => Math.sqrt((p.x - cx) ** 2 + (p.y - cy) ** 2));
    const avgR = radii.reduce((a, b) => a + b, 0) / radii.length;

    // Radius variance (lower = more circular)
    const variance = radii.reduce((a, r) => a + (r - avgR) ** 2, 0) / radii.length;
    const radiusConsistency = 1 - Math.min(variance / (avgR * avgR + 0.001), 1);

    // Angular coverage
    const angles = pts.map((p) => Math.atan2(p.y - cy, p.x - cx));
    let totalAngle = 0;
    for (let i = 1; i < angles.length; i++) {
      let da = angles[i] - angles[i - 1];
      if (da > Math.PI) da -= Math.PI * 2;
      if (da < -Math.PI) da += Math.PI * 2;
      totalAngle += Math.abs(da);
    }
    const angleCoverage = Math.min(totalAngle / (Math.PI * 2), 1);

    return radiusConsistency * 0.4 + angleCoverage * 0.6;
  }

  // Detect figure-8: returns confidence 0-1
  detectFigureEight() {
    if (this.history.length < MIN_POINTS * 3) return 0;
    const pts = this.history;

    // Look for direction reversals in x
    let xReversals = 0;
    let prevDx = 0;
    for (let i = 1; i < pts.length; i++) {
      const dx = pts[i].x - pts[i - 1].x;
      if (prevDx > 0.002 && dx < -0.002) xReversals++;
      else if (prevDx < -0.002 && dx > 0.002) xReversals++;
      if (Math.abs(dx) > 0.001) prevDx = dx;
    }

    // Figure-8 should have ~2 x-reversals and significant path length
    const pathLen = this.pathLength();
    if (pathLen < 0.2) return 0;
    const reversalScore = xReversals >= 2 ? Math.min(xReversals / 4, 1) : 0;
    return reversalScore;
  }

  // Get direction of motion at each point (for arrow/trail rendering)
  getDirectionVectors() {
    const result = [];
    for (let i = 1; i < this.history.length; i++) {
      const dx = this.history[i].x - this.history[i - 1].x;
      const dy = this.history[i].y - this.history[i - 1].y;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      result.push({ x: dx / len, y: dy / len, magnitude: len, t: this.history[i].t });
    }
    return result;
  }

  // Speed at latest frame (0-1 normalized)
  currentSpeed() {
    const v = this.velocity();
    return Math.min(v.speed * 500, 1);
  }

  // Get smoothed trail points for rendering
  getTrailPoints(count = 20) {
    if (this.history.length === 0) return [];
    const step = Math.max(1, Math.floor(this.history.length / count));
    const pts = [];
    for (let i = 0; i < this.history.length; i += step) {
      pts.push(this.history[i]);
    }
    return pts;
  }
}

// Singleton trackers for palm center and wrist
export const palmTracker = new GestureTrajectoryTracker();
export const wristTracker = new GestureTrajectoryTracker();
export const indexTipTracker = new GestureTrajectoryTracker();

// Hook to use trajectory in components
export function updateTrackers(landmarks) {
  if (!landmarks || landmarks.length < 21) {
    palmTracker.clear();
    wristTracker.clear();
    indexTipTracker.clear();
    return;
  }
  // Palm center (landmark 9 = middle MCP)
  palmTracker.update(landmarks[9]);
  wristTracker.update(landmarks[0]);
  indexTipTracker.update(landmarks[8]);
}
