import { useEffect, useState } from 'react';
import {
  subscribeToGameState,
  updatePlayerScore,
} from '../services/firestoreService';

export function useGameState(sessionId, user, playerName, role) {
  const [gameState, setGameState] = useState(null);

  // Subscribe to game state
  useEffect(() => {
    if (!user) return;
    return subscribeToGameState(sessionId, setGameState);
  }, [user, sessionId]);

  // Sync player score
  useEffect(() => {
    if (!user || !playerName || role !== 'player') return;
    updatePlayerScore(sessionId, user.uid, playerName, 0);
  }, [user, playerName, role, sessionId]);

  return gameState;
}
