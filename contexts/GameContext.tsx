/**
 * Game context for global game state management
 */

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { FirestoreGame } from '../types';

interface GameContextType {
  activeGameId: string | null;
  setActiveGameId: (id: string | null) => void;
  activeGame: FirestoreGame | null;
  setActiveGame: (game: FirestoreGame | null) => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [activeGame, setActiveGame] = useState<FirestoreGame | null>(null);

  return (
    <GameContext.Provider
      value={{
        activeGameId,
        setActiveGameId,
        activeGame,
        setActiveGame,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGameContext = (): GameContextType => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGameContext must be used within GameProvider');
  }
  return context;
};

