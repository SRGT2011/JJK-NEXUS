import { useEffect, useRef, useCallback } from 'react';
import useStore from '../stores/useStore';

// Gesture detection configuration
const GESTURE_CONFIGS = {
  // Malevolent Shrine: all fingers extended except pinky curled
  malevolentShrine: {
    name: 'malevolentShrine',
    displayName: 'MALEVOLENT SHRINE',
    description: 'Extend all fingers, curl pinky inward',
    check: (landmarks) => {
      if (!landmarks) return 0;
      const fingers = getFingerExtensions(landmarks);
      const score =
        (fingers.index > 0.7 ? 0.25 : 0) +
        (fingers.middle > 0.7 ? 0.25 : 0) +
        (fingers.ring > 0.7 ? 0.25 : 0) +
        (fingers.pinky < 0.4 ? 0.25 : 0);
      return score;
    },
  },
  // Unlimited Void: open palm facing camera, fingers spread wide
  unlimitedVoid: {
    name: 'unlimitedVoid',
    displayName: 'UNLIMITED VOID',
    description: 'Open palm, fingers maximally spread',
    check: (landmarks) => {
      if (!landmarks) return 0;
      const fingers = getFingerExtensions(landmarks);
      const spread = getFingerSpread(landmarks);
      const score =
        (fingers.thumb > 0.5 ? 0.2 : 0) +
        (fingers.index > 0.8 ? 0.2 : 0) +
        (fingers.middle > 0.8 ? 0.2 : 0) +
        (fingers.ring > 0.8 ? 0.2 : 0) +
        (fingers.pinky > 0.8 ? 0.2 : 0) +
        (spread > 0.15 ? 0.2 : 0);
      return Math.min(score, 1);
    },
  },
  // Chimera Shadow Garden: fingers curled inward forming claw
  chimeraShadowGarden: {
    name: 'chimeraShadowGarden',
    displayName: 'CHIMERA SHADOW GARDEN',
    description: 'Form a claw with all fingers curled',
    check: (landmarks) => {
      if (!landmarks) return 0;
      const fingers = getFingerExtensions(landmarks);
      const score =
        (fingers.index < 0.5 && fingers.index > 0.15 ? 0.25 : 0) +
        (fingers.middle < 0.5 && fingers.middle > 0.15 ? 0.25 : 0) +
        (fingers.ring < 0.5 && fingers.ring > 0.15 ? 0.25 : 0) +
        (fingers.pinky < 0.5 ? 0.25 : 0);
      return score;
    },
  },
  // Hollow Purple: index and middle extended in V, others closed
  hollowPurple: {
    name: 'hollowPurple',
    displayName: 'HOLLOW PURPLE',
    description: 'Extend index and middle in V shape',
    check: (landmarks) => {
      if (!landmarks) return 0;
      const fingers = getFingerExtensions(landmarks);
      const score =
        (fingers.index > 0.75 ? 0.35 : 0) +
        (fingers.middle > 0.75 ? 0.35 : 0) +
        (fingers.ring < 0.4 ? 0.15 : 0) +
        (fingers.pinky < 0.4 ? 0.15 : 0);
      return score;
    },
  },
  // Black Flash: fist fully closed, then quick extension
  blackFlash: {
    name: 'blackFlash',
    displayName: 'BLACK FLASH',
    description: 'Make a tight fist',
    check: (landmarks) => {
      if (!landmarks) return 0;
      const fingers = getFingerExtensions(landmarks);
      const score =
        (fingers.index < 0.3 ? 0.25 : 0) +
        (fingers.middle < 0.3 ? 0.25 : 0) +
        (fingers.ring < 0.3 ? 0.25 : 0) +
        (fingers.pinky < 0.3 ? 0.25 : 0);
      return score;
    },
  },
  // Mahoraga Adaptation: thumb extended, others semi-curled
  maharagaAdaptation: {
    name: 'maharagaAdaptation',
    displayName: 'MAHORAGA ADAPTATION',
    description: 'Thumbs up with fingers semi-curled',
    check: (landmarks) => {
      if (!landmarks) return 0;
      const fingers = getFingerExtensions(landmarks);
      const score =
        (fingers.thumb > 0.6 ? 0.5 : 0) +
        (fingers.index < 0.5 ? 0.15 : 0) +
        (fingers.middle < 0.5 ? 0.15 : 0) +
        (fingers.ring < 0.4 ? 0.1 : 0) +
        (fingers.pinky < 0.4 ? 0.1 : 0);
      return score;
    },
  },
};

