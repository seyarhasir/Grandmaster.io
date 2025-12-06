import React, { useEffect, useState } from 'react';
import { authenticateUser, User } from './services/auth';
import { getUserProfile } from './services/profiles';
import { createGame, joinGame } from './services/games';
import { FirestoreGame, Move } from './types';
import { INITIAL_FEN, updateFen, getGameStatus, fenToBoard } from './utils/chessLogic';
import { validateGameId } from './utils/validation';
import { getSafeErrorMessage, logError } from './utils/errorHandler';
import { LobbyView } from './components/LobbyView';
import { GameView } from './components/GameView';
import { UsernameModal } from './components/UsernameModal';
import { Loader2 } from 'lucide-react';
import { useLobby } from './hooks/useLobby';
import { useGame } from './hooks/useGame';
import { GameProvider, useGameContext } from './contexts/GameContext';
import { logger } from './utils/logger';
import { validateEnv } from './utils/env';
import { toast } from 'sonner';

// Validate environment on module load
validateEnv();

const AppContent: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'LOBBY' | 'GAME'>('LOBBY');
  const [showUsernameModal, setShowUsernameModal] = useState(false);
  const [userProfile, setUserProfile] = useState<{ username: string } | null>(null);

  const { activeGameId, setActiveGameId, activeGame, setActiveGame } = useGameContext();
  const lobby = useLobby(user, view === 'LOBBY' && !loading);
  const game = useGame(user, activeGameId, activeGame);

  // Auth & Init
  useEffect(() => {
    const init = async () => {
      try {
        const u = await authenticateUser();
        setUser(u);

        if (u && !u.isOffline) {
          // Check if user has a profile/username
          try {
            const profile = await getUserProfile(u.uid);
            if (profile?.username) {
              setUserProfile({ username: profile.username });
            } else {
              // Show username modal if no username set
              setShowUsernameModal(true);
            }
          } catch (error) {
            logger.error('Error loading user profile', error);
            setShowUsernameModal(true);
          }
        }
      } catch (error) {
        logger.error('Error during initialization', error);
        toast.error('Failed to initialize app. Please refresh the page.');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  // Sync game state from hook to context (only for online games)
  // For local games, context is the source of truth
  useEffect(() => {
    const isLocalGame = activeGame?.id?.startsWith('local_');
    
    // Only sync from hook to context for online games
    // For local games, we manage state in context directly
    if (!isLocalGame && game.activeGame) {
      // Deep comparison to prevent unnecessary updates and loops
      const gameChanged = 
        !activeGame ||
        game.activeGame.id !== activeGame.id ||
        game.activeGame.fen !== activeGame.fen ||
        game.activeGame.status !== activeGame.status ||
        game.activeGame.turn !== activeGame.turn ||
        game.activeGame.lastMove !== activeGame.lastMove;
      
      if (gameChanged) {
        setActiveGame(game.activeGame);
      }
    }
  }, [game.activeGame]);

  const handleCreateGame = async () => {
    if (!user) return;

    if (user.isOffline) {
      startLocalGame();
      return;
    }

    setLoading(true);
    try {
      const id = await lobby.createGame();
      if (id) {
        setActiveGameId(id);
        setView('GAME');
      } else {
        toast.error('Failed to create game');
        startLocalGame();
      }
    } catch (e) {
      logError(e, 'createGame');
      toast.error('Failed to create game. Starting local game instead.');
      startLocalGame();
    }
    setLoading(false);
  };

  const handleQuickJoin = async () => {
    if (!user || user.isOffline) return;

    try {
      const id = await lobby.quickJoin();
      if (id) {
        setActiveGameId(id);
        setView('GAME');
      }
    } catch (e) {
      logError(e, 'quickJoin');
      toast.error('Failed to join game. Please try again.');
    }
  };

  const startLocalGame = () => {
    const localGame: FirestoreGame = {
      id: `local_${Date.now()}`,
      fen: INITIAL_FEN,
      turn: 'w',
      playerWhiteId: user?.uid || 'local_white',
      playerBlackId: 'local_black',
      status: 'IN_PROGRESS',
      lastMove: null,
      moveHistory: [],
      winner: null,
      createdAt: Date.now(),
    };
    setActiveGameId(localGame.id!);
    setActiveGame(localGame);
    setView('GAME');
  };

  const handleRematch = () => {
    // Get the current game ID before clearing state
    const currentGameId = activeGame?.id;
    const isLocal = currentGameId?.startsWith('local_');
    
    // Clear the current game state first to prevent modal from showing
    setActiveGame(null);
    setActiveGameId(null);
    
    // Small delay to ensure state is cleared before creating new game
    setTimeout(() => {
      if (isLocal) {
        // For local games, just start a new local game
        startLocalGame();
      } else if (user && !user.isOffline) {
        // For online games, create a new game
        handleCreateGame();
      } else {
        // Fallback: start local game
        startLocalGame();
      }
    }, 50);
  };

  const handleJoinGame = async (gameId: string) => {
    if (!user || user.isOffline) return;

    // Validate game ID
    const gameIdValidation = validateGameId(gameId);
    if (!gameIdValidation.valid) {
      toast.error(gameIdValidation.error || 'Invalid game ID');
      return;
    }

    setLoading(true);
    try {
      await lobby.joinGameById(gameIdValidation.sanitized || gameId);
      setActiveGameId(gameIdValidation.sanitized || gameId);
      setView('GAME');
    } catch (e) {
      logError(e, 'joinGame');
      const errorMessage = getSafeErrorMessage(e, 'Could not join game. Please try again.');
      toast.error(errorMessage);
    }
    setLoading(false);
  };

  const handleExitGame = () => {
    setActiveGameId(null);
    setActiveGame(null);
    setView('LOBBY');
  };

  const handleMove = async (move: Move, notation: string) => {
    if (!activeGame || !user) return;

    try {
      // Pass the current game from context to ensure we use the latest state
      const updatedGame = await game.makeMove(move, notation, activeGame);
      
      // Immediately update context with the returned game
      if (updatedGame) {
        setActiveGame(updatedGame);
      } else if (game.activeGame) {
        // Fallback to hook's state if no return value
        setActiveGame(game.activeGame);
      }
    } catch (error) {
      logError(error, 'handleMove');
      const errorMessage = getSafeErrorMessage(error, 'An error occurred making the move');
      toast.error(errorMessage);
    }
  };

  const handleResign = async () => {
    if (!activeGame || !user || activeGame.id?.startsWith('local_')) return;
    
    try {
      // Update game status to show resignation
      const winner = activeGame.turn === 'w' ? 'b' : 'w';
      setActiveGame({
        ...activeGame,
        status: 'CHECKMATE',
        winner: winner,
      });
      // TODO: Update in Firestore when server-side resign is implemented
    } catch (error) {
      logError(error, 'handleResign');
      toast.error('Failed to resign. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        <p>Authentication Error.</p>
      </div>
    );
  }

  // --- LOBBY VIEW ---
  if (view === 'LOBBY') {
    return (
      <>
        <LobbyView
          user={user}
          lobbyGames={lobby.lobbyGames}
          onCreateGame={handleCreateGame}
          onQuickJoin={handleQuickJoin}
          onStartLocal={startLocalGame}
          onJoinGame={handleJoinGame}
          userProfile={userProfile}
          onEditProfile={() => setShowUsernameModal(true)}
        />
        {showUsernameModal && user && (
          <UsernameModal
            userId={user.uid}
            onClose={() => setShowUsernameModal(false)}
            onSave={(username) => {
              setUserProfile({ username });
              setShowUsernameModal(false);
            }}
          />
        )}
      </>
    );
  }

  // --- GAME VIEW ---
  if (!activeGame) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
      </div>
    );
  }

  const handleDrawOffer = async () => {
    // TODO: Implement draw offer functionality
    toast.info('Draw offer functionality coming soon');
  };

  return (
    <GameView
      user={user}
      activeGame={activeGame}
      onExitGame={handleExitGame}
      onMove={handleMove}
      onResign={handleResign}
      onDrawOffer={handleDrawOffer}
      onRematch={handleRematch}
      userProfile={userProfile}
    />
  );
};

const App: React.FC = () => {
  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  );
};

export default App;
