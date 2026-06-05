import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from './stores/useStore';
import { useGameLoop } from './hooks/useGameLoop';
import { useAudio } from './audio/useAudio';
import { useFirebaseAuth } from './hooks/useFirebaseAuth';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useEnemyAI } from './hooks/useEnemyAI';
import { useDomainExpansion } from './hooks/useDomainExpansion';
import { usePerformanceMonitor } from './hooks/usePerformanceMonitor';

import LoadingScreen from './components/LoadingScreen';
import Navigation from './components/Navigation';
import CustomCursor from './components/CustomCursor';
import HUD from './hud/HUD';
import CameraFeed from './components/camera/CameraFeed';
import TechniqueLibrary from './components/techniques/TechniqueLibrary';
import TrainingMode from './components/training/TrainingMode';
import Profile from './components/profile/Profile';
import Leaderboard from './components/leaderboard/Leaderboard';
import CommunityHub from './components/community/CommunityHub';
import Settings from './components/settings/Settings';
import DebugPanel from './components/debug/DebugPanel';
import DomainExpansionOverlay from './components/domain/DomainExpansionOverlay';
import WelcomeModal from './components/WelcomeModal';
import ModeTransitionEffect from './components/ModeTransitionEffect';
import TechniqueToast from './components/techniques/TechniqueToast';

const modeClasses = {
  sukuna: 'mode-sukuna',
  gojo: 'mode-gojo',
  megumi: 'mode-megumi',
  mahoraga: 'mode-mahoraga',
};

const modeColors = {
  sukuna: '#ff0040',
  gojo: '#00d4ff',
  megumi: '#8800ff',
  mahoraga: '#ffaa00',
};

function PanelView({ children }) {
  const { activeMode } = useStore();
  const color = modeColors[activeMode] || '#00d4ff';

  return (
    <div
      className="flex-1 relative overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at 30% 30%, rgba(0,20,40,0.9) 0%, rgba(2,4,8,0.98) 100%)',
      }}
    >
      {/* CRT grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(${color}05 1px, transparent 1px), linear-gradient(90deg, ${color}05 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
          zIndex: 0,
        }}
      />
      {/* Corner glows */}
      <div className="absolute top-0 left-0 w-96 h-96 pointer-events-none" style={{ background: `radial-gradient(ellipse at 0% 0%, ${color}08 0%, transparent 70%)`, zIndex: 0 }} />
      <div className="absolute bottom-0 right-0 w-96 h-96 pointer-events-none" style={{ background: `radial-gradient(ellipse at 100% 100%, ${color}06 0%, transparent 70%)`, zIndex: 0 }} />
      {/* Scanlines */}
      <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.1) 2px, rgba(0,0,0,0.1) 4px)', zIndex: 0 }} />
      <div className="relative z-10 w-full h-full overflow-hidden">{children}</div>
    </div>
  );
}

function AppSystems() {
  useGameLoop();
  useAudio();
  useFirebaseAuth();
  useKeyboardShortcuts();
  useEnemyAI();
  useDomainExpansion();
  usePerformanceMonitor();
  return null;
}

function AppInner() {
  const { currentView, isLoading, activeMode } = useStore();

  useEffect(() => {
    const root = document.documentElement;
    Object.values(modeClasses).forEach((c) => root.classList.remove(c));
    if (modeClasses[activeMode]) root.classList.add(modeClasses[activeMode]);
  }, [activeMode]);

  return (
    <div
      className={`w-screen h-screen overflow-hidden flex ${modeClasses[activeMode] || ''}`}
      style={{ fontFamily: '"Exo 2", sans-serif', background: '#020408' }}
    >
      <AppSystems />
      <CustomCursor />
      <LoadingScreen />
      <DomainExpansionOverlay />
      <ModeTransitionEffect />
      {!isLoading && <TechniqueToast />}
      {!isLoading && <DebugPanel />}

      <AnimatePresence>
        {!isLoading && (
          <motion.div
            className="w-full h-full flex overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Navigation />

            <div className="flex-1 relative overflow-hidden">
              <AnimatePresence mode="wait">
                {currentView === 'combat' && (
                  <motion.div key="combat" className="absolute inset-0"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}>
                    <CameraFeed />
                    <HUD />
                  </motion.div>
                )}
                {currentView === 'techniques' && (
                  <motion.div key="techniques" className="absolute inset-0"
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}>
                    <PanelView><TechniqueLibrary /></PanelView>
                  </motion.div>
                )}
                {currentView === 'training' && (
                  <motion.div key="training" className="absolute inset-0"
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}>
                    <PanelView><TrainingMode /></PanelView>
                  </motion.div>
                )}
                {currentView === 'profile' && (
                  <motion.div key="profile" className="absolute inset-0"
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}>
                    <PanelView><Profile /></PanelView>
                  </motion.div>
                )}
                {currentView === 'leaderboard' && (
                  <motion.div key="leaderboard" className="absolute inset-0"
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}>
                    <PanelView><Leaderboard /></PanelView>
                  </motion.div>
                )}
                {currentView === 'community' && (
                  <motion.div key="community" className="absolute inset-0"
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}>
                    <PanelView><CommunityHub /></PanelView>
                  </motion.div>
                )}
                {currentView === 'settings' && (
                  <motion.div key="settings" className="absolute inset-0"
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}>
                    <PanelView><Settings /></PanelView>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!isLoading && <WelcomeModal />}
    </div>
  );
}

export default function App() {
  return <AppInner />;
}
