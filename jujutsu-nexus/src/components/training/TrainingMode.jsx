import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../stores/useStore';
import { GESTURE_CONFIGS } from '../../hooks/useHandTracking';

const TRAINING_SESSIONS = [
  {
    id: 'basics',
    name: 'CURSED ENERGY BASICS',
    description: 'Learn fundamental hand positions for channeling cursed energy',
    difficulty: 'BEGINNER',
    gestures: ['blackFlash', 'unlimitedVoid'],
    color: '#00ff88',
  },
  {
    id: 'sukuna',
    name: 'SUKUNA TECHNIQUE MASTERY',
    description: 'Master the Malevolent Shrine activation gesture',
    difficulty: 'ADVANCED',
    gestures: ['malevolentShrine'],
    color: '#ff0040',
  },
  {
    id: 'shadows',
    name: 'TEN SHADOWS TRAINING',
    description: 'Channel shadow energy through precise claw formations',
    difficulty: 'INTERMEDIATE',
    gestures: ['chimeraShadowGarden', 'maharagaAdaptation'],
    color: '#8800ff',
  },
  {
    id: 'gojo',
    name: 'INFINITY MASTERY',
    description: 'Achieve Gojo-level precision with void techniques',
    difficulty: 'EXPERT',
    gestures: ['unlimitedVoid', 'hollowPurple'],
    color: '#00d4ff',
  },
];

const DIFFICULTY_COLORS = {
  BEGINNER: '#00ff88',
  INTERMEDIATE: '#00d4ff',
  ADVANCED: '#ffaa00',
  EXPERT: '#ff0040',
};

