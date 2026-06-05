// ─── MEDIAPIPE ───────────────────────────────────────────────────────────────
export const MEDIAPIPE_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands';
export const MAX_HANDS = 1;
export const MODEL_COMPLEXITY = 1;
export const MIN_DETECTION_CONFIDENCE = 0.7;
export const MIN_TRACKING_CONFIDENCE = 0.7;

// ─── LANDMARK INDICES ─────────────────────────────────────────────────────────
export const WRIST = 0;
export const THUMB_CMC = 1;
export const THUMB_MCP = 2;
export const THUMB_IP  = 3;
export const THUMB_TIP = 4;
export const INDEX_MCP = 5;
export const INDEX_PIP = 6;
export const INDEX_DIP = 7;
export const INDEX_TIP = 8;
export const MIDDLE_MCP = 9;
export const MIDDLE_PIP = 10;
export const MIDDLE_DIP = 11;
export const MIDDLE_TIP = 12;
export const RING_MCP = 13;
export const RING_PIP = 14;
export const RING_DIP = 15;
export const RING_TIP = 16;
export const PINKY_MCP = 17;
export const PINKY_PIP = 18;
export const PINKY_DIP = 19;
export const PINKY_TIP = 20;

export const FINGERTIP_INDICES = [THUMB_TIP, INDEX_TIP, MIDDLE_TIP, RING_TIP, PINKY_TIP];
export const KNUCKLE_INDICES   = [THUMB_CMC, INDEX_MCP, MIDDLE_MCP, RING_MCP, PINKY_MCP];
export const PALM_INDICES      = [WRIST, INDEX_MCP, MIDDLE_MCP, RING_MCP, PINKY_MCP];

// ─── GESTURE DETECTION ────────────────────────────────────────────────────────
export const GESTURE_SUSTAIN_FRAMES = 9;      // frames before gesture registers (~0.3s at 30fps)
export const GESTURE_CONFIDENCE_THRESHOLD = 0.60;
export const GESTURE_ACTIVATION_THRESHOLD = 0.75;
export const GESTURE_HISTORY_LENGTH = 20;

// ─── MODES ───────────────────────────────────────────────────────────────────
export const MODES = ['gojo', 'sukuna', 'megumi', 'mahoraga'];

export const MODE_COLORS = {
  gojo:     '#00d4ff',
  sukuna:   '#ff0040',
  megumi:   '#8800ff',
  mahoraga: '#ffaa00',
};

export const MODE_SECONDARY_COLORS = {
  gojo:     '#0066ff',
  sukuna:   '#cc0020',
  megumi:   '#5500aa',
  mahoraga: '#cc7700',
};

export const MODE_NAMES = {
  gojo:     'SATORU GOJO',
  sukuna:   'RYOMEN SUKUNA',
  megumi:   'MEGUMI FUSHIGURO',
  mahoraga: 'DIVINE GENERAL MAHORAGA',
};

export const MODE_SYMBOLS = {
  gojo:     '◈',
  sukuna:   '✦',
  megumi:   '⬡',
  mahoraga: '⊛',
};

// ─── TECHNIQUES ──────────────────────────────────────────────────────────────
export const TECHNIQUE_IDS = [
  'malevolentShrine',
  'unlimitedVoid',
  'chimeraShadowGarden',
  'hollowPurple',
  'blackFlash',
  'maharagaAdaptation',
];

export const TECHNIQUE_ENERGY_COSTS = {
  malevolentShrine:    40,
  unlimitedVoid:       50,
  chimeraShadowGarden: 35,
  hollowPurple:        60,
  blackFlash:          20,
  maharagaAdaptation:  45,
};

export const TECHNIQUE_COOLDOWNS_MS = {
  malevolentShrine:    8000,
  unlimitedVoid:       12000,
  chimeraShadowGarden: 7000,
  hollowPurple:        15000,
  blackFlash:          3000,
  maharagaAdaptation:  10000,
};

export const TECHNIQUE_BASE_DAMAGE = {
  malevolentShrine:    [30, 60],
  unlimitedVoid:       [35, 65],
  chimeraShadowGarden: [25, 50],
  hollowPurple:        [45, 80],
  blackFlash:          [15, 30],
  maharagaAdaptation:  [25, 55],
};

