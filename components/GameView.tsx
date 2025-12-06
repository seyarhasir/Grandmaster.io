import React, { useMemo, memo, useState } from 'react';
import { FirestoreGame, Move, PieceColor, User } from '../types';
import Board from './Board';
import { Menu, User as UserIcon, Flag, RotateCcw, Handshake, MoreVertical } from 'lucide-react';
import { MoveHistory } from './MoveHistory';
import { CapturedPieces } from './CapturedPieces';
import { VictoryModal } from './VictoryModal';
import { toast } from 'sonner';

interface GameViewProps {
    user: User;
    activeGame: FirestoreGame;
    onExitGame: () => void;
    onMove: (move: Move, notation: string) => void;
    onResign?: () => void;
    onDrawOffer?: () => void;
    onRematch?: () => void;
    userProfile: { username: string } | null;
}

const PlayerCard = ({ 
    name, 
    isTurn, 
    alignRight = false,
    displayName,
    isLocal,
    myColor,
    opponentId
}: { 
    name: string;
    isTurn: boolean;
    alignRight?: boolean;
    displayName: string | null;
    isLocal: boolean;
    myColor: PieceColor;
    opponentId: string | null;
}) => (
    <div className={`flex items-center gap-4 ${alignRight ? 'flex-row-reverse text-right' : ''} transition-all ${isTurn ? 'opacity-100 scale-105' : 'opacity-70'}`}>
        <div className={`w-14 h-14 md:w-16 md:h-16 rounded-xl flex items-center justify-center shadow-xl border-2 transition-all
            ${isTurn ? 'border-emerald-500 bg-slate-800 ring-2 ring-emerald-500/30' : 'border-slate-700 bg-slate-900'}
        `}>
            <UserIcon className={`w-7 h-7 md:w-8 md:h-8 ${isTurn ? 'text-emerald-400' : 'text-slate-500'}`} />
        </div>
        <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                {name === 'You' ? (isLocal ? (myColor === 'w' ? 'White' : 'Black') : 'You') : (isLocal ? (myColor === 'w' ? 'Black' : 'White') : 'Opponent')}
            </p>
            <p className="font-bold text-white text-base md:text-lg mb-1">
               {name === 'You' ? (displayName || 'Player') : (displayName || (opponentId && opponentId !== 'Local Friend' ? `Player ${opponentId.substring(0, 6)}...` : opponentId || 'Waiting...'))}
            </p>
            {isTurn && <p className="text-xs text-emerald-400 font-mono animate-pulse font-semibold">Thinking...</p>}
        </div>
    </div>
);

