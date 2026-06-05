import { useEffect, useRef, useCallback } from 'react';
import useStore from '../stores/useStore';

/**
 * Central game loop with fixed timestep for game logic
 * and variable timestep for rendering.
 * Handles: energy regen, cooldown ticking, enemy AI, combo decay, FPS tracking.
 */
export function useGameLoop() {
  const rafRef = useRef(null);
  const lastTimeRef = useRef(performance.now());
  const fpsFramesRef = useRef(0);
  const fpsLastRef = useRef(performance.now());
  const accumRef = useRef(0);
  const FIXED_STEP = 1000 / 60; // 60hz fixed step

  const tick = useCallback((now) => {
    const delta = Math.min(now - lastTimeRef.current, 100); // Cap at 100ms
    lastTimeRef.current = now;
    accumRef.current += delta;

    // FPS counter
    fpsFramesRef.current++;
    if (now - fpsLastRef.current > 500) {
      const fps = Math.round(fpsFramesRef.current * 1000 / (now - fpsLastRef.current));
      useStore.getState().setFPS(fps);
      fpsFramesRef.current = 0;
      fpsLastRef.current = now;
    }

    // Fixed timestep game logic
    while (accumRef.current >= FIXED_STEP) {
      accumRef.current -= FIXED_STEP;
      const state = useStore.getState();

      // Energy regen
      state.regenEnergy();

      // Cooldown tick
      state.tickCooldowns(FIXED_STEP);

      // Combo decay - reset after 5 seconds of no activity
      const timeSinceHit = now - state.lastHitTime;
      if (timeSinceHit > 5000 && state.comboCount > 0) {
        useStore.setState({ comboCount: 0 });
      }

      // Energy low warning
      if (state.cursedEnergy < 15 && state.cursedEnergy > 0 && Math.random() < 0.005) {
        state.addNotification({ type: 'info', message: 'CURSED ENERGY CRITICAL', damage: 0 });
      }

      // Enemy AI tick
      tickEnemyAI(state);
    }

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [tick]);
}

function tickEnemyAI(state) {
  if (state.enemy.state === 'dead') return;

  // Gradually recover from hurt state
  if (state.enemy.state === 'hurt') {
    // The hurt state is reset by the StickmanEnemy component timer
    return;
  }

  // Regenerate player HP very slowly between battles
  if (state.playerHp < state.playerMaxHp && state.enemy.state !== 'attacking') {
    const regenAmount = 0.02;
    const newHp = Math.min(state.playerMaxHp, state.playerHp + regenAmount);
    if (Math.abs(newHp - state.playerHp) > 0.1) {
      useStore.setState({ playerHp: newHp });
    }
  }
}
