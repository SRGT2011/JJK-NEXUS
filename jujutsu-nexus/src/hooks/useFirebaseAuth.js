import { useEffect, useRef, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, getProfile, createOrUpdateProfile, recordActivation } from '../firebase/config';
import useStore from '../stores/useStore';

export function useFirebaseAuth() {
  const { setUser, updateProfile } = useStore();
  const prevTechRef = useRef(null);

  // Listen to auth state changes
  useEffect(() => {
    let unsubscribe;
    try {
      unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          setUser(firebaseUser);

          // Load or create profile
          const { data, error } = await getProfile(firebaseUser.uid);
          if (!error && data) {
            updateProfile({
              name: data.name || firebaseUser.displayName || 'SORCERER',
              rank: data.rank || 'Grade 4',
              totalActivations: data.totalActivations || 0,
              bestAccuracy: data.bestAccuracy || 0,
              trainingStreak: data.trainingStreak || 0,
              xp: data.xp || 0,
            });
          } else {
            const newProfile = {
              name: firebaseUser.displayName || 'SORCERER',
              email: firebaseUser.email,
              rank: 'Grade 4',
              totalActivations: 0,
              bestAccuracy: 0,
              trainingStreak: 0,
              xp: 0,
              level: 1,
              createdAt: new Date(),
            };
            await createOrUpdateProfile(firebaseUser.uid, newProfile);
            updateProfile(newProfile);
          }
        } else {
          setUser(null);
        }
      });
    } catch (err) {
      console.warn('Firebase auth unavailable (demo mode):', err.message);
    }

    return () => unsubscribe?.();
  }, [setUser, updateProfile]);

  // Save activation to Firebase when technique fires
  useEffect(() => {
    return useStore.subscribe((state) => {
      const { user, techniqueActive, activeTechnique, gestureConfidence } = state;
      if (!user || !techniqueActive || !activeTechnique) return;
      if (activeTechnique === prevTechRef.current) return;
      prevTechRef.current = activeTechnique;
      recordActivation(user.uid, activeTechnique, gestureConfidence).catch(() => {});
    });
  }, []);

  // Sync profile to Firebase periodically
  const syncProfile = useCallback(async () => {
    const { user, profile: p } = useStore.getState();
    if (!user) return;
    try {
      await createOrUpdateProfile(user.uid, {
        name: p.name,
        rank: p.rank,
        totalActivations: p.totalActivations,
        bestAccuracy: p.bestAccuracy,
        trainingStreak: p.trainingStreak,
        xp: p.xp,
        level: p.level,
      });
    } catch {
      // Silent fail in demo mode
    }
  }, []);

  useEffect(() => {
    const id = setInterval(syncProfile, 60_000);
    return () => clearInterval(id);
  }, [syncProfile]);

  return { syncProfile };
}