const GameViewComponent: React.FC<GameViewProps> = ({
    user,
    activeGame,
    onExitGame,
    onMove,
    onResign,
    onDrawOffer,
    onRematch,
    userProfile,
}) => {
    const isLocal = activeGame.id?.startsWith('local_');
    const myColor: PieceColor = (user.uid === activeGame.playerWhiteId || isLocal) ? 'w' : 'b';
    // For local games (pass & play), user can make moves for both sides
    // For online games, only allow moves when it's your turn
    const isMyTurn = isLocal 
        ? (activeGame.status === 'IN_PROGRESS')
        : (activeGame.status === 'IN_PROGRESS' && activeGame.turn === myColor);
        
    const opponentId = isLocal 
        ? 'Local Friend' 
        : (myColor === 'w' ? activeGame.playerBlackId : activeGame.playerWhiteId);
    
    const opponentName = isLocal 
        ? 'Local Friend'
        : (myColor === 'w' ? activeGame.playerBlackName : activeGame.playerWhiteName) || 
          (opponentId ? `Player ${opponentId.substring(0, 6)}...` : 'Waiting...');
    
    const myDisplayName = userProfile?.username || user.displayName || 'Player';

    // Board orientation state
    const [boardOrientation, setBoardOrientation] = useState<PieceColor>(myColor);

    // Move history
    const moveHistory = useMemo(() => {
        return activeGame.moveHistory || [];
    }, [activeGame.moveHistory]);

    const handleResign = () => {
        if (window.confirm('Are you sure you want to resign?')) {
            if (onResign) {
                onResign();
                toast.error('You have resigned the game');
            }
        }
    };

    const handleDrawOffer = () => {
        if (onDrawOffer) {
            onDrawOffer();
            toast.info('Draw offer sent');
        } else {
            toast.info('Draw offer functionality coming soon');
        }
    };

    const toggleBoardOrientation = () => {
        setBoardOrientation(boardOrientation === 'w' ? 'b' : 'w');
    };

    // Status derivation
    let statusText = "Game in progress";
    let statusColor = "text-slate-400";
    if (activeGame.status === 'WAITING') {
        statusText = "Waiting for opponent...";
        statusColor = "text-yellow-500";
    } else if (activeGame.status === 'CHECKMATE') {
        const iWon = activeGame.winner === myColor;
        statusText = iWon ? "Victory!" : "Defeat";
        statusColor = iWon ? "text-emerald-500" : "text-red-500";
    } else if (activeGame.status === 'IN_PROGRESS') {
        if (isMyTurn) {
             statusText = "Your Turn";
             statusColor = "text-emerald-400";
        } else {
             statusText = "Opponent's Turn";
        }
    }

    return (
        <div className="min-h-screen bg-[#0f172a] text-slate-100 flex flex-col font-sans overflow-hidden">
            {/* Navbar (Compact) */}
            <header className="h-16 border-b-2 border-slate-800 bg-slate-950/95 backdrop-blur-sm flex items-center justify-between px-6 z-20 shrink-0 shadow-lg">
                <div className="flex items-center gap-3">
                    <button 
                        onClick={onExitGame} 
                        aria-label="Exit game and return to lobby"
                        className="text-slate-400 hover:text-white transition-colors flex items-center gap-2 text-sm font-semibold hover:bg-slate-800 px-3 py-1.5 rounded-lg"
                    >
                         <Menu className="w-5 h-5" />
                         <span className="hidden sm:inline">Menu</span>
                    </button>
                </div>
                <div className={`font-bold text-base md:text-xl ${statusColor} flex items-center gap-2`}>
                    <div className={`w-2.5 h-2.5 rounded-full ${activeGame.status === 'IN_PROGRESS' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-600'}`} />
                    {statusText}
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={toggleBoardOrientation}
                        aria-label="Flip board"
                        className="text-slate-400 hover:text-white transition-colors p-2 hover:bg-slate-800 rounded-lg"
                        title="Flip board"
                    >
                        <RotateCcw className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-2 text-xs font-mono text-slate-400 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
                        <div className={`w-2 h-2 rounded-full ${activeGame.status === 'IN_PROGRESS' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-600'}`} />
                        {isLocal ? 'LOCAL' : 'LIVE'}
                    </div>
                </div>
            </header>

            {/* Game Content - Vertical Stack for Mobile, Row for Desktop */}
            <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
                
                {/* Desktop Sidebar (Left) */}
                <aside className="hidden md:flex w-80 bg-slate-900/95 backdrop-blur-sm border-r-2 border-slate-800 flex-col p-6 gap-6 z-10 shadow-xl overflow-y-auto">
                    {/* Opponent Section */}
                    <div className="space-y-4">
                        <PlayerCard 
                            name="Opponent" 
                            isTurn={activeGame.turn !== myColor && activeGame.status === 'IN_PROGRESS'}
                            displayName={opponentName}
                            isLocal={isLocal}
                            myColor={myColor}
                            opponentId={opponentId}
                        />
                        <CapturedPieces 
                            fen={activeGame.fen} 
                            playerColor={myColor === 'w' ? 'b' : 'w'}
                            className="mt-2"
                        />
                    </div>

                    <div className="h-px bg-slate-700 w-full" />

                    {/* Your Section */}
                    <div className="space-y-4">
                        <PlayerCard 
                            name="You" 
                            isTurn={activeGame.turn === myColor && activeGame.status === 'IN_PROGRESS'}
                            displayName={myDisplayName}
                            isLocal={isLocal}
                            myColor={myColor}
                            opponentId={opponentId}
                        />
                        <CapturedPieces 
                            fen={activeGame.fen} 
                            playerColor={myColor}
                            className="mt-2"
                        />
                    </div>
                    
                    {/* Last Move */}
                    {activeGame.lastMove && (
                         <div className="bg-slate-950/80 border-2 border-slate-800 p-4 rounded-xl">
                             <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider font-semibold">Last Move</p>
                             <p className="font-mono text-xl font-bold text-blue-400">{activeGame.lastMove}</p>
                         </div>
                    )}
                    
                    {/* Move History */}
                    <MoveHistory moves={moveHistory} className="flex-1" />
                    
                    {/* Game Controls */}
                    {activeGame.status === 'IN_PROGRESS' && (
                        <div className="space-y-2 pt-4 border-t border-slate-800">
                            {!isLocal && (
                                <>
                                    <button
                                        onClick={handleDrawOffer}
                                        aria-label="Offer draw"
                                        className="w-full py-2.5 bg-slate-800/50 hover:bg-slate-800 text-slate-300 border border-slate-700 rounded-lg font-medium transition-all flex items-center justify-center gap-2 text-sm"
                                    >
                                        <Handshake className="w-4 h-4" />
                                        Offer Draw
                                    </button>
                                    <button
                                        onClick={handleResign}
                                        aria-label="Resign from the game"
                                        className="w-full py-2.5 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/50 rounded-lg font-medium transition-all flex items-center justify-center gap-2 text-sm"
                                    >
                                        <Flag className="w-4 h-4" />
                                        Resign
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </aside>

                {/* Main Board Area */}
                <div className="flex-1 bg-slate-950 relative flex flex-col items-center justify-center p-4 md:p-8 min-h-0">
                    {/* Mobile Opponent Info */}
                    <div className="md:hidden w-full max-w-[min(90vw,600px)] flex justify-between items-center mb-4 px-2">
                        <PlayerCard 
                             name="Opponent" 
                             isTurn={activeGame.turn !== myColor && activeGame.status === 'IN_PROGRESS'}
                             displayName={opponentName}
                             isLocal={isLocal}
                             myColor={myColor}
                             opponentId={opponentId}
                        />
                        <CapturedPieces 
                            fen={activeGame.fen} 
                            playerColor={myColor === 'w' ? 'b' : 'w'}
                            className="max-w-[120px]"
                        />
                    </div>

                    {/* THE BOARD */}
                    <div className="z-10 w-full flex justify-center flex-shrink-0">
                        <Board 
                            fen={activeGame.fen} 
                            playerColor={boardOrientation}
                            isMyTurn={isMyTurn} 
                            onMove={onMove}
                            lastMove={activeGame.lastMove}
                            isLocal={isLocal}
                        />
                    </div>

                    {/* Mobile Self Info & Controls */}
                    <div className="md:hidden w-full max-w-[min(90vw,600px)] space-y-3 mt-4 px-2">
                        <div className="flex justify-between items-center">
                            <PlayerCard 
                                name="You" 
                                isTurn={activeGame.turn === myColor && activeGame.status === 'IN_PROGRESS'}
                                displayName={myDisplayName}
                                isLocal={isLocal}
                                myColor={myColor}
                                opponentId={opponentId}
                            />
                            <CapturedPieces 
                                fen={activeGame.fen} 
                                playerColor={myColor}
                                className="max-w-[120px]"
                            />
                        </div>
                        {activeGame.lastMove && (
                             <div className="text-center bg-slate-900/50 p-3 rounded-lg">
                                 <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Last Move</p>
                                 <p className="font-mono text-base font-bold text-blue-400">{activeGame.lastMove}</p>
                             </div>
                        )}
                        {activeGame.status === 'IN_PROGRESS' && !isLocal && (
                            <div className="flex gap-2">
                                <button
                                    onClick={handleDrawOffer}
                                    className="flex-1 py-2 bg-slate-800/50 hover:bg-slate-800 text-slate-300 border border-slate-700 rounded-lg font-medium transition-all flex items-center justify-center gap-2 text-sm"
                                >
                                    <Handshake className="w-4 h-4" />
                                    Draw
                                </button>
                                <button
                                    onClick={handleResign}
                                    className="flex-1 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/50 rounded-lg font-medium transition-all flex items-center justify-center gap-2 text-sm"
                                >
                                    <Flag className="w-4 h-4" />
                                    Resign
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Victory Modal - Only show when game is actually over */}
            {(activeGame.status === 'CHECKMATE' || activeGame.status === 'STALEMATE' || activeGame.status === 'DRAW') && (
                <VictoryModal
                    status={activeGame.status}
                    winner={activeGame.winner}
                    myColor={myColor}
                    onRematch={onRematch || (() => {
                        // Default rematch: start a new local game
                        if (activeGame.id?.startsWith('local_')) {
                            window.location.reload();
                        }
                    })}
                    onBackToHome={onExitGame}
                />
            )}
        </div>
    );
};

export const GameView = memo(GameViewComponent);
