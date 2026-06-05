import { useEffect } from 'react';
import useStore from '../stores/useStore';

const NAV_KEYS = {
  '1': 'combat',
  '2': 'techniques',
  '3': 'training',
  '4': 'profile',
  '5': 'leaderboard',
  '6': 'community',
  '7': 'settings',
};

const MODE_KEYS = {
  'q': 'gojo',
  'w': 'sukuna',
  'e': 'megumi',
  'r': 'mahoraga',
};

const TECHNIQUE_KEYS = {
  'z': 'blackFlash',
  'x': 'malevolentShrine',
  'c': 'unlimitedVoid',
  'v': 'chimeraShadowGarden',
  'b': 'hollowPurple',
  'n': 'maharagaAdaptation',
};

export function useKeyboardShortcuts() {
  const { setView, setMode, activateTechnique, cursedEnergy, cooldowns } = useStore();

  useEffect(() => {
    const onKeyDown = (e) => {
      // Skip when typing in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      const key = e.key.toLowerCase();

      // Navigation: 1-7
      if (NAV_KEYS[key]) {
        setView(NAV_KEYS[key]);
        return;
      }

      // Mode switch: Q W E R
      if (MODE_KEYS[key] && !e.ctrlKey && !e.metaKey) {
        setMode(MODE_KEYS[key]);
        return;
      }

      // Technique activation: Z X C V B N
      if (TECHNIQUE_KEYS[key]) {
        const technique = TECHNIQUE_KEYS[key];
        const cd = useStore.getState().cooldowns[technique];
        if (cd === 0) {
          activateTechnique(technique);
        }
        return;
      }

      // Escape - go to combat view
      if (e.key === 'Escape') {
        setView('combat');
        return;
      }

      // Space - domain expansion toggle (hold space in combat)
      if (e.key === ' ' && e.type === 'keydown') {
        const state = useStore.getState();
        if (state.currentView === 'combat' && state.currentGesture && !state.domainActive) {
          state.activateDomain(state.currentGesture);
          // Auto-close domain after 6 seconds
          setTimeout(() => useStore.getState().closeDomain(), 6000);
        }
        e.preventDefault();
        return;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setView, setMode, activateTechnique]);
}
