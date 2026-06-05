import { useEffect, useRef, useCallback } from 'react';
import useStore from '../stores/useStore';
import { DOMAIN_AUTO_CLOSE_MS } from '../utils/constants';

// Which gestures map to domain expansions
const DOMAIN_GESTURE_MAP = {
  malevolentShrine:    'malevolentShrine',
  unlimitedVoid:       'unlimitedVoid',
  chimeraShadowGarden: 'chimeraShadowGarden',
  hollowPurple:        'hollowPurple',
  maharagaAdaptation:  'maharagaAdaptation',
  blackFlash:          'blackFlash',
};

// How long the gesture must be held before domain expands (ms)
const DOMAIN_HOLD_THRESHOLD_MS = 1500;

/**
 * useDomainExpansion
 * Watches currentGesture; if the same gesture is held continuously for
 * DOMAIN_HOLD_THRESHOLD_MS and the Space key is pressed, triggers domain.
 */
export function useDomainExpansion() {
  const holdStartRef = useRef(null);
  const lastGestureRef = useRef(null);
  const domainTimerRef = useRef(null);
  const { activateDomain, closeDomain, domainActive } = useStore();

  const tryOpenDomain = useCallback((gesture) => {
    if (!gesture || domainActive) return;
    if (!DOMAIN_GESTURE_MAP[gesture]) return;
    if (useStore.getState().cursedEnergy < 50) return;

    activateDomain(DOMAIN_GESTURE_MAP[gesture]);

    // Drain energy while domain is active
    const drainInterval = setInterval(() => {
      const { cursedEnergy } = useStore.getState();
      if (cursedEnergy <= 5) {
        closeDomain();
        clearInterval(drainInterval);
        return;
      }
      useStore.getState().drainEnergy(2);
    }, 200);

    // Auto-close after max duration
    domainTimerRef.current = setTimeout(() => {
      closeDomain();
      clearInterval(drainInterval);
    }, DOMAIN_AUTO_CLOSE_MS);
  }, [activateDomain, closeDomain, domainActive]);

  // Track gesture hold time
  useEffect(() => {
    return useStore.subscribe(
      (state) => ({ gesture: state.currentGesture, confidence: state.gestureConfidence }),
      ({ gesture, confidence }) => {
        if (!gesture || confidence < 0.75) {
          holdStartRef.current = null;
          lastGestureRef.current = null;
          return;
        }

        if (gesture !== lastGestureRef.current) {
          holdStartRef.current = Date.now();
          lastGestureRef.current = gesture;
          return;
        }

        const holdMs = Date.now() - (holdStartRef.current || Date.now());
        if (holdMs >= DOMAIN_HOLD_THRESHOLD_MS && !useStore.getState().domainActive) {
          tryOpenDomain(gesture);
          holdStartRef.current = Date.now() + 999999; // prevent re-triggering
        }
      }
    );
  }, [tryOpenDomain]);

  // Space key: instant domain with current gesture
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code !== 'Space') return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      e.preventDefault();

      const { currentGesture, domainActive: da } = useStore.getState();
      if (da) {
        closeDomain();
        clearTimeout(domainTimerRef.current);
      } else if (currentGesture) {
        tryOpenDomain(currentGesture);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tryOpenDomain, closeDomain]);

  return { tryOpenDomain };
}