// Helper: compute finger extension from 0 (closed) to 1 (extended)
function getFingerExtensions(landmarks) {
  if (!landmarks || landmarks.length < 21) return null;

  // Wrist = 0, Finger MCPs: 1,5,9,13,17; PIPs: 2,6,10,14,18; DIPs: 3,7,11,15,19; Tips: 4,8,12,16,20
  const wrist = landmarks[0];

  const dist3D = (a, b) => {
    const dx = a.x - b.x, dy = a.y - b.y, dz = (a.z || 0) - (b.z || 0);
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  };

  // Thumb: angle between MCP-IP-TIP
  const thumbExt = clamp(dist3D(landmarks[4], landmarks[1]) / dist3D(landmarks[2], landmarks[1]), 0, 1);

  // For each finger: distance from tip to palm vs MCP to palm
  const indexExt = clamp(dist3D(landmarks[8], wrist) / (dist3D(landmarks[5], wrist) + 0.001) - 0.8, 0, 1);
  const middleExt = clamp(dist3D(landmarks[12], wrist) / (dist3D(landmarks[9], wrist) + 0.001) - 0.8, 0, 1);
  const ringExt = clamp(dist3D(landmarks[16], wrist) / (dist3D(landmarks[13], wrist) + 0.001) - 0.8, 0, 1);
  const pinkyExt = clamp(dist3D(landmarks[20], wrist) / (dist3D(landmarks[17], wrist) + 0.001) - 0.8, 0, 1);

  return {
    thumb: thumbExt,
    index: indexExt,
    middle: middleExt,
    ring: ringExt,
    pinky: pinkyExt,
  };
}

