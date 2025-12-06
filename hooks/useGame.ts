/**
 * Hook for managing game state
 */

import { useState, useEffect, useCallback } from 'react';
import { subscribeToGame, makeMoveInDb } from '../services/games';
import { FirestoreGame, Move, User } from '../types';
import { validateMove, validateMoveNotation, checkRateLimit } from '../utils/validation';
import { updateFen, getGameStatus, fenToBoard } from '../utils/chessLogic';
import { logger } from '../utils/logger';

interface UseGameReturn {
  activeGame: FirestoreGame | null;
  loading: boolean;
  makeMove: (move: Move, notation: string, currentGame?: FirestoreGame | null) => Promise<FirestoreGame | undefined>;
  setActiveGameId: (gameId: string | null) => void;
  setActiveGame: (game: FirestoreGame | null) => void;
}

export const useGame = (user: User | null, gameId: string | null, externalGame: FirestoreGame | null): UseGameReturn => {
  const [activeGame, setActiveGame] = useState<FirestoreGame | null>(externalGame);
  const [loading, setLoading] = useState(false);

  // Sync external game state (for local games set from parent)
  // Only update if the game actually changed to prevent loops
  useEffect(() => {
    if (!externalGame) {
      // If external game is cleared, clear hook state too
      if (activeGame) {
        setActiveGame(null);
      }
      return;
    }
    
    const isLocalGame = externalGame.id?.startsWith('local_');
    
    // For local games, sync from external (context) to hook
    // For online games, hook manages its own state from subscriptions
    if (isLocalGame) {
      // Only update if game actually changed (deep comparison)
      const gameChanged = 
        !activeGame ||
        externalGame.id !== activeGame.id ||
        externalGame.fen !== activeGame.fen ||
        externalGame.status !== activeGame.status ||
        externalGame.turn !== activeGame.turn ||
        externalGame.lastMove !== activeGame.lastMove;
      
      if (gameChanged) {
        setActiveGame(externalGame);
      }
    }
    // For online games, don't sync from external - let subscription handle it
  }, [externalGame]);

  // Subscribe to game updates for online games
  useEffect(() => {
    if (!user || !gameId) {
      setActiveGame(null);
      return;
    }

    if (gameId.startsWith('local_')) {
      // Local games are managed externally, don't subscribe
      return;
    }

    const unsubscribe = subscribeToGame(gameId, (game) => {
      setActiveGame(game);
    });

    return () => unsubscribe();
  }, [gameId, user]);

  const makeMove = useCallback(async (move: Move, notation: string, currentGame?: FirestoreGame | null) => {
    // Use provided game or fall back to hook's state
    const gameToUse = currentGame || activeGame;
    if (!gameToUse || !user) return;

    // Rate limiting (client-side, will be moved to server later)
    const rateLimitCheck = checkRateLimit(user.uid);
    if (!rateLimitCheck.allowed) {
      throw new Error(rateLimitCheck.error || 'Too many moves. Please wait.');
    }

    // Validate move notation
    const notationValidation = validateMoveNotation(notation);
    if (!notationValidation.valid) {
      throw new Error(notationValidation.error || 'Invalid move notation');
    }

    // Validate move
    const moveValidation = validateMove(move, gameToUse.fen);
    if (!moveValidation.valid) {
      throw new Error(moveValidation.error || 'Invalid move');
    }

    try {
      const nextFen = updateFen(gameToUse.fen, move);
      const { status, winner } = getGameStatus(nextFen);
      const { turn } = fenToBoard(nextFen);

      // Update move history
      const updatedHistory = [...(gameToUse.moveHistory || []), notation];

      const updatedGame: FirestoreGame = {
        ...gameToUse,
        fen: nextFen,
        turn: turn,
        lastMove: notation,
        moveHistory: updatedHistory,
        status: status === 'IN_PROGRESS' ? 'IN_PROGRESS' : status,
        winner: winner,
      };

      setActiveGame(updatedGame);

      // For online games, update in database
      if (!user.isOffline && !gameToUse.id?.startsWith('local_')) {
        await makeMoveInDb(gameToUse.id!, gameToUse.fen, move, notation, user.isOffline);
      }
      
      return updatedGame;
    } catch (error) {
      logger.error('Error making move', error);
      throw error;
    }
  }, [activeGame, user]);

  return {
    activeGame,
    loading,
    makeMove,
    setActiveGameId: () => {}, // Managed by parent context
    setActiveGame,
  };
};

