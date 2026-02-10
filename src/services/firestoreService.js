import {
  doc,
  setDoc,
  getDoc,
  collection,
  onSnapshot,
  updateDoc,
} from 'firebase/firestore';
import { db, appId } from '../config/firebase';

const getSessionDocRef = (sessionId) => {
  return doc(
    db,
    'artifacts',
    appId,
    'public',
    'data',
    'sessions',
    sessionId
  );
};

export async function initializeGameState(sessionId, userId) {
  const docRef = getSessionDocRef(sessionId);
  const snap = await getDoc(docRef);

  if (!snap.exists()) {
    await setDoc(docRef, {
      status: 'lobby',
      activeQ: 0,
      players: {},
      hostId: userId,
    });
  }
}

export function subscribeToGameState(sessionId, callback) {
  const docRef = getSessionDocRef(sessionId);
  return onSnapshot(docRef, (snap) => {
    if (snap.exists()) {
      callback(snap.data());
    }
  });
}

export async function updateGameState(sessionId, updates) {
  const docRef = getSessionDocRef(sessionId);
  await updateDoc(docRef, updates);
}

export async function updatePlayerScore(sessionId, userId, playerName, score) {
  const docRef = getSessionDocRef(sessionId);
  await updateDoc(docRef, {
    [`players.${userId}`]: {
      name: playerName,
      score,
    },
  });
}