// Visual gesture guide - shows ideal hand position
function GestureGuide({ gesture, config }) {
  if (!gesture) return null;

  const guides = {
    malevolentShrine: {
      svg: (
        <g stroke="#ff0040" strokeWidth="2" fill="none">
          {/* Palm */}
          <ellipse cx="60" cy="80" rx="35" ry="40" strokeOpacity="0.3" />
          {/* Thumb curled */}
          <path d="M 30 75 Q 25 65 28 55 Q 32 45 38 48" strokeDasharray="4 2" />
          {/* Index extended */}
          <path d="M 42 42 L 40 10" strokeWidth="3" />
          <circle cx="40" cy="8" r="4" fill="#ff0040" />
          {/* Middle extended */}
          <path d="M 54 38 L 52 5" strokeWidth="3" />
          <circle cx="52" cy="3" r="4" fill="#ff0040" />
          {/* Ring extended */}
          <path d="M 65 40 L 65 8" strokeWidth="3" />
          <circle cx="65" cy="6" r="4" fill="#ff0040" />
          {/* Pinky CURLED */}
          <path d="M 76 48 Q 82 50 80 58 Q 78 65 74 62" strokeDasharray="3 3" strokeOpacity="0.6" />
          {/* X mark on pinky */}
          <line x1="76" y1="48" x2="82" y2="54" stroke="#ff0040" strokeWidth="1.5" />
          <line x1="82" y1="48" x2="76" y2="54" stroke="#ff0040" strokeWidth="1.5" />
        </g>
      ),
      hint: 'Curl your PINKY finger inward. Extend index, middle, ring.',
    },
    unlimitedVoid: {
      svg: (
        <g stroke="#00d4ff" strokeWidth="2" fill="none">
          <ellipse cx="60" cy="80" rx="35" ry="40" strokeOpacity="0.3" />
          {/* All fingers extended and spread */}
          <path d="M 25 60 L 15 25" strokeWidth="3" /><circle cx="13" cy="22" r="4" fill="#00d4ff" />
          <path d="M 40 42 L 35 8" strokeWidth="3" /><circle cx="34" cy="5" r="4" fill="#00d4ff" />
          <path d="M 55 38 L 53 4" strokeWidth="3" /><circle cx="52" cy="2" r="4" fill="#00d4ff" />
          <path d="M 68 40 L 70 6" strokeWidth="3" /><circle cx="71" cy="3" r="4" fill="#00d4ff" />
          <path d="M 80 50 L 88 20" strokeWidth="3" /><circle cx="90" cy="17" r="4" fill="#00d4ff" />
          {/* Spread indicators */}
          <path d="M 15 30 Q 35 20 53 10 Q 70 5 88 22" strokeDasharray="3 6" strokeOpacity="0.4" />
          {/* Infinity symbol */}
          <ellipse cx="45" cy="75" rx="12" ry="7" strokeOpacity="0.5" />
          <ellipse cx="75" cy="75" rx="12" ry="7" strokeOpacity="0.5" />
        </g>
      ),
      hint: 'Open palm facing camera. SPREAD all fingers as wide as possible.',
    },
    chimeraShadowGarden: {
      svg: (
        <g stroke="#8800ff" strokeWidth="2" fill="none">
          <ellipse cx="60" cy="80" rx="35" ry="40" strokeOpacity="0.3" />
          {/* All fingers curled into claw */}
          <path d="M 40 42 Q 38 55 42 60" strokeDasharray="3 3" />
          <path d="M 52 38 Q 52 52 56 57" strokeDasharray="3 3" />
          <path d="M 65 40 Q 65 54 68 59" strokeDasharray="3 3" />
          <path d="M 76 48 Q 80 58 77 63" strokeDasharray="3 3" />
          {/* Claw tips */}
          <circle cx="42" cy="62" r="4" fill="#8800ff" fillOpacity="0.6" />
          <circle cx="56" cy="59" r="4" fill="#8800ff" fillOpacity="0.6" />
          <circle cx="68" cy="61" r="4" fill="#8800ff" fillOpacity="0.6" />
          <circle cx="77" cy="65" r="4" fill="#8800ff" fillOpacity="0.6" />
          {/* Claw arc */}
          <path d="M 38 65 Q 60 70 80 68" strokeOpacity="0.5" />
        </g>
      ),
      hint: 'CURL all four fingers downward. Form a menacing claw shape.',
    },
    hollowPurple: {
      svg: (
        <g stroke="#cc44ff" strokeWidth="2" fill="none">
          <ellipse cx="60" cy="80" rx="35" ry="40" strokeOpacity="0.3" />
          {/* Index and middle extended in V */}
          <path d="M 46 42 L 40 8" strokeWidth="3" /><circle cx="38" cy="5" r="4" fill="#cc44ff" />
          <path d="M 58 38 L 60 4" strokeWidth="3" /><circle cx="60" cy="2" r="4" fill="#cc44ff" />
          {/* Ring and pinky curled */}
          <path d="M 68 40 Q 70 55 68 62" strokeDasharray="3 3" strokeOpacity="0.6" />
          <path d="M 78 48 Q 82 58 78 64" strokeDasharray="3 3" strokeOpacity="0.6" />
          {/* V indicator */}
          <path d="M 38 12 L 60 2 L 60 12" strokeDasharray="2 4" strokeOpacity="0.4" />
          {/* Purple orb at center */}
          <circle cx="50" cy="8" r="12" strokeDasharray="4 4" strokeOpacity="0.5" />
        </g>
      ),
      hint: 'Extend INDEX and MIDDLE fingers in a V shape. Keep ring and pinky closed.',
    },
    blackFlash: {
      svg: (
        <g stroke="#ffffff" strokeWidth="2" fill="none">
          <ellipse cx="60" cy="80" rx="35" ry="40" strokeOpacity="0.3" />
          {/* Tight fist - all curled */}
          <path d="M 38 45 Q 38 62 42 68" strokeDasharray="3 2" />
          <path d="M 50 40 Q 52 58 54 65" strokeDasharray="3 2" />
          <path d="M 62 40 Q 64 58 64 66" strokeDasharray="3 2" />
          <path d="M 73 46 Q 76 60 74 67" strokeDasharray="3 2" />
          {/* Knuckles */}
          <path d="M 36 44 Q 55 35 76 44" strokeOpacity="0.6" strokeWidth="3" />
          {/* Impact lines */}
          <line x1="20" y1="30" x2="15" y2="20" strokeOpacity="0.5" />
          <line x1="35" y1="20" x2="32" y2="10" strokeOpacity="0.5" />
          <line x1="55" y1="15" x2="55" y2="5" strokeOpacity="0.5" />
          <line x1="75" y1="20" x2="80" y2="10" strokeOpacity="0.5" />
          {/* Flash burst */}
          <circle cx="55" cy="30" r="20" strokeDasharray="5 5" strokeOpacity="0.3" />
        </g>
      ),
      hint: 'Close ALL fingers into a TIGHT FIST. Compress your hand completely.',
    },
    maharagaAdaptation: {
      svg: (
        <g stroke="#ffaa00" strokeWidth="2" fill="none">
          <ellipse cx="60" cy="80" rx="35" ry="40" strokeOpacity="0.3" />
          {/* Thumb extended up */}
          <path d="M 30 72 Q 22 60 20 45 Q 18 30 22 22" strokeWidth="3" />
          <circle cx="21" cy="20" r="5" fill="#ffaa00" />
          {/* Other fingers semi-curled */}
          <path d="M 42 42 Q 42 55 45 62" strokeDasharray="3 3" strokeOpacity="0.7" />
          <path d="M 55 38 Q 57 52 58 60" strokeDasharray="3 3" strokeOpacity="0.7" />
          <path d="M 67 40 Q 68 54 67 62" strokeDasharray="3 3" strokeOpacity="0.7" />
          <path d="M 78 48 Q 80 58 78 64" strokeDasharray="3 3" strokeOpacity="0.7" />
          {/* Sacred wheel */}
          <circle cx="21" cy="20" r="15" strokeDasharray="4 4" strokeOpacity="0.4" />
          {/* Wheel spokes */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
            <line
              key={i}
              x1="21" y1="20"
              x2={21 + 14 * Math.cos((angle * Math.PI) / 180)}
              y2={20 + 14 * Math.sin((angle * Math.PI) / 180)}
              strokeOpacity="0.3"
            />
          ))}
        </g>
      ),
      hint: 'THUMB extended upward. Keep other fingers lightly curled (not tight fist).',
    },
  };

  const guide = guides[gesture];
  return guide ? (
    <div className="flex flex-col items-center gap-3">
      <svg width="120" height="120" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        {guide.svg}
      </svg>
      <p className="font-mono text-center text-xs" style={{ color: 'rgba(224,240,255,0.6)' }}>
        {guide.hint}
      </p>
    </div>
  ) : null;
}

