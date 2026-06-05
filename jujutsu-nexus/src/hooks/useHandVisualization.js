import { useMemo } from 'react';
import { getFingerExtensions, getPalmCenter, getHandRotation } from '../hooks/useHandTracking';
import { landmarkToCanvas, handScale, palmCenterFromLandmarks, handRotationAngle } from '../utils/nexusUtils';

/**
 * useHandVisualization
 * Takes raw MediaPipe landmarks and returns computed display data:
 *  - canvasPoints: landmark positions mapped to canvas coordinates
 *  - palmCenter: canvas position of palm center
 *  - fingerExtensions: { thumb, index, middle, ring, pinky } each 0-1
 *  - rotation: hand rotation angle in radians
 *  - scale: relative hand scale
 *  - isFist: boolean
 *  - isOpenPalm: boolean
 *  - isPointing: boolean (index extended, others closed)
 *  - isPinching: boolean (thumb + index close together)
 *  - wrist: canvas position of wrist
 *  - fingertips: array of { x, y } for each fingertip in canvas coords
 *  - knuckles: array of { x, y } for each knuckle in canvas coords
 */
export function useHandVisualization(landmarks, canvasWidth = 1280, canvasHeight = 720) {
  return useMemo(() => {
    if (!landmarks || landmarks.length < 21) return null;

    const toCanvas = (lm) => landmarkToCanvas(lm, canvasWidth, canvasHeight, true);

    const canvasPoints = landmarks.map(toCanvas);
    const palmCenter = toCanvas(palmCenterFromLandmarks(landmarks));
    const fingerExtensions = getFingerExtensions(landmarks);
    const rotation = handRotationAngle(landmarks);
    const scale = handScale(landmarks) * canvasWidth; // in pixels
    const wrist = canvasPoints[0];

    const fingertipIndices = [4, 8, 12, 16, 20];
    const knuckleIndices = [1, 5, 9, 13, 17];
    const fingertips = fingertipIndices.map((i) => canvasPoints[i]);
    const knuckles = knuckleIndices.map((i) => canvasPoints[i]);

    // Derived gesture booleans
    const isFist = fingerExtensions
      ? (fingerExtensions.index + fingerExtensions.middle + fingerExtensions.ring + fingerExtensions.pinky) < 1.0
      : false;

    const isOpenPalm = fingerExtensions
      ? (fingerExtensions.index + fingerExtensions.middle + fingerExtensions.ring + fingerExtensions.pinky) > 2.8
      : false;

    const isPointing = fingerExtensions
      ? fingerExtensions.index > 0.7 &&
        fingerExtensions.middle < 0.4 &&
        fingerExtensions.ring < 0.4 &&
        fingerExtensions.pinky < 0.4
      : false;

    // Pinch: distance between thumb tip and index tip
    const thumbTip = canvasPoints[4];
    const indexTip = canvasPoints[8];
    const pinchDist = thumbTip && indexTip
      ? Math.sqrt((thumbTip.x - indexTip.x) ** 2 + (thumbTip.y - indexTip.y) ** 2)
      : Infinity;
    const isPinching = pinchDist < scale * 0.25;

    return {
      canvasPoints,
      palmCenter,
      fingerExtensions,
      rotation,
      scale,
      wrist,
      fingertips,
      knuckles,
      isFist,
      isOpenPalm,
      isPointing,
      isPinching,
      pinchDist,
    };
  }, [landmarks, canvasWidth, canvasHeight]);
}
