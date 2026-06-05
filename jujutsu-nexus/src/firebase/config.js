import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, collection, getDocs, query, orderBy, limit, updateDoc, increment } from 'firebase/firestore';

// Replace with your Firebase config
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "demo-api-key",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "jujutsu-nexus.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "jujutsu-nexus",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "jujutsu-nexus.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:123456789:web:abcdef",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Auth functions
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return { user: result.user, error: null };
  } catch (error) {
    return { user: null, error: error.message };
  }
};

export const signOutUser = async () => {
  try {
    await signOut(auth);
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};

// Profile functions
export const createOrUpdateProfile = async (uid, data) => {
  try {
    const ref = doc(db, 'profiles', uid);
    await setDoc(ref, { ...data, updatedAt: new Date() }, { merge: true });
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};

export const getProfile = async (uid) => {
  try {
    const ref = doc(db, 'profiles', uid);
    const snap = await getDoc(ref);
    return { data: snap.exists() ? snap.data() : null, error: null };
  } catch (error) {
    return { data: null, error: error.message };
  }
};

// Leaderboard
export const getLeaderboard = async (type = 'totalActivations', count = 20) => {
  try {
    const q = query(collection(db, 'profiles'), orderBy(type, 'desc'), limit(count));
    const snap = await getDocs(q);
    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return { data, error: null };
  } catch (error) {
    return { data: [], error: error.message };
  }
};

// Save technique activation
export const recordActivation = async (uid, technique, accuracy) => {
  try {
    const ref = doc(db, 'profiles', uid);
    await updateDoc(ref, {
      totalActivations: increment(1),
      xp: increment(50),
      [`techniques.${technique}`]: increment(1),
    });
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};

// Save gesture preset
export const saveGesturePreset = async (uid, preset) => {
  try {
    const ref = doc(db, 'presets', `${uid}_${preset.name}`);
    await setDoc(ref, { ...preset, uid, createdAt: new Date() });
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};

export const getCommunityPresets = async () => {
  try {
    const q = query(collection(db, 'presets'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return { data: snap.docs.map((d) => ({ id: d.id, ...d.data() })), error: null };
  } catch (error) {
    return { data: [], error: error.message };
  }
};
