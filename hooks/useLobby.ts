/**
 * Hook for managing lobby state
 */

import { useState, useEffect } from 'react';
import { subscribeToLobby, createGame, joinGame } from '../services/games';
import { FirestoreGame, User } from '../types';
import { logger } from '../utils/logger';

interface UseLobbyReturn {
  lobbyGames: FirestoreGame[];
  loading: boolean;
  createGame: () => Promise<string | null>;
  quickJoin: () => Promise<string | null>;
  joinGameById: (gameId: string) => Promise<void>;
}

export const useLobby = (user: User | null, isActive: boolean): UseLobbyReturn => {
  const [lobbyGames, setLobbyGames] = useState<FirestoreGame[]>([]);
  const [loading, setLoading] = useState(false);

  // Subscribe to lobby games
  useEffect(() => {
    if (!isActive || !user || user.isOffline) return;

    const unsubscribe = subscribeToLobby((games) => {
      setLobbyGames(games);
    });

    return () => unsubscribe();
  }, [isActive, user]);

  const handleCreateGame = async (): Promise<string | null> => {
    if (!user) return null;

    if (user.isOffline) {
      return null; // Local games handled separately
    }

    setLoading(true);
    try {
      const id = await createGame(user.uid, user.isOffline);
      return id;
    } catch (error) {
      logger.error('Error creating game', error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handleQuickJoin = async (): Promise<string | null> => {
    if (!user || user.isOffline) return null;

    // Find the first available game
    const availableGame = lobbyGames.find(g => g.status === 'WAITING');

    if (availableGame && availableGame.id) {
      try {
        await joinGameById(availableGame.id);
        return availableGame.id;
      } catch (error) {
        logger.error('Error joining game', error);
        return null;
      }
    } else {
      // If no games, create one
      return await handleCreateGame();
    }
  };

  const joinGameById = async (gameId: string): Promise<void> => {
    if (!user || user.isOffline) return;

    setLoading(true);
    try {
      await joinGame(gameId, user.uid, user.isOffline);
    } catch (error) {
      logger.error('Error joining game', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    lobbyGames,
    loading,
    createGame: handleCreateGame,
    quickJoin: handleQuickJoin,
    joinGameById,
  };
};

