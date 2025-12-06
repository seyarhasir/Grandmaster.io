import React from 'react';
import { Trophy, Home, RotateCw, X } from 'lucide-react';
import { GameStatus, PieceColor } from '../types';

interface VictoryModalProps {
    status: GameStatus;
    winner: PieceColor | 'draw' | null;
    myColor: PieceColor;
    onRematch: () => void;
    onBackToHome: () => void;
    onClose?: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
    status,
    winner,
    myColor,
    onRematch,
    onBackToHome,
    onClose,
}) => {
    const isGameOver = status === 'CHECKMATE' || status === 'STALEMATE' || status === 'DRAW';
    
    // Don't show modal if game is in progress or waiting
    if (!isGameOver || status === 'IN_PROGRESS' || status === 'WAITING') return null;

    const iWon = winner === myColor;
    const isDraw = status === 'STALEMATE' || status === 'DRAW' || winner === 'draw';

    let title = '';
    let message = '';
    let iconColor = '';

    if (isDraw) {
        title = "It's a Draw!";
        message = status === 'STALEMATE' 
            ? 'The game ended in stalemate - no legal moves available.'
            : 'The game ended in a draw.';
        iconColor = 'text-slate-400';
    } else if (iWon) {
        title = 'Victory!';
        message = 'Congratulations! You won the game!';
        iconColor = 'text-emerald-500';
    } else {
        title = 'Defeat';
        message = 'Your opponent won the game. Better luck next time!';
        iconColor = 'text-red-500';
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <div className="bg-slate-900 border-2 border-slate-700 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl relative">
                {onClose && (
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
                        aria-label="Close"
                    >
                        <X className="w-5 h-5" />
                    </button>
                )}

                <div className="text-center mb-6">
                    <div className={`flex justify-center mb-4 ${iconColor}`}>
                        {isDraw ? (
                            <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center border-4 border-slate-600">
                                <Trophy className="w-10 h-10" />
                            </div>
                        ) : (
                            <div className={`w-20 h-20 rounded-full ${iWon ? 'bg-emerald-500/20' : 'bg-red-500/20'} flex items-center justify-center border-4 ${iWon ? 'border-emerald-500' : 'border-red-500'}`}>
                                <Trophy className={`w-10 h-10 ${iconColor}`} />
                            </div>
                        )}
                    </div>
                    
                    <h2 className="text-3xl font-bold text-white mb-2">{title}</h2>
                    <p className="text-slate-400 text-lg">{message}</p>
                </div>

                <div className="space-y-3">
                    <button
                        onClick={onRematch}
                        className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-3 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 group"
                    >
                        <RotateCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
                        Rematch
                    </button>
                    
                    <button
                        onClick={onBackToHome}
                        className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-semibold transition-all flex items-center justify-center gap-3 border border-slate-700 hover:border-slate-600"
                    >
                        <Home className="w-5 h-5" />
                        Back to Home
                    </button>
                </div>
            </div>
        </div>
    );
};