// ─── ENERGY SYSTEM ────────────────────────────────────────────────────────────
export const MAX_CURSED_ENERGY    = 100;
export const ENERGY_REGEN_RATE    = 5;     // per second
export const ENERGY_LOW_THRESHOLD = 15;

// ─── COMBAT ──────────────────────────────────────────────────────────────────
export const PLAYER_MAX_HP          = 100;
export const PLAYER_HP_REGEN_RATE   = 0.5;  // per second between fights
export const COMBO_DECAY_SECONDS    = 5;
export const ENEMY_ATTACK_INTERVAL  = [3000, 7000]; // min/max ms

export const ENEMY_NAMES = [
  'CURSE SPIRIT α',
  'SPECIAL GRADE',
  'FINGER BEARER',
  'MAHITO',
  'HANAMI',
  'JOGO',
  'DAGON',
  'PSEUDO-GETO',
];

export const ENEMY_BASE_HP = 100;
export const ENEMY_HP_SCALE_PER_LEVEL = 20;

// ─── XP / RANKS ──────────────────────────────────────────────────────────────
export const RANKS = [
  { name: 'Grade 4',      minXP: 0,     color: '#888888' },
  { name: 'Grade 3',      minXP: 500,   color: '#aaaaaa' },
  { name: 'Grade 2',      minXP: 1500,  color: '#00ff88' },
  { name: 'Semi-Grade 1', minXP: 3000,  color: '#00d4ff' },
  { name: 'Grade 1',      minXP: 6000,  color: '#ffaa00' },
  { name: 'Special Grade',minXP: 12000, color: '#ff0040' },
];

export const XP_PER_ACTIVATION = 50;
export const XP_PER_KILL       = 150;
export const XP_ACCURACY_BONUS = 25;

// ─── TRAINING ────────────────────────────────────────────────────────────────
export const TRAINING_COUNTDOWN_SECONDS = 3;
export const TRAINING_SUCCESS_THRESHOLD = 0.70;
export const TRAINING_ADVANCE_SUSTAIN   = 60; // frames of success before advancing

// ─── PERFORMANCE ────────────────────────────────────────────────────────────
export const TARGET_FPS        = 60;
export const FPS_QUALITY_LOW   = 25;
export const FPS_QUALITY_MED   = 40;
export const FPS_QUALITY_HIGH  = 55;
export const MAX_PARTICLES     = 600;
export const PARTICLE_POOL_SIZE = 200;

// ─── UI ──────────────────────────────────────────────────────────────────────
export const NOTIFICATION_DURATION_MS = 3000;
export const MAX_NOTIFICATIONS        = 5;
export const SCREEN_SHAKE_DURATION_MS = 550;
export const TECHNIQUE_FLASH_DURATION_MS = 600;
export const DOMAIN_AUTO_CLOSE_MS    = 8000;

// ─── FIREBASE COLLECTIONS ────────────────────────────────────────────────────
export const COLLECTION_PROFILES  = 'profiles';
export const COLLECTION_PRESETS   = 'presets';
export const COLLECTION_TEAMS     = 'teams';
export const COLLECTION_MATCHES   = 'matches';

// ─── CANVAS / RENDERING ──────────────────────────────────────────────────────
export const CAMERA_WIDTH  = 1280;
export const CAMERA_HEIGHT = 720;
export const MIRROR_CAMERA = true;

// ─── KEYBOARD SHORTCUTS ──────────────────────────────────────────────────────
export const SHORTCUT_NAV = {
  '1': 'combat', '2': 'techniques', '3': 'training',
  '4': 'profile', '5': 'leaderboard', '6': 'community', '7': 'settings',
};
export const SHORTCUT_MODE = {
  'q': 'gojo', 'w': 'sukuna', 'e': 'megumi', 'r': 'mahoraga',
};
export const SHORTCUT_TECHNIQUE = {
  'z': 'blackFlash',
  'x': 'malevolentShrine',
  'c': 'unlimitedVoid',
  'v': 'chimeraShadowGarden',
  'b': 'hollowPurple',
  'n': 'maharagaAdaptation',
};