// Accuracy ring
function AccuracyRing({ accuracy, color }) {
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (accuracy / 100) * circumference;

  return (
    <div className="relative w-28 h-28 flex items-center justify-center">
      <svg width="112" height="112" viewBox="0 0 112 112">
        {/* Background ring */}
        <circle cx="56" cy="56" r="45" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
        {/* Progress ring */}
        <motion.circle
          cx="56" cy="56" r="45"
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform="rotate(-90 56 56)"
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
          transition={{ duration: 0.3 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-2xl font-black" style={{ color, textShadow: `0 0 10px ${color}` }}>
          {Math.round(accuracy)}%
        </span>
        <span className="font-mono" style={{ fontSize: 8, color: 'rgba(224,240,255,0.4)' }}>ACCURACY</span>
      </div>
    </div>
  );
}

export default function TrainingMode() {
  const [selectedSession, setSelectedSession] = useState(null);
  const [currentGestureIdx, setCurrentGestureIdx] = useState(0);
  const [sessionActive, setSessionActive] = useState(false);
  const [accuracy, setAccuracy] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [successes, setSuccesses] = useState(0);
  const [feedback, setFeedback] = useState([]);
  const [countdown, setCountdown] = useState(3);
  const [countdownActive, setCountdownActive] = useState(false);
  const countdownRef = useRef(null);
  const { currentGesture, gestureConfidence, handDetected } = useStore();

  const currentTargetGesture = selectedSession?.gestures[currentGestureIdx];
  const config = currentTargetGesture ? GESTURE_CONFIGS[currentTargetGesture] : null;

  // Track accuracy during session
  useEffect(() => {
    if (!sessionActive || !currentTargetGesture) return;

    if (handDetected) {
      setAttempts((a) => a + 1);
      if (currentGesture === currentTargetGesture && gestureConfidence > 0.7) {
        setSuccesses((s) => s + 1);
        const fb = {
          id: Date.now(),
          type: 'success',
          message: `✓ ${currentTargetGesture.replace(/([A-Z])/g, ' $1').toUpperCase()} DETECTED`,
          confidence: gestureConfidence,
        };
        setFeedback((f) => [fb, ...f.slice(0, 4)]);

        // Auto-advance after sustained success
        setTimeout(() => {
          if (currentGestureIdx < selectedSession.gestures.length - 1) {
            setCurrentGestureIdx((i) => i + 1);
          }
        }, 2000);
      }
    }

    if (attempts > 0) {
      setAccuracy((successes / attempts) * 100);
    }
  }, [currentGesture, gestureConfidence, handDetected, sessionActive, currentTargetGesture, attempts, successes, currentGestureIdx, selectedSession]);

  const startSession = (session) => {
    setSelectedSession(session);
    setCurrentGestureIdx(0);
    setAccuracy(0);
    setAttempts(0);
    setSuccesses(0);
    setFeedback([]);
    setCountdownActive(true);
    setCountdown(3);

    let c = 3;
    countdownRef.current = setInterval(() => {
      c--;
      setCountdown(c);
      if (c <= 0) {
        clearInterval(countdownRef.current);
        setCountdownActive(false);
        setSessionActive(true);
      }
    }, 1000);
  };

  const stopSession = () => {
    clearInterval(countdownRef.current);
    setSessionActive(false);
    setCountdownActive(false);
    setSelectedSession(null);
  };

  return (
    <div className="w-full h-full flex flex-col gap-4 p-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <div className="font-display text-2xl font-black tracking-widest" style={{ color: '#00d4ff', textShadow: '0 0 15px #00d4ff' }}>
          TRAINING MODE
        </div>
        {sessionActive && (
          <motion.div
            className="px-2 py-0.5 font-display text-xs tracking-widest"
            style={{ color: '#00ff88', border: '1px solid #00ff8840', background: '#00ff8810' }}
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            ● SESSION ACTIVE
          </motion.div>
        )}
      </div>

      <div className="flex gap-4 flex-1 overflow-hidden">
        {/* Left: session picker */}
        {!sessionActive && !countdownActive && (
          <div className="w-72 flex flex-col gap-3 overflow-y-auto">
            {TRAINING_SESSIONS.map((session, i) => (
              <motion.div
                key={session.id}
                className="hud-panel p-4 cursor-pointer technique-card"
                style={{ borderColor: selectedSession?.id === session.id ? session.color : 'rgba(255,255,255,0.08)' }}
                onClick={() => startSession(session)}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-display text-sm tracking-wider" style={{ color: session.color }}>
                    {session.name}
                  </span>
                  <span
                    className="font-display px-1.5 py-0.5"
                    style={{
                      fontSize: 8,
                      color: DIFFICULTY_COLORS[session.difficulty],
                      border: `1px solid ${DIFFICULTY_COLORS[session.difficulty]}40`,
                    }}
                  >
                    {session.difficulty}
                  </span>
                </div>
                <p className="font-body text-xs" style={{ color: 'rgba(224,240,255,0.5)' }}>
                  {session.description}
                </p>
                <div className="mt-2 font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.3)' }}>
                  {session.gestures.length} TECHNIQUES TO MASTER
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Center / Right: active training */}
        <div className="flex-1 flex flex-col gap-4 overflow-hidden">
          {/* Countdown */}
          <AnimatePresence>
            {countdownActive && (
              <motion.div
                className="absolute inset-0 flex items-center justify-center z-50"
                style={{ background: 'rgba(0,0,0,0.8)' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={countdown}
                    className="font-display text-9xl font-black"
                    style={{
                      color: '#00d4ff',
                      textShadow: '0 0 30px #00d4ff, 0 0 60px #00d4ff',
                    }}
                    initial={{ scale: 2, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    {countdown === 0 ? 'GO' : countdown}
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          {sessionActive && selectedSession && (
            <>
              {/* Progress */}
              <div className="hud-panel p-3 flex items-center gap-4 flex-shrink-0">
                <span className="font-display text-xs tracking-widest" style={{ color: 'rgba(224,240,255,0.4)' }}>
                  PROGRESS
                </span>
                <div className="flex gap-1.5 flex-1">
                  {selectedSession.gestures.map((g, i) => (
                    <div
                      key={g}
                      className="h-1.5 flex-1 rounded-full"
                      style={{
                        background: i < currentGestureIdx ? selectedSession.color :
                                    i === currentGestureIdx ? `${selectedSession.color}80` : 'rgba(255,255,255,0.1)',
                      }}
                    />
                  ))}
                </div>
                <span className="font-mono text-xs" style={{ color: selectedSession.color }}>
                  {currentGestureIdx + 1}/{selectedSession.gestures.length}
                </span>
              </div>

              {/* Main training area */}
              <div className="flex gap-4 flex-1 overflow-hidden">
                {/* Gesture guide */}
                <div className="hud-panel p-6 flex flex-col items-center justify-center gap-4 w-64 flex-shrink-0">
                  <div className="font-display text-xs tracking-widest text-center" style={{ color: 'rgba(224,240,255,0.4)' }}>
                    TARGET GESTURE
                  </div>
                  <div className="font-display text-sm tracking-wider text-center" style={{ color: selectedSession.color }}>
                    {currentTargetGesture?.replace(/([A-Z])/g, ' $1').toUpperCase()}
                  </div>
                  <GestureGuide gesture={currentTargetGesture} config={config} />
                </div>

                {/* Stats + feedback */}
                <div className="flex-1 flex flex-col gap-3 overflow-hidden">
                  {/* Accuracy + stats */}
                  <div className="hud-panel p-4 flex items-center gap-6">
                    <AccuracyRing accuracy={accuracy} color={selectedSession.color} />
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { label: 'ATTEMPTS', value: attempts },
                        { label: 'SUCCESSES', value: successes },
                        { label: 'CURRENT', value: currentGesture?.replace(/([A-Z])/g, ' $1').toUpperCase().slice(0, 12) || '---' },
                        { label: 'CONFIDENCE', value: `${Math.round(gestureConfidence * 100)}%` },
                      ].map(({ label, value }) => (
                        <div key={label}>
                          <div className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.3)' }}>{label}</div>
                          <div className="font-display text-lg font-bold" style={{ color: selectedSession.color }}>
                            {value}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Live status */}
                    <div className="ml-auto flex flex-col items-center gap-2">
                      <motion.div
                        className="w-4 h-4 rounded-full"
                        style={{ background: handDetected ? selectedSession.color : '#333' }}
                        animate={handDetected ? { scale: [1, 1.3, 1] } : {}}
                        transition={{ duration: 1, repeat: Infinity }}
                      />
                      <span className="font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.4)' }}>
                        {handDetected ? 'TRACKING' : 'NO HAND'}
                      </span>
                    </div>
                  </div>

                  {/* Feedback stream */}
                  <div className="hud-panel p-3 flex-1 overflow-hidden">
                    <div className="font-display text-xs tracking-widest mb-2" style={{ color: 'rgba(224,240,255,0.3)' }}>
                      REAL-TIME FEEDBACK
                    </div>
                    <div className="flex flex-col gap-1.5 overflow-y-auto">
                      <AnimatePresence mode="popLayout">
                        {feedback.map((fb) => (
                          <motion.div
                            key={fb.id}
                            className="flex items-center gap-2 px-2 py-1"
                            style={{
                              background: fb.type === 'success' ? 'rgba(0,255,136,0.08)' : 'rgba(255,0,64,0.08)',
                              border: `1px solid ${fb.type === 'success' ? '#00ff8830' : '#ff004030'}`,
                            }}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, height: 0 }}
                          >
                            <span style={{ color: fb.type === 'success' ? '#00ff88' : '#ff0040', fontSize: 12 }}>
                              {fb.type === 'success' ? '✓' : '✗'}
                            </span>
                            <span className="font-mono text-xs" style={{ color: fb.type === 'success' ? '#00ff88' : '#ff0040' }}>
                              {fb.message}
                            </span>
                            {fb.confidence && (
                              <span className="ml-auto font-mono" style={{ fontSize: 9, color: 'rgba(224,240,255,0.4)' }}>
                                {Math.round(fb.confidence * 100)}% conf
                              </span>
                            )}
                          </motion.div>
                        ))}
                      </AnimatePresence>

                      {feedback.length === 0 && (
                        <div className="font-mono text-xs text-center py-4" style={{ color: 'rgba(224,240,255,0.2)' }}>
                          AWAITING GESTURE INPUT...
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Stop button */}
              <motion.button
                className="hud-panel py-2 font-display text-sm tracking-widest cursor-pointer"
                style={{ borderColor: '#ff004040', color: '#ff0040' }}
                whileHover={{ scale: 1.01, borderColor: '#ff0040', boxShadow: '0 0 15px rgba(255,0,64,0.3)' }}
                onClick={stopSession}
              >
                END TRAINING SESSION
              </motion.button>
            </>
          )}

          {!sessionActive && !countdownActive && (
            <div className="flex-1 flex items-center justify-center">
              <div className="flex flex-col items-center gap-4 text-center">
                <motion.div
                  className="text-6xl"
                  style={{ color: '#00d4ff', textShadow: '0 0 20px #00d4ff' }}
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  ◈
                </motion.div>
                <div className="font-display text-xl tracking-widest" style={{ color: 'rgba(224,240,255,0.5)' }}>
                  SELECT A TRAINING SESSION
                </div>
                <div className="font-mono text-sm" style={{ color: 'rgba(224,240,255,0.3)' }}>
                  Master your techniques. Become a Special Grade Sorcerer.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
