import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../stores/useStore';
import { getCommunityPresets, saveGesturePreset } from '../../firebase/config';

const MOCK_USERS = [
  { id: '1', name: 'GOJO_MAIN', rank: 'Special Grade', mode: 'gojo', activations: 2847, accuracy: 94.2, streak: 14, avatar: '◈' },
  { id: '2', name: 'SUKUNA_REX', rank: 'Grade 1', mode: 'sukuna', activations: 2103, accuracy: 91.7, streak: 8, avatar: '✦' },
  { id: '3', name: 'SHADOW_FUSHI', rank: 'Grade 1', mode: 'megumi', activations: 1892, accuracy: 89.3, streak: 21, avatar: '⬡' },
  { id: '4', name: 'DIVINE_GENERAL', rank: 'Grade 2', mode: 'mahoraga', activations: 1654, accuracy: 88.1, streak: 5, avatar: '⊛' },
  { id: '5', name: 'CURSED_WARD', rank: 'Grade 2', mode: 'gojo', activations: 1203, accuracy: 85.6, streak: 3, avatar: '◈' },
  { id: '6', name: 'VOID_WALKER', rank: 'Semi-Grade 1', mode: 'gojo', activations: 987, accuracy: 82.4, streak: 7, avatar: '◈' },
];

const MOCK_TEAMS = [
  { id: '1', name: 'JUJUTSU HIGH', members: 12, rank: 'ELITE', color: '#00d4ff', tag: 'JJH', wins: 847 },
  { id: '2', name: 'CURSED SPIRITS', members: 8, rank: 'ADVANCED', color: '#ff0040', tag: 'CS', wins: 654 },
  { id: '3', name: 'TEN SHADOWS', members: 6, rank: 'ADVANCED', color: '#8800ff', tag: 'TS', wins: 521 },
  { id: '4', name: 'MAHORAGA PACT', members: 4, rank: 'INTERMEDIATE', color: '#ffaa00', tag: 'MP', wins: 312 },
];

const MOCK_PRESETS = [
  { id: '1', name: 'SPEED_SHRINE', creator: 'SUKUNA_REX', technique: 'malevolentShrine', downloads: 342, rating: 4.8, color: '#ff0040' },
  { id: '2', name: 'PRECISE_VOID', creator: 'GOJO_MAIN', technique: 'unlimitedVoid', downloads: 287, rating: 4.9, color: '#00d4ff' },
  { id: '3', name: 'SHADOW_PRO', creator: 'SHADOW_FUSHI', technique: 'chimeraShadowGarden', downloads: 198, rating: 4.6, color: '#8800ff' },
  { id: '4', name: 'FLASH_COMBO', creator: 'CURSED_WARD', technique: 'blackFlash', downloads: 156, rating: 4.5, color: '#ffffff' },
  { id: '5', name: 'WHEEL_MASTER', creator: 'DIVINE_GENERAL', technique: 'maharagaAdaptation', downloads: 134, rating: 4.4, color: '#ffaa00' },
  { id: '6', name: 'PURPLE_SNIPE', creator: 'VOID_WALKER', technique: 'hollowPurple', downloads: 112, rating: 4.7, color: '#cc44ff' },
];

const modeColors = {
  sukuna: '#ff0040', gojo: '#00d4ff', megumi: '#8800ff', mahoraga: '#ffaa00',
};

function UserCard({ user, rank }) {
  const color = modeColors[user.mode] || '#00d4ff';
  return (
    <motion.div
      className="hud-panel p-3 flex items-center gap-3"
      style={{ borderColor: `${color}30` }}
      whileHover={{ borderColor: color, boxShadow: `0 0 12px ${color}30` }}
      transition={{ duration: 0.2 }}
    >
      {/* Rank */}
      <div className="font-display text-xl font-black w-8 text-center" style={{ color: rank <= 3 ? '#ffaa00' : 'rgba(224,240,255,0.3)' }}>
        #{rank}
      </div>

      {/* Avatar */}
      <div
        className="w-10 h-10 flex items-center justify-center text-xl flex-shrink-0"
        style={{ background: `${color}15`, border: `1px solid ${color}40`, color, textShadow: `0 0 10px ${color}` }}
      >
        {user.avatar}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="font-display text-sm tracking-wider truncate" style={{ color }}>
          {user.name}
        </div>
        <div className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.4)' }}>
          {user.rank} // STREAK {user.streak}d
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-3 text-right">
        <div>
          <div className="font-mono" style={{ fontSize: 8, color: 'rgba(224,240,255,0.3)' }}>ACTS</div>
          <div className="font-display text-sm" style={{ color }}>{user.activations.toLocaleString()}</div>
        </div>
        <div>
          <div className="font-mono" style={{ fontSize: 8, color: 'rgba(224,240,255,0.3)' }}>ACC</div>
          <div className="font-display text-sm" style={{ color: '#00ff88' }}>{user.accuracy}%</div>
        </div>
      </div>
    </motion.div>
  );
}

