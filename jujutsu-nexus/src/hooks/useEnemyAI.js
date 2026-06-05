import { useEffect, useRef, useCallback } from 'react';
import useStore from '../stores/useStore';
import { ENEMY_NAMES, ENEMY_BASE_HP, ENEMY_HP_SCALE_PER_LEVEL } from '../utils/constants';

// Enemy attack patterns indexed by state
const ATTACK_PATTERNS = [
  { type: 'slash',  damage: [8, 18],  windupMs: 600, label: 'INCOMING SLASH' },
  { type: 'kick',   damage: [5, 12],  windupMs: 400, label: 'INCOMING KICK' },
  { type: 'rush',   damage: [12, 25], windupMs: 800, label: 'RUSH INCOMING' },
  { type: 'blast',  damage: [15, 28], windupMs: 1000, label: 'CURSE BLAST' },
  { type: 'combo',  damage: [6, 14],  windupMs: 500, label: 'COMBO ATTACK' },
];

function getAttackPattern(level) {
  const available = ATTACK_PATTERNS.slice(0, Math.min(level + 1, ATTACK_PATTERNS.length));
  return available[Math.floor(Math.random() * available.length)];
}

function getNextEnemyName(level) {
  return ENEMY_NAMES[Math.min(level - 1, ENEMY_NAMES.length - 1)];
}

function calcEnemyMaxHP(level) {
  return ENEMY_BASE_HP + level * ENEMY_HP_SCALE_PER_LEVEL;
}

/**
 * useEnemyAI
 * Manages the stickman enemy's behaviour loop independently of the component.
 * Handles: attack scheduling, death → respawn, damage notifications, windup warnings.
 */
export function useEnemyAI() {
  const attackTimerRef = useRef(null);
  const windupTimerRef = useRef(null);
  const respawnTimerRef = useRef(null);
  const { enemy, addNotification } = useStore();

  const scheduleAttack = useCallback(() => {
    const { enemy: e } = useStore.getState();
    if (e.state === 'dead') return;

    // Variable interval: shorter as enemy level increases
    const minMs = Math.max(2000, 4000 - e.level * 200);
    const maxMs = Math.max(4000, 7000 - e.level * 300);
    const delay = minMs + Math.random() * (maxMs - minMs);

    attackTimerRef.current = setTimeout(() => {
      const currentEnemy = useStore.getState().enemy;
      if (currentEnemy.state === 'dead') return;

      const pattern = getAttackPattern(currentEnemy.level);

      // Show windup warning
      useStore.setState({ enemy: { ...currentEnemy, state: 'windup' } });
      addNotification({ type: 'damage', message: `⚠ ${pattern.label}`, damage: 0 });

      // Commit the attack after windup
      windupTimerRef.current = setTimeout(() => {
        const s = useStore.getState();
        if (s.enemy.state === 'dead') return;

        const dmg = pattern.damage[0] + Math.floor(Math.random() * (pattern.damage[1] - pattern.damage[0]));
        const newPlayerHp = Math.max(0, s.playerHp - dmg);

        useStore.setState({
          playerHp: newPlayerHp,
          enemy: { ...s.enemy, state: 'attacking' },
        });

        addNotification({ type: 'damage', message: `${pattern.type.toUpperCase()} HIT`, damage: -dmg });

        // Return to idle
        setTimeout(() => {
          useStore.setState((st) => ({
            enemy: { ...st.enemy, state: st.enemy.state !== 'dead' ? 'idle' : 'dead' },
          }));
          scheduleAttack();
        }, 800);

      }, pattern.windupMs);
    }, delay);
  }, [addNotification]);

  // Watch for enemy death → trigger respawn
  useEffect(() => {
    return useStore.subscribe(
      (state) => state.enemy.state,
      (enemyState) => {
        if (enemyState !== 'dead') return;

        const { enemy: deadEnemy } = useStore.getState();
        const newLevel = deadEnemy.level + 1;

        // Award XP
        useStore.setState((s) => ({
          profile: {
            ...s.profile,
            xp: s.profile.xp + 100 + deadEnemy.level * 50,
            totalActivations: s.profile.totalActivations,
          },
        }));

        addNotification({ type: 'victory', message: `${deadEnemy.name} DEFEATED`, damage: 0 });

        // Respawn next enemy after 2.5s
        respawnTimerRef.current = setTimeout(() => {
          const maxHp = calcEnemyMaxHP(newLevel);
          useStore.setState({
            enemy: {
              hp: maxHp,
              maxHp,
              state: 'idle',
              name: getNextEnemyName(newLevel),
              level: newLevel,
            },
            comboCount: 0,
          });
          addNotification({
            type: 'info',
            message: `${getNextEnemyName(newLevel)} APPEARS`,
            damage: 0,
          });
          scheduleAttack();
        }, 2500);
      }
    );
  }, [scheduleAttack, addNotification]);

  // Start initial attack schedule
  useEffect(() => {
    scheduleAttack();
    return () => {
      clearTimeout(attackTimerRef.current);
      clearTimeout(windupTimerRef.current);
      clearTimeout(respawnTimerRef.current);
    };
  }, [scheduleAttack]);
}
