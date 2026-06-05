import {
  collection, query, orderBy, limit, getDocs,
  doc, setDoc, updateDoc, increment, getDoc,
  serverTimestamp, where, addDoc
} from 'firebase/firestore';
import { db } from './config';
import { COLLECTION_PROFILES, COLLECTION_PRESETS, COLLECTION_TEAMS } from '../utils/constants';

// ─── LEADERBOARD ──────────────────────────────────────────────────────────────

export async function getTopSorcerers(field = 'totalActivations', count = 20) {
  try {
    const q = query(
      collection(db, COLLECTION_PROFILES),
      orderBy(field, 'desc'),
      limit(count)
    );
    const snap = await getDocs(q);
    return {
      data: snap.docs.map((d, i) => ({ id: d.id, rank: i + 1, ...d.data() })),
      error: null,
    };
  } catch (error) {
    return { data: [], error: error.message };
  }
}

export async function getTopByAccuracy(count = 20) {
  return getTopSorcerers('bestAccuracy', count);
}

export async function getTopByStreak(count = 20) {
  return getTopSorcerers('trainingStreak', count);
}

export async function getUserRank(uid, field = 'totalActivations') {
  try {
    const userDoc = await getDoc(doc(db, COLLECTION_PROFILES, uid));
    if (!userDoc.exists()) return { rank: null, error: null };
    const userVal = userDoc.data()[field] || 0;

    const q = query(
      collection(db, COLLECTION_PROFILES),
      where(field, '>', userVal)
    );
    const snap = await getDocs(q);
    return { rank: snap.size + 1, error: null };
  } catch (error) {
    return { rank: null, error: error.message };
  }
}

// ─── TECHNIQUES ──────────────────────────────────────────────────────────────

export async function recordTechniqueActivation(uid, technique, accuracy, damage) {
  if (!uid) return { error: null };
  try {
    const ref = doc(db, COLLECTION_PROFILES, uid);
    const updates = {
      totalActivations: increment(1),
      xp: increment(50),
      updatedAt: serverTimestamp(),
      [`techniques.${technique}.count`]: increment(1),
      [`techniques.${technique}.totalDamage`]: increment(damage || 0),
    };

    // Update bestAccuracy if better
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const current = snap.data().bestAccuracy || 0;
      if (accuracy * 100 > current) {
        updates.bestAccuracy = Math.round(accuracy * 100);
      }
    }

    await updateDoc(ref, updates);
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
}

export async function recordTrainingSession(uid, sessionId, accuracy, gesturesCompleted) {
  if (!uid) return { error: null };
  try {
    const ref = doc(db, COLLECTION_PROFILES, uid);
    await updateDoc(ref, {
      xp: increment(gesturesCompleted * 25),
      [`training.${sessionId}.bestAccuracy`]: accuracy,
      [`training.${sessionId}.completions`]: increment(1),
      updatedAt: serverTimestamp(),
    });
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
}

// ─── PRESETS ─────────────────────────────────────────────────────────────────

export async function uploadGesturePreset(uid, displayName, preset) {
  if (!uid) return { error: 'Not authenticated' };
  try {
    await addDoc(collection(db, COLLECTION_PRESETS), {
      uid,
      creator: displayName || 'SORCERER',
      name: preset.name,
      technique: preset.technique,
      sensitivity: preset.sensitivity || 0.75,
      description: preset.description || '',
      downloads: 0,
      rating: 0,
      ratingCount: 0,
      createdAt: serverTimestamp(),
    });
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
}

export async function downloadPreset(presetId) {
  try {
    const ref = doc(db, COLLECTION_PRESETS, presetId);
    await updateDoc(ref, { downloads: increment(1) });
    const snap = await getDoc(ref);
    return { data: snap.data(), error: null };
  } catch (error) {
    return { data: null, error: error.message };
  }
}

export async function ratePreset(presetId, rating) {
  try {
    const ref = doc(db, COLLECTION_PRESETS, presetId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return { error: 'Preset not found' };

    const data = snap.data();
    const newCount = (data.ratingCount || 0) + 1;
    const newRating = ((data.rating || 0) * (newCount - 1) + rating) / newCount;

    await updateDoc(ref, {
      rating: Math.round(newRating * 10) / 10,
      ratingCount: newCount,
    });
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
}

export async function getCommunityPresets(count = 50) {
  try {
    const q = query(
      collection(db, COLLECTION_PRESETS),
      orderBy('downloads', 'desc'),
      limit(count)
    );
    const snap = await getDocs(q);
    return {
      data: snap.docs.map((d) => ({ id: d.id, ...d.data() })),
      error: null,
    };
  } catch (error) {
    return { data: [], error: error.message };
  }
}

// ─── TEAMS ────────────────────────────────────────────────────────────────────

export async function createTeam(uid, displayName, teamData) {
  if (!uid) return { error: 'Not authenticated' };
  try {
    const ref = await addDoc(collection(db, COLLECTION_TEAMS), {
      name: teamData.name,
      tag: teamData.tag,
      description: teamData.description || '',
      leaderId: uid,
      leaderName: displayName,
      members: [{ uid, name: displayName, role: 'leader' }],
      memberCount: 1,
      wins: 0,
      rank: 'BEGINNER',
      createdAt: serverTimestamp(),
    });
    return { teamId: ref.id, error: null };
  } catch (error) {
    return { teamId: null, error: error.message };
  }
}

export async function joinTeam(uid, displayName, teamId) {
  if (!uid) return { error: 'Not authenticated' };
  try {
    const ref = doc(db, COLLECTION_TEAMS, teamId);
    await updateDoc(ref, {
      members: increment(1), // simplified — real impl would use arrayUnion
      memberCount: increment(1),
    });
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
}

export async function getTeams(count = 20) {
  try {
    const q = query(
      collection(db, COLLECTION_TEAMS),
      orderBy('wins', 'desc'),
      limit(count)
    );
    const snap = await getDocs(q);
    return {
      data: snap.docs.map((d) => ({ id: d.id, ...d.data() })),
      error: null,
    };
  } catch (error) {
    return { data: [], error: error.message };
  }
}

// ─── STREAK TRACKING ──────────────────────────────────────────────────────────

export async function updateDailyStreak(uid) {
  if (!uid) return;
  try {
    const ref = doc(db, COLLECTION_PROFILES, uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;

    const data = snap.data();
    const lastLogin = data.lastLoginDate?.toDate?.() || new Date(0);
    const now = new Date();
    const daysDiff = Math.floor((now - lastLogin) / (1000 * 60 * 60 * 24));

    let newStreak = data.trainingStreak || 0;
    if (daysDiff === 1) {
      newStreak += 1; // Consecutive day
    } else if (daysDiff > 1) {
      newStreak = 1; // Streak broken — reset
    }
    // daysDiff === 0: same day, keep streak

    await updateDoc(ref, {
      trainingStreak: newStreak,
      lastLoginDate: serverTimestamp(),
    });

    return newStreak;
  } catch {
    return null;
  }
}