function TeamCard({ team }) {
  const { color } = team;
  return (
    <motion.div
      className="hud-panel p-4 cursor-pointer"
      style={{ borderColor: `${color}30` }}
      whileHover={{ borderColor: color, scale: 1.02, boxShadow: `0 0 15px ${color}30` }}
    >
      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-10 h-10 flex items-center justify-center font-display font-black text-sm"
          style={{ background: `${color}20`, border: `1px solid ${color}60`, color }}
        >
          {team.tag}
        </div>
        <div>
          <div className="font-display text-sm tracking-wider" style={{ color }}>{team.name}</div>
          <div className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.3)' }}>
            {team.members} MEMBERS // {team.rank}
          </div>
        </div>
        <motion.button
          className="ml-auto px-3 py-1 font-display cursor-pointer"
          style={{ fontSize: 9, color, border: `1px solid ${color}40`, background: `${color}10` }}
          whileHover={{ background: `${color}25`, boxShadow: `0 0 10px ${color}30` }}
        >
          JOIN
        </motion.button>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full rounded-full" style={{ background: color, width: `${(team.wins / 1000) * 100}%` }} />
        </div>
        <span className="font-mono" style={{ fontSize: 9, color }}>
          {team.wins} WINS
        </span>
      </div>
    </motion.div>
  );
}

function PresetCard({ preset }) {
  const { color } = preset;
  return (
    <motion.div
      className="hud-panel p-3 cursor-pointer"
      style={{ borderColor: `${color}20` }}
      whileHover={{ borderColor: color, scale: 1.02 }}
    >
      <div className="flex items-center gap-2 mb-2">
        <div className="font-display text-sm font-bold" style={{ color }}>{preset.name}</div>
        <div className="ml-auto flex items-center gap-1">
          <span style={{ color: '#ffaa00', fontSize: 12 }}>★</span>
          <span className="font-mono text-xs" style={{ color: '#ffaa00' }}>{preset.rating}</span>
        </div>
      </div>
      <div className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.3)' }}>
        BY {preset.creator} // {preset.technique.replace(/([A-Z])/g, ' $1').toUpperCase()}
      </div>
      <div className="flex items-center justify-between mt-2">
        <span className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.4)' }}>
          ↓ {preset.downloads} downloads
        </span>
        <motion.button
          className="px-2 py-0.5 font-display cursor-pointer"
          style={{ fontSize: 8, color, border: `1px solid ${color}40`, letterSpacing: '0.1em' }}
          whileHover={{ background: `${color}15` }}
        >
          DOWNLOAD
        </motion.button>
      </div>
    </motion.div>
  );
}

function FindPartnersPanel() {
  const { activeMode } = useStore();
  const color = modeColors[activeMode] || '#00d4ff';
  const partners = MOCK_USERS.filter((u) => u.mode === activeMode).slice(0, 3);

  return (
    <div className="flex flex-col gap-3">
      <div className="font-display text-xs tracking-widest mb-1" style={{ color: 'rgba(224,240,255,0.4)' }}>
        COMPATIBLE TRAINING PARTNERS // {activeMode.toUpperCase()} MODE
      </div>
      {partners.map((user) => (
        <motion.div
          key={user.id}
          className="hud-panel p-3 flex items-center gap-3"
          style={{ borderColor: `${color}30` }}
          whileHover={{ borderColor: color }}
        >
          <div className="text-xl" style={{ color, textShadow: `0 0 8px ${color}` }}>{user.avatar}</div>
          <div className="flex-1">
            <div className="font-display text-sm" style={{ color }}>{user.name}</div>
            <div className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.4)' }}>
              STREAK {user.streak}d // ACC {user.accuracy}%
            </div>
          </div>
          <motion.button
            className="px-3 py-1 font-display cursor-pointer"
            style={{ fontSize: 9, color, border: `1px solid ${color}40`, background: `${color}10` }}
            whileHover={{ boxShadow: `0 0 10px ${color}30` }}
          >
            CHALLENGE
          </motion.button>
        </motion.div>
      ))}
      {partners.length === 0 && (
        <div className="font-mono text-xs text-center py-6" style={{ color: 'rgba(224,240,255,0.2)' }}>
          NO COMPATIBLE PARTNERS FOUND
        </div>
      )}
    </div>
  );
}

