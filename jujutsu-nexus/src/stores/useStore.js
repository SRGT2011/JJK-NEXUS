import { create } from 'zustand';

const useStore = create((set, get) => ({
  // App state
  currentView: 'combat',
  activeMode: 'gojo', // sukuna | gojo | megumi | mahoraga
  isLoading: true,
  loadingProgress: 0,

  // Camera / hand tracking
  cameraActive: false,
  handDetected: false,
  handData: null,
  gestureConfidence: 0,
  currentGesture: null,
  gestureHistory: [],
  fps: 60,

  // Energy system
  cursedEnergy: 100,
  maxEnergy: 100,
  energyRegenRate: 5,

  // Techniques
  activeTechnique: null,
  techniqueActive: false,
  cooldowns: {
    malevolentShrine: 0,
    unlimitedVoid: 0,
    chimeraShadowGarden: 0,
    hollowPurple: 0,
    blackFlash: 0,
    maharagaAdaptation: 0,
  },

  // Domain expansion
  domainActive: false,
  domainExpansion: null,

  // Combat / enemy
  enemy: {
    hp: 100,
    maxHp: 100,
    state: 'idle', // idle | attacking | hurt | dead
    name: 'CURSE SPIRIT α',
    level: 1,
  },
  playerHp: 100,
  playerMaxHp: 100,
  comboCount: 0,
  lastHitTime: 0,

  // UI state
  showHUD: true,
  screenShake: false,
  screenEffect: null, // 'flash' | 'domain' | 'technique' | null
  notifications: [],

  // Profile / user
  user: null,
  profile: {
    name: 'SORCERER',
    rank: 'Grade 4',
    totalActivations: 0,
    bestAccuracy: 0,
    trainingStreak: 0,
    xp: 0,
    level: 1,
  },

  // Leaderboard
  leaderboard: [],

  // Training
  trainingMode: false,
  trainingTarget: null,
  trainingAccuracy: 0,
  trainingFeedback: [],

  // Settings
  settings: {
    volume: 0.7,
    showLandmarks: true,
    showEnergyStreams: true,
    particlesEnabled: true,
    hapticFeedback: false,
    sensitivity: 0.75,
    cameraId: null,
    resolution: '720p',
  },

  // Actions
  setView: (view) => set({ currentView: view }),
  setMode: (mode) => set({ activeMode: mode }),
  setLoading: (loading, progress) => set({ isLoading: loading, loadingProgress: progress ?? get().loadingProgress }),

  setCameraActive: (active) => set({ cameraActive: active }),
  setHandData: (data) => set({
    handDetected: !!data,
    handData: data,
  }),
  setGesture: (gesture, confidence) => {
    const state = get();
    set({
      currentGesture: gesture,
      gestureConfidence: confidence,
      gestureHistory: [
        { gesture, confidence, time: Date.now() },
        ...state.gestureHistory.slice(0, 19),
      ],
    });
  },
  setFPS: (fps) => set({ fps }),

  // Energy
  drainEnergy: (amount) => set((state) => ({
    cursedEnergy: Math.max(0, state.cursedEnergy - amount),
  })),
  regenEnergy: () => set((state) => ({
    cursedEnergy: Math.min(state.maxEnergy, state.cursedEnergy + state.energyRegenRate * 0.016),
  })),

  // Technique activation
  activateTechnique: (technique) => {
    const state = get();
    const costs = {
      malevolentShrine: 40,
      unlimitedVoid: 50,
      chimeraShadowGarden: 35,
      hollowPurple: 60,
      blackFlash: 20,
      maharagaAdaptation: 45,
    };
    const cooldownDurations = {
      malevolentShrine: 8000,
      unlimitedVoid: 12000,
      chimeraShadowGarden: 7000,
      hollowPurple: 15000,
      blackFlash: 3000,
      maharagaAdaptation: 10000,
    };
    const cost = costs[technique] || 20;
    if (state.cursedEnergy < cost || state.cooldowns[technique] > 0) return;

    const damage = Math.floor(20 + Math.random() * 30 + state.gestureConfidence * 20);
    const newEnemyHp = Math.max(0, state.enemy.hp - damage);

    set({
      activeTechnique: technique,
      techniqueActive: true,
      cursedEnergy: Math.max(0, state.cursedEnergy - cost),
      screenShake: true,
      screenEffect: technique.includes('Domain') || technique === 'unlimitedVoid' || technique === 'chimeraShadowGarden' ? 'domain' : 'technique',
      enemy: { ...state.enemy, hp: newEnemyHp, state: newEnemyHp <= 0 ? 'dead' : 'hurt' },
      comboCount: state.comboCount + 1,
      lastHitTime: Date.now(),
      profile: {
        ...state.profile,
        totalActivations: state.profile.totalActivations + 1,
      },
      cooldowns: {
        ...state.cooldowns,
        [technique]: cooldownDurations[technique] || 5000,
      },
    });

    // Add notification
    get().addNotification({
      type: 'technique',
      message: technique.replace(/([A-Z])/g, ' $1').toUpperCase(),
      damage,
    });

    setTimeout(() => set({ techniqueActive: false, activeTechnique: null, screenShake: false, screenEffect: null }), 2000);

    // Reset enemy after death
    if (newEnemyHp <= 0) {
      setTimeout(() => {
        const lvl = state.enemy.level + 1;
        set({
          enemy: {
            hp: 100 + lvl * 20,
            maxHp: 100 + lvl * 20,
            state: 'idle',
            name: ['CURSE SPIRIT α', 'SPECIAL GRADE', 'FINGER BEARER', 'MAHITO', 'HANAMI'][Math.min(lvl - 1, 4)],
            level: lvl,
          },
          comboCount: 0,
          profile: {
            ...get().profile,
            xp: get().profile.xp + 100 + lvl * 50,
          },
        });
        get().addNotification({ type: 'victory', message: 'CURSE DEFEATED', damage: 0 });
      }, 2500);
    }
  },

  // Domain expansion
  activateDomain: (domain) => set({
    domainActive: true,
    domainExpansion: domain,
    screenEffect: 'domain',
  }),
  closeDomain: () => set({ domainActive: false, domainExpansion: null, screenEffect: null }),

  // Notifications
  addNotification: (notification) => {
    const id = Date.now();
    set((state) => ({
      notifications: [{ ...notification, id }, ...state.notifications.slice(0, 4)],
    }));
    setTimeout(() => {
      set((state) => ({
        notifications: state.notifications.filter((n) => n.id !== id),
      }));
    }, 3000);
  },

  // Cooldown tick
  tickCooldowns: (delta) => {
    set((state) => {
      const updated = {};
      Object.entries(state.cooldowns).forEach(([k, v]) => {
        updated[k] = Math.max(0, v - delta);
      });
      return { cooldowns: updated };
    });
  },

  // Settings
  updateSettings: (settings) => set((state) => ({
    settings: { ...state.settings, ...settings },
  })),

  // Profile
  setUser: (user) => set({ user }),
  updateProfile: (data) => set((state) => ({
    profile: { ...state.profile, ...data },
  })),

  // Training
  setTrainingMode: (active) => set({ trainingMode: active }),
  setTrainingTarget: (target) => set({ trainingTarget: target }),
  updateTrainingAccuracy: (acc) => set({ trainingAccuracy: acc }),
  addTrainingFeedback: (fb) => set((state) => ({
    trainingFeedback: [fb, ...state.trainingFeedback.slice(0, 9)],
  })),

  setLeaderboard: (data) => set({ leaderboard: data }),
}));

export default useStore;
