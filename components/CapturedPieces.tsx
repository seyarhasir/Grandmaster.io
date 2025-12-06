/**
 * Captured Pieces component
 * Displays pieces that have been captured during the game
 */

import React, { useMemo } from 'react';
import { PieceType, PieceColor } from '../types';
import { PieceIcon } from './Icons';
import { fenToBoard } from '../utils/chessLogic';

interface CapturedPiecesProps {
  fen: string;
  playerColor: PieceColor;
  className?: string;
}

export const CapturedPieces: React.FC<CapturedPiecesProps> = ({ fen, playerColor, className = '' }) => {
  const { board } = useMemo(() => fenToBoard(fen), [fen]);

  // Count pieces on board
  const piecesOnBoard = useMemo(() => {
    const counts: Record<PieceColor, Record<PieceType, number>> = {
      w: { p: 0, r: 0, n: 0, b: 0, q: 0, k: 0 },
      b: { p: 0, r: 0, n: 0, b: 0, q: 0, k: 0 },
    };

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (piece) {
          counts[piece.color][piece.type]++;
        }
      }
    }

    return counts;
  }, [board]);

  // Calculate captured pieces (starting count - current count)
  const startingCounts: Record<PieceType, number> = {
    p: 8,
    r: 2,
    n: 2,
    b: 2,
    q: 1,
    k: 1,
  };

  const capturedPieces: PieceType[] = [];
  const opponentColor: PieceColor = playerColor === 'w' ? 'b' : 'w';

  // Calculate captured pieces: pieces of opponentColor that are missing from the board
  // (i.e., pieces that playerColor has captured)
  Object.entries(startingCounts).forEach(([type, startCount]) => {
    const currentCount = piecesOnBoard[opponentColor][type as PieceType];
    const captured = Math.max(0, startCount - currentCount);
    for (let i = 0; i < captured; i++) {
      capturedPieces.push(type as PieceType);
    }
  });

  if (capturedPieces.length === 0) {
    return (
      <div className={`bg-slate-950/80 border-2 border-slate-800 p-4 rounded-xl ${className}`}>
        <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-2">Captured</p>
        <p className="text-slate-600 text-sm">No pieces captured</p>
      </div>
    );
  }

  // Group by piece type
  const grouped = capturedPieces.reduce((acc, piece) => {
    acc[piece] = (acc[piece] || 0) + 1;
    return acc;
  }, {} as Record<PieceType, number>);

  return (
    <div className={`bg-slate-950/80 border-2 border-slate-800 p-4 rounded-xl ${className}`}>
      <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-3">Captured</p>
      <div className="flex flex-wrap gap-2 items-center">
        {Object.entries(grouped).map(([type, count]) => (
          <div key={type} className="flex items-center gap-1">
            {Array.from({ length: count }).map((_, i) => (
              <div key={i} className="w-6 h-6 md:w-7 md:h-7 opacity-60">
                <PieceIcon type={type as PieceType} color={opponentColor} className="w-full h-full" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

