/**
 * Game service
 * Handles game operations in Firestore
 */

import { collection, doc, addDoc, updateDoc, onSnapshot, query, where, getDocs } from 'firebase/firestore';
import { initializeFirebase } from './firebase-init';
import { isFirebaseConfigured } from '../utils/env';
import { validateUserId, validateGameId, validateMove, validateMoveNotation, validateFenWithLength } from '../utils/validation';
import { INITIAL_FEN, getGameStatus, updateFen, fenToBoard } from '../utils/chessLogic';
import { logger } from '../utils/logger';
import { FirestoreGame, Move } from '../types';
import { getUsername } from './profiles';

export type Unsubscribe = () => void;

/**
 * Creates a new game in Firestore
 */
export const createGame = async (userId: string, isOffline: boolean = false): Promise<string> => {
  // Validate user ID
  const userIdValidation = validateUserId(userId);
  if (!userIdValidation.valid) {
    throw new Error(userIdValidation.error || 'Invalid user ID');
  }

  if (isOffline) {
    throw new Error('Cannot create multiplayer game in offline mode.');
  }

  if (!isFirebaseConfigured()) {
    throw new Error('Firebase backend is not configured. Please set VITE_FIREBASE_* environment variables in .env file.');
  }

  try {
    const { db: firestore } = initializeFirebase();
    if (!firestore) {
      throw new Error('Firestore not initialized');
    }

    // Get username for the game
    const username = await getUsername(userId);

    const gameData: Omit<FirestoreGame, 'id'> = {
      fen: INITIAL_FEN,
      turn: 'w',
      playerWhiteId: userId,
      playerWhiteName: username,
      playerBlackId: null,
      playerBlackName: null,
      status: 'WAITING',
      lastMove: null,
      winner: null,
      createdAt: Date.now(),
    };

    const docRef = await addDoc(collection(firestore, 'games'), gameData);
    return docRef.id;
  } catch (error) {
    logger.error('Error creating game', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to create game');
  }
};

/**
 * Joins an existing game in Firestore
 */
export const joinGame = async (gameId: string, userId: string, isOffline: boolean = false): Promise<void> => {
  // Validate inputs
  const gameIdValidation = validateGameId(gameId);
  if (!gameIdValidation.valid) {
    throw new Error(gameIdValidation.error || 'Invalid game ID');
  }

  const userIdValidation = validateUserId(userId);
  if (!userIdValidation.valid) {
    throw new Error(userIdValidation.error || 'Invalid user ID');
  }

  if (isOffline) throw new Error('Cannot join game in offline mode.');

  if (!isFirebaseConfigured()) {
    throw new Error('Firebase backend is not configured. Please set VITE_FIREBASE_* environment variables in .env file.');
  }

  try {
    const { db: firestore } = initializeFirebase();
    if (!firestore) {
      throw new Error('Firestore not initialized');
    }

    const gameRef = doc(firestore, 'games', gameIdValidation.sanitized || gameId);

    // Get username for the game
    const username = await getUsername(userId);

    // Update game to add black player and change status
    await updateDoc(gameRef, {
      playerBlackId: userId,
      playerBlackName: username,
      status: 'IN_PROGRESS',
    });
  } catch (error) {
    logger.error('Error joining game', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to join game');
  }
};

/**
 * Makes a move in a game
 */
export const makeMoveInDb = async (gameId: string, currentFen: string, move: Move, moveNotation: string, isOffline: boolean = false): Promise<void> => {
  // Validate inputs
  const gameIdValidation = validateGameId(gameId);
  if (!gameIdValidation.valid) {
    throw new Error(gameIdValidation.error || 'Invalid game ID');
  }

  const fenValidation = validateFenWithLength(currentFen);
  if (!fenValidation.valid) {
    throw new Error(fenValidation.error || 'Invalid FEN');
  }

  const moveValidation = validateMove(move, currentFen);
  if (!moveValidation.valid) {
    throw new Error(moveValidation.error || 'Invalid move');
  }

  const notationValidation = validateMoveNotation(moveNotation);
  if (!notationValidation.valid) {
    throw new Error(notationValidation.error || 'Invalid move notation');
  }

  if (isOffline) {
    // No-op for offline
    return;
  }

  if (!isFirebaseConfigured()) {
    throw new Error('Firebase backend is not configured. Please set VITE_FIREBASE_* environment variables in .env file.');
  }

  try {
    const { db: firestore } = initializeFirebase();
    if (!firestore) {
      throw new Error('Firestore not initialized');
    }

    // Calculate new game state
    const nextFen = updateFen(currentFen, move);
    const { status, winner } = getGameStatus(nextFen);
    const { turn } = fenToBoard(nextFen);

    const gameRef = doc(firestore, 'games', gameIdValidation.sanitized || gameId);

    await updateDoc(gameRef, {
      fen: nextFen,
      turn: turn,
      lastMove: moveNotation,
      status: status,
      winner: winner,
    });
  } catch (error) {
    logger.error('Error making move', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to make move');
  }
};

/**
 * Subscribes to a specific game in Firestore
 */
export const subscribeToGame = (gameId: string, callback: (game: FirestoreGame) => void): Unsubscribe => {
  if (!isFirebaseConfigured()) {
    // Return no-op unsubscribe for offline mode
    return () => {};
  }

  try {
    const { db: firestore } = initializeFirebase();
    if (!firestore) {
      return () => {};
    }

    const gameRef = doc(firestore, 'games', gameId);

    return onSnapshot(gameRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        const game: FirestoreGame = {
          id: snapshot.id,
          fen: data.fen || INITIAL_FEN,
          turn: data.turn || 'w',
          playerWhiteId: data.playerWhiteId || '',
          playerWhiteName: data.playerWhiteName || null,
          playerBlackId: data.playerBlackId || null,
          playerBlackName: data.playerBlackName || null,
          status: data.status || 'WAITING',
          lastMove: data.lastMove || null,
          winner: data.winner || null,
          createdAt: data.createdAt || Date.now(),
        };
        callback(game);
      }
    }, (error) => {
      logger.error('Error subscribing to game', error);
    });
  } catch (error) {
    logger.error('Error setting up game subscription', error);
    return () => {};
  }
};

/**
 * Subscribes to the lobby (all waiting games)
 */
export const subscribeToLobby = (callback: (games: FirestoreGame[]) => void): Unsubscribe => {
  if (!isFirebaseConfigured()) {
    // Return empty list after short delay to simulate async fetch
    setTimeout(() => callback([]), 100);
    return () => {};
  }

  try {
    const { db: firestore } = initializeFirebase();
    if (!firestore) {
      setTimeout(() => callback([]), 100);
      return () => {};
    }

    const gamesRef = collection(firestore, 'games');
    const q = query(gamesRef, where('status', '==', 'WAITING'));

    return onSnapshot(q, (snapshot) => {
      const games: FirestoreGame[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        games.push({
          id: doc.id,
          fen: data.fen || INITIAL_FEN,
          turn: data.turn || 'w',
          playerWhiteId: data.playerWhiteId || '',
          playerWhiteName: data.playerWhiteName || null,
          playerBlackId: data.playerBlackId || null,
          playerBlackName: data.playerBlackName || null,
          status: data.status || 'WAITING',
          lastMove: data.lastMove || null,
          winner: data.winner || null,
          createdAt: data.createdAt || Date.now(),
        });
      });
      callback(games);
    }, (error) => {
      logger.error('Error subscribing to lobby', error);
      callback([]);
    });
  } catch (error) {
    logger.error('Error setting up lobby subscription', error);
    setTimeout(() => callback([]), 100);
    return () => {};
  }
};

