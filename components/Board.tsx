import React, { useState, useEffect, useMemo, memo } from 'react';
import { Board as BoardType, Position, Move, PieceType, PieceColor } from '../types';
import { PieceIcon } from './Icons';
import { getLegalMoves, toAlgebraic, fenToBoard, isInCheck } from '../utils/chessLogic';
import { moveToAlgebraic } from '../utils/moveNotation';

interface BoardProps {
    fen: string;
    playerColor: PieceColor;
    isMyTurn: boolean;
    onMove: (move: Move, notation: string) => void;
    lastMove: string | null;
    isLocal?: boolean; // Whether this is a local/pass & play game
}

const Board: React.FC<BoardProps> = ({ fen, playerColor, isMyTurn, onMove, lastMove, isLocal = false }) => {
    const { board, turn } = useMemo(() => fenToBoard(fen), [fen]);
    const [selectedPos, setSelectedPos] = useState<Position | null>(null);
    const [legalMoves, setLegalMoves] = useState<Move[]>([]);
    const [promotionMove, setPromotionMove] = useState<Move | null>(null);

    const allLegalMoves = useMemo(() => getLegalMoves(fen), [fen]);
    
    // Check if current player is in check
    const inCheck = useMemo(() => {
        return isInCheck(board, turn);
    }, [board, turn]);
    
    // Find king position for check indicator
    const kingPosition = useMemo(() => {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = board[r][c];
                if (piece && piece.color === turn && piece.type === 'k') {
                    return { row: r, col: c };
                }
            }
        }
        return null;
    }, [board, turn]);

    useEffect(() => {
        setSelectedPos(null);
        setLegalMoves([]);
    }, [fen]);

    const handleSquareClick = (row: number, col: number) => {
        if (!isMyTurn) return;

        const clickedPiece = board[row][col];
        // For local games (pass & play), allow moves for the current turn's color
        // For online games, only allow moves for the player's assigned color
        const isMyPiece = clickedPiece?.color === (isLocal ? turn : playerColor);

        if (isMyPiece) {
            setSelectedPos({ row, col });
            const moves = allLegalMoves.filter(m => m.from.row === row && m.from.col === col);
            setLegalMoves(moves);
            return;
        }

        if (selectedPos) {
            const move = legalMoves.find(m => m.to.row === row && m.to.col === col);
            if (move) {
                if (move.promotion) {
                    setPromotionMove({ ...move, promotion: undefined }); 
                } else {
                    const isCapture = board[row][col] !== null;
                    const notation = moveToAlgebraic(move, fen, isCapture);
                    onMove(move, notation);
                    setSelectedPos(null);
                    setLegalMoves([]);
                }
            } else {
                setSelectedPos(null);
                setLegalMoves([]);
            }
        }
    };

    const handlePromotionSelect = (type: PieceType) => {
        if (promotionMove) {
            const finalMove = allLegalMoves.find(m => 
                m.from.row === promotionMove.from.row && 
                m.to.row === promotionMove.to.row && 
                m.promotion === type
            );
            if (finalMove) {
                // Check if this is a capture (there's a piece at the destination)
                const isCapture = board[finalMove.to.row][finalMove.to.col] !== null;
                const notation = moveToAlgebraic(finalMove, fen, isCapture);
                onMove(finalMove, notation);
            }
            setPromotionMove(null);
            setSelectedPos(null);
            setLegalMoves([]);
        }
    };

    const getSquareColor = (r: number, c: number) => {
        const isLight = (r + c) % 2 === 0;
        // Professional chess board colors - warmer and more distinct
        return isLight ? 'bg-[#f0d9b5]' : 'bg-[#b58863]'; // Classic chess.com style
    };

    const lastMoveHighlight = useMemo(() => {
        if (!lastMove) return [];
        const matches = lastMove.match(/([a-h][1-8])/g);
        return matches && matches.length >= 2 ? matches : [];
    }, [lastMove]);

    const isLastMoveSquare = (r: number, c: number) => {
        const alg = toAlgebraic({ row: r, col: c });
        return lastMoveHighlight.includes(alg);
    };

    const displayRows = playerColor === 'w' ? [0,1,2,3,4,5,6,7] : [7,6,5,4,3,2,1,0];
    const displayCols = playerColor === 'w' ? [0,1,2,3,4,5,6,7] : [7,6,5,4,3,2,1,0];
    const files = playerColor === 'w' ? ['a','b','c','d','e','f','g','h'] : ['h','g','f','e','d','c','b','a'];
    const ranks = playerColor === 'w' ? ['8','7','6','5','4','3','2','1'] : ['1','2','3','4','5','6','7','8'];

    return (
        <div className="relative aspect-square mx-auto select-none rounded-2xl shadow-2xl border-4 border-slate-800 bg-slate-900 w-[min(92vw,65vh)] md:w-[min(600px,85vh)] overflow-hidden">
            <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
                {displayRows.map((row, rIdx) => (
                    displayCols.map((col, cIdx) => {
                        const piece = board[row][col];
                        const isSelected = selectedPos?.row === row && selectedPos?.col === col;
                        const targetMove = legalMoves.find(m => m.to.row === row && m.to.col === col);
                        const isLast = isLastMoveSquare(row, col);
                        const isCheckSquare = inCheck && kingPosition && kingPosition.row === row && kingPosition.col === col && piece?.type === 'k' && piece?.color === turn;

                        const isCapture = targetMove && piece; // Is it a capture move?

                        return (
                            <div
                                key={`${row}-${col}`}
                                onClick={() => handleSquareClick(row, col)}
                                role="button"
                                aria-label={`Chess square ${toAlgebraic({ row, col })}${piece ? ` with ${piece.color === 'w' ? 'white' : 'black'} ${piece.type}` : ''}`}
                                tabIndex={isMyTurn ? 0 : -1}
                                className={`relative w-full h-full flex items-center justify-center 
                                    ${getSquareColor(row, col)}
                                    ${isSelected ? 'bg-yellow-400 bg-opacity-70' : ''}
                                    ${isLast && !isSelected ? 'bg-yellow-300 bg-opacity-40' : ''}
                                    ${isCheckSquare ? 'bg-red-500 bg-opacity-60 ring-4 ring-red-400 ring-opacity-50' : ''}
                                    cursor-pointer transition-colors duration-150
                                `}
                            >
                                {/* Rank & File Labels (Only on edges) */}
                                {cIdx === 0 && (
                                    <span className={`absolute top-1 left-1 text-[9px] sm:text-[11px] md:text-xs font-bold leading-none pointer-events-none
                                        ${getSquareColor(row, col).includes('f0d9b5') ? 'text-[#b58863]' : 'text-[#f0d9b5]'}
                                    `}>
                                        {ranks[rIdx]}
                                    </span>
                                )}
                                {rIdx === 7 && (
                                    <span className={`absolute bottom-1 right-1 text-[9px] sm:text-[11px] md:text-xs font-bold leading-none pointer-events-none
                                        ${getSquareColor(row, col).includes('f0d9b5') ? 'text-[#b58863]' : 'text-[#f0d9b5]'}
                                    `}>
                                        {files[cIdx]}
                                    </span>
                                )}

                                {/* Legal Move Indicators */}
                                {targetMove && (
                                    <div className={`absolute z-10 pointer-events-none rounded-full
                                        ${isCapture 
                                            ? 'w-full h-full border-[5px] md:border-[7px] border-yellow-500/50 ring-2 ring-yellow-400/30' // Ring for capture
                                            : 'w-1/3 h-1/3 bg-yellow-400/40 ring-2 ring-yellow-300/30' // Dot for quiet move
                                        }
                                    `} />
                                )}

                                {piece && (
                                    <div className={`w-full h-full p-[2%] transition-transform duration-150 ${isSelected ? 'scale-105' : ''}`}>
                                        <PieceIcon type={piece.type} color={piece.color} className="w-full h-full drop-shadow-md" />
                                    </div>
                                )}
                            </div>
                        );
                    })
                ))}
            </div>

            {/* Promotion Modal */}
            {promotionMove && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md rounded-2xl">
                    <div className="bg-slate-900 border-2 border-slate-700 p-4 rounded-2xl shadow-2xl flex gap-3">
                        {(['q', 'r', 'b', 'n'] as PieceType[]).map(type => (
                            <button
                                key={type}
                                onClick={() => handlePromotionSelect(type)}
                                aria-label={`Promote to ${type === 'q' ? 'queen' : type === 'r' ? 'rook' : type === 'b' ? 'bishop' : 'knight'}`}
                                className="w-14 h-14 md:w-18 md:h-18 hover:bg-slate-800 rounded-xl flex items-center justify-center transition-all border-2 border-transparent hover:border-blue-500 hover:scale-110"
                            >
                                <PieceIcon type={type} color={playerColor} className="w-full h-full" />
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default memo(Board);