const TABS = ['SORCERERS', 'TEAMS', 'PRESETS', 'FIND PARTNER'];

export default function CommunityHub() {
  const [activeTab, setActiveTab] = useState('SORCERERS');
  const { activeMode, user, profile } = useStore();
  const color = modeColors[activeMode] || '#00d4ff';

  return (
    <div className="w-full h-full flex flex-col gap-4 p-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="font-display text-2xl font-black tracking-widest" style={{ color: '#00d4ff', textShadow: '0 0 15px #00d4ff' }}>
            COMMUNITY HUB
          </div>
          <div className="hud-panel px-2 py-0.5 flex items-center gap-2">
            <motion.div className="w-1.5 h-1.5 rounded-full bg-green-400"
              animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity }} />
            <span className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.5)' }}>
              {MOCK_USERS.length} SORCERERS ONLINE
            </span>
          </div>
        </div>

        {!user && (
          <motion.button
            className="hud-panel px-4 py-2 font-display text-xs tracking-widest cursor-pointer"
            style={{ borderColor: color, color }}
            whileHover={{ boxShadow: `0 0 15px ${color}40` }}
          >
            SIGN IN WITH GOOGLE
          </motion.button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 flex-shrink-0">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="px-4 py-2 font-display cursor-pointer transition-all duration-200"
            style={{
              fontSize: 10,
              letterSpacing: '0.1em',
              color: activeTab === tab ? color : 'rgba(224,240,255,0.3)',
              background: activeTab === tab ? `${color}15` : 'transparent',
              border: `1px solid ${activeTab === tab ? color : 'rgba(255,255,255,0.08)'}`,
              boxShadow: activeTab === tab ? `0 0 10px ${color}30` : 'none',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pr-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-2"
          >
            {activeTab === 'SORCERERS' && (
              <>
                <div className="font-display text-xs tracking-widest mb-2" style={{ color: 'rgba(224,240,255,0.3)' }}>
                  TOP SORCERERS BY ACTIVATIONS
                </div>
                {MOCK_USERS.map((user, i) => (
                  <UserCard key={user.id} user={user} rank={i + 1} />
                ))}
              </>
            )}

            {activeTab === 'TEAMS' && (
              <div className="grid grid-cols-2 gap-3">
                {MOCK_TEAMS.map((team) => (
                  <TeamCard key={team.id} team={team} />
                ))}
                <motion.div
                  className="hud-panel p-4 flex flex-col items-center justify-center gap-2 cursor-pointer col-span-2"
                  style={{ borderColor: `${color}30`, borderStyle: 'dashed' }}
                  whileHover={{ borderColor: color }}
                >
                  <span className="font-display text-3xl" style={{ color: `${color}40` }}>+</span>
                  <span className="font-display text-xs tracking-widest" style={{ color: 'rgba(224,240,255,0.3)' }}>
                    CREATE NEW TEAM
                  </span>
                </motion.div>
              </div>
            )}

            {activeTab === 'PRESETS' && (
              <>
                <div className="font-display text-xs tracking-widest mb-2" style={{ color: 'rgba(224,240,255,0.3)' }}>
                  COMMUNITY GESTURE PRESETS
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {MOCK_PRESETS.map((preset) => (
                    <PresetCard key={preset.id} preset={preset} />
                  ))}
                </div>
                <motion.button
                  className="mt-2 w-full py-2 font-display text-xs tracking-widest cursor-pointer"
                  style={{ border: `1px solid ${color}40`, color, background: `${color}10` }}
                  whileHover={{ background: `${color}20` }}
                >
                  + SHARE YOUR GESTURE PRESET
                </motion.button>
              </>
            )}

            {activeTab === 'FIND PARTNER' && <FindPartnersPanel />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