function getFingerSpread(landmarks) {
  if (!landmarks || landmarks.length < 21) return 0;
  // Spread = average distance between adjacent finger tips
  const tips = [landmarks[8], landmarks[12], landmarks[16], landmarks[20]];
  let total = 0;
  for (let i = 0; i < tips.length - 1; i++) {
    const dx = tips[i].x - tips[i + 1].x;
    const dy = tips[i].y - tips[i + 1].y;
    total += Math.sqrt(dx * dx + dy * dy);
  }
  return total / (tips.length - 1);
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

// Detect which gesture best matches
function detectGesture(landmarks) {
  if (!landmarks) return { gesture: null, confidence: 0 };

  let best = { gesture: null, confidence: 0 };
  for (const [key, config] of Object.entries(GESTURE_CONFIGS)) {
    const score = config.check(landmarks);
    if (score > best.confidence && score > 0.6) {
      best = { gesture: key, confidence: score, config };
    }
  }
  return best;
}

// Get palm center
export function getPalmCenter(landmarks) {
  if (!landmarks) return { x: 0.5, y: 0.5 };
  const palmPoints = [0, 1, 5, 9, 13, 17];
  let x = 0, y = 0;
  palmPoints.forEach((i) => { x += landmarks[i].x; y += landmarks[i].y; });
  return { x: x / palmPoints.length, y: y / palmPoints.length };
}

// Get hand rotation angle
export function getHandRotation(landmarks) {
  if (!landmarks) return 0;
  const wrist = landmarks[0];
  const middle = landmarks[9];
  return Math.atan2(middle.y - wrist.y, middle.x - wrist.x) * (180 / Math.PI);
}

export { GESTURE_CONFIGS, detectGesture, getFingerExtensions };

export function useHandTracking(videoRef, canvasRef) {
  const handsRef = useRef(null);
  const cameraRef = useRef(null);
  const animFrameRef = useRef(null);
  const lastGestureRef = useRef(null);
  const gestureSustainRef = useRef(0);
  const { setHandData, setGesture, setCameraActive, setFPS } = useStore();
  const fpsCounterRef = useRef({ frames: 0, last: performance.now() });

  const onResults = useCallback((results) => {
    // FPS counter
    const now = performance.now();
    fpsCounterRef.current.frames++;
    if (now - fpsCounterRef.current.last > 500) {
      setFPS(Math.round(fpsCounterRef.current.frames * 1000 / (now - fpsCounterRef.current.last)));
      fpsCounterRef.current = { frames: 0, last: now };
    }

    const landmarks = results.multiHandLandmarks?.[0] || null;
    setHandData(landmarks ? { landmarks, worldLandmarks: results.multiHandWorldLandmarks?.[0] } : null);

    if (landmarks) {
      const { gesture, confidence } = detectGesture(landmarks);

      if (gesture === lastGestureRef.current) {
        gestureSustainRef.current = Math.min(gestureSustainRef.current + 1, 30);
      } else {
        gestureSustainRef.current = 0;
        lastGestureRef.current = gesture;
      }

      // Only report gesture after it's been sustained for ~0.3s
      if (gestureSustainRef.current >= 9 && gesture) {
        setGesture(gesture, confidence);
      } else if (!gesture) {
        setGesture(null, 0);
      }
    } else {
      setGesture(null, 0);
      lastGestureRef.current = null;
      gestureSustainRef.current = 0;
    }
  }, [setHandData, setGesture, setFPS]);

  const start = useCallback(async () => {
    if (!videoRef.current) return;

    try {
      // Dynamic import for MediaPipe
      const { Hands } = await import('@mediapipe/hands');
      const { Camera } = await import('@mediapipe/camera_utils');

      const hands = new Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      });

      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.7,
        minTrackingConfidence: 0.7,
      });

      hands.onResults(onResults);
      handsRef.current = hands;

      const camera = new Camera(videoRef.current, {
        onFrame: async () => {
          if (handsRef.current && videoRef.current) {
            await handsRef.current.send({ image: videoRef.current });
          }
        },
        width: 1280,
        height: 720,
      });

      await camera.start();
      cameraRef.current = camera;
      setCameraActive(true);
    } catch (err) {
      console.error('Hand tracking init failed:', err);
      // Fallback: simulate hand data for demo
      startSimulation();
    }
  }, [videoRef, onResults, setCameraActive]);

  // Demo simulation when camera unavailable
  const startSimulation = useCallback(() => {
    setCameraActive(false);
    const gestures = Object.keys(GESTURE_CONFIGS);
    let t = 0;
    const simulate = () => {
      t++;
      const angle = t * 0.02;
      const fakeLandmarks = Array.from({ length: 21 }, (_, i) => ({
        x: 0.5 + Math.sin(angle + i * 0.3) * 0.15,
        y: 0.5 + Math.cos(angle + i * 0.2) * 0.2,
        z: 0,
      }));
      setHandData({ landmarks: fakeLandmarks, worldLandmarks: fakeLandmarks });

      if (t % 120 === 0) {
        const g = gestures[Math.floor(Math.random() * gestures.length)];
        setGesture(g, 0.7 + Math.random() * 0.3);
      } else if (t % 120 === 60) {
        setGesture(null, 0);
      }

      animFrameRef.current = requestAnimationFrame(simulate);
    };
    animFrameRef.current = requestAnimationFrame(simulate);
  }, [setHandData, setGesture, setCameraActive]);

  const stop = useCallback(() => {
    cameraRef.current?.stop();
    handsRef.current?.close();
    cancelAnimationFrame(animFrameRef.current);
    setCameraActive(false);
  }, [setCameraActive]);

  useEffect(() => {
    return () => stop();
  }, [stop]);

  return { start, stop };
}
