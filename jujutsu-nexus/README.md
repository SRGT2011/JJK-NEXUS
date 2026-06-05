# ⚔ JUJUTSU NEXUS — Cursed Energy Detection System

> A production-quality, futuristic hand-tracking combat web application inspired by Jujutsu Kaisen.
> Perform real hand signs with your webcam to activate supernatural techniques.

---

## 🌟 Features

| Feature | Details |
|---------|---------|
| **Post-Processing** | Bloom, chromatic aberration, film grain, vignette, scanlines — mode-reactive via Three.js GLSL shaders |
| **Hand Tracking** | MediaPipe Hands — 21 landmark real-time tracking |
| **Cursed Energy Overlay** | Custom canvas visualization per character mode |
| **4 Character Modes** | Gojo, Sukuna, Megumi, Mahoraga — each with unique visuals |
| **6 Techniques** | Each requires a specific real hand gesture |
| **Stickman Enemy** | Animated SVG opponent that fights back |
| **Domain Expansion** | Cinematic mode with camera effects |
| **Training Mode** | Teaches correct gesture placement with real-time feedback |
| **Leaderboard** | Firebase-backed global rankings |
| **Community Hub** | Profiles, teams, preset sharing |
| **60 FPS Target** | GPU-accelerated WebGL rendering |
| **Futuristic HUD** | Full Iron Man–style holographic interface |

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- A modern browser with WebGL support
- (Optional) Webcam for real hand tracking

### Installation

```bash
# 1. Clone the repo
git clone https://github.com/your-username/jujutsu-nexus.git
cd jujutsu-nexus

# 2. Install dependencies
npm install

# 3. Set up Firebase (optional — app works in demo mode without it)
cp .env.example .env.local
# Edit .env.local with your Firebase credentials

# 4. Start development server
npm run dev

# 5. Open in browser
# http://localhost:5173
```

### Build for Production

```bash
npm run build
npm run preview
```

---

## 🖐 Gesture Reference

| Technique | Gesture | Character | Energy Cost |
|-----------|---------|-----------|-------------|
| **Malevolent Shrine** | Extend index/middle/ring, curl pinky | Sukuna | 40 CE |
| **Unlimited Void** | Open palm, all fingers spread wide | Gojo | 50 CE |
| **Chimera Shadow Garden** | Claw shape — all 4 fingers curled | Megumi | 35 CE |
| **Hollow Purple** | V sign — index + middle extended | Gojo | 60 CE |
| **Black Flash** | Tight closed fist | All | 20 CE |
| **Mahoraga Adaptation** | Thumbs up, others lightly curled | Mahoraga | 45 CE |

> **Tip:** Hold each gesture steady for ~0.3 seconds for detection to lock in.

---

## 🎭 Character Modes

Switch modes via the top navigation bar or Settings:

- **GOJO MODE** — Blue energy lattice, infinity particles, spatial distortions
- **SUKUNA MODE** — Red/black markings, slash trails, shrine energy
- **MEGUMI MODE** — Shadow energy network, hexagonal nodes, dark aura
- **MAHORAGA MODE** — Golden adaptive wheel, sacred symbols, rotating rings

---

## 🔥 Firebase Setup (for leaderboard + auth)

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project named `jujutsu-nexus`
3. Enable **Authentication** → Google Sign-In
4. Enable **Firestore Database** (start in test mode)
5. Copy your config to `.env.local`

### Firestore Collections Used

| Collection | Purpose |
|------------|---------|
| `profiles` | User profiles, XP, stats |
| `presets` | Community gesture presets |

---

## 🗂 Project Structure

```
jujutsu-nexus/
├── public/
│   └── nexus-icon.svg
├── src/
│   ├── components/
│   │   ├── camera/
│   │   │   └── CameraFeed.jsx         # Live webcam + overlay
│   │   ├── techniques/
│   │   │   └── TechniqueLibrary.jsx   # Browse & activate techniques
│   │   ├── training/
│   │   │   └── TrainingMode.jsx       # Gesture training sessions
│   │   ├── profile/
│   │   │   └── Profile.jsx            # User profile + XP
│   │   ├── leaderboard/
│   │   │   └── Leaderboard.jsx        # Global rankings
│   │   ├── community/
│   │   │   └── CommunityHub.jsx       # Teams, presets, partners
│   │   ├── settings/
│   │   │   └── Settings.jsx           # System settings
│   │   ├── CustomCursor.jsx           # HUD-style cursor
│   │   ├── LoadingScreen.jsx          # Boot sequence
│   │   └── Navigation.jsx             # Sidebar nav
│   ├── combat/
│   │   └── StickmanEnemy.jsx          # Animated SVG enemy
│   ├── effects/
│   │   └── CursedEnergyCanvas.jsx     # Custom hand visualization
│   ├── firebase/
│   │   └── config.js                  # Firebase init + helpers
│   ├── hooks/
│   │   └── useHandTracking.js         # MediaPipe integration + gesture detection
│   ├── hud/
│   │   └── HUD.jsx                    # Full HUD overlay
│   ├── stores/
│   │   └── useStore.js                # Zustand global state
│   ├── styles/
│   │   └── global.css                 # Tailwind + custom animations
│   ├── App.jsx                        # Root layout + routing
│   └── main.jsx                       # Entry point
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── README.md
```

---

## ⚡ Performance Tips

- Use **Chrome** or **Edge** for best WebGL performance
- Grant camera permissions on first load
- Set resolution to `480p` in Settings for 60+ FPS on slower devices
- Disable particle effects if performance degrades

---

## 🧠 How Gesture Detection Works

1. **MediaPipe Hands** processes each camera frame and returns 21 3D landmarks
2. Each landmark is a `{x, y, z}` normalized coordinate
3. **Finger extension scores** are computed by comparing tip-to-wrist distance vs MCP-to-wrist distance
4. Each technique has a `check(landmarks) → score (0–1)` function
5. A gesture must score > **0.6** and be **sustained for ~0.3s** (9 frames at 30fps) to register
6. The custom canvas visualizer renders energy streams, nodes, and effects in `requestAnimationFrame` loops
7. No MediaPipe drawing utils are used — everything is drawn from scratch

---

## 📄 License

MIT — use freely, credit appreciated.

---

*Built with React · Vite · MediaPipe · Three.js · Framer Motion · Zustand · TailwindCSS · Firebase*
