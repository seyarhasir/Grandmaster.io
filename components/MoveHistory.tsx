/**
 * Move History component
 * Displays the list of moves made in the game with proper notation
 */

import React from 'react';
import { History } from 'lucide-react';

interface MoveHistoryProps {
  moves: string[];
  className?: string;
}

export const MoveHistory: React.FC<MoveHistoryProps> = ({ moves, className = '' }) => {
  // Group moves into pairs (white, black) for proper display
  const groupedMoves = React.useMemo(() => {
    const pairs: Array<{ moveNumber: number; white?: string; black?: string }> = [];
    for (let i = 0; i < moves.length; i += 2) {
      const moveNumber = Math.floor(i / 2) + 1;
      pairs.push({
        moveNumber,
        white: moves[i],
        black: moves[i + 1],
      });
    }
    return pairs;
  }, [moves]);

  if (moves.length === 0) {
    return (
      <div className={`bg-slate-950/80 border-2 border-slate-800 p-4 rounded-xl ${className}`}>
        <div className="flex items-center gap-2 mb-3">
          <History className="w-4 h-4 text-slate-400" />
          <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Move History</p>
        </div>
        <p className="text-slate-500 text-sm">No moves yet</p>
      </div>
    );
  }

  return (
    <div className={`bg-slate-950/80 border-2 border-slate-800 p-4 rounded-xl ${className}`}>
      <div className="flex items-center gap-2 mb-3">
        <History className="w-4 h-4 text-slate-400" />
        <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Move History</p>
      </div>
      <div className="max-h-64 overflow-y-auto space-y-1">
        {groupedMoves.map((pair) => (
          <div
            key={pair.moveNumber}
            className="flex items-center gap-2 text-sm font-mono hover:bg-slate-900/50 p-1.5 rounded"
          >
            <span className="text-slate-500 w-8 font-semibold">{pair.moveNumber}.</span>
            <div className="flex gap-2 flex-1">
              {pair.white && (
                <span className="text-blue-400 flex-1">{pair.white}</span>
              )}
              {pair.black && (
                <span className="text-slate-300 flex-1">{pair.black}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

