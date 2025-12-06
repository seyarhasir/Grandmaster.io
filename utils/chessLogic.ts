import { Board, Piece, PieceColor, PieceType, Position, Move, GameStatus } from '../types';

export const INITIAL_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

// --- Helpers ---

export const getOpponent = (color: PieceColor): PieceColor => (color === 'w' ? 'b' : 'w');

export const isWithinBounds = (r: number, c: number): boolean => r >= 0 && r < 8 && c >= 0 && c < 8;

export const positionEquals = (p1: Position, p2: Position): boolean => p1.row === p2.row && p1.col === p2.col;

// Convert algebraic (e.g., "e4") to coords, and vice versa
export const toAlgebraic = (pos: Position): string => {
  const cols = 'abcdefgh';
  return `${cols[pos.col]}${8 - pos.row}`;
};

// --- FEN Parsing ---

export const validateFen = (fen: string): { valid: boolean; error?: string } => {
  if (!fen || typeof fen !== 'string') {
    return { valid: false, error: 'FEN must be a non-empty string' };
  }

  const parts = fen.split(' ');
  if (parts.length < 4 || parts.length > 6) {
    return { valid: false, error: 'Invalid FEN format: must have 4-6 space-separated parts' };
  }

  const rows = parts[0].split('/');
  if (rows.length !== 8) {
    return { valid: false, error: 'Invalid FEN: must have exactly 8 rows' };
  }

  if (parts[1] !== 'w' && parts[1] !== 'b') {
    return { valid: false, error: 'Invalid FEN: turn must be "w" or "b"' };
  }

  return { valid: true };
};

export const fenToBoard = (fen: string): { 
  board: Board; 
  turn: PieceColor; 
  castlingRights: string; 
  enPassantTarget: Position | null;
  halfMoveClock: number;
  fullMoveNumber: number;
} => {
  if (!fen || typeof fen !== 'string') {
    throw new Error('Invalid FEN: must be a non-empty string');
  }
  
  const parts = fen.split(' ');
  if (parts.length < 4) {
    throw new Error('Invalid FEN format: insufficient parts');
  }
  
  const board: Board = Array(8).fill(null).map(() => Array(8).fill(null));
  
  // 1. Board
  const rows = parts[0].split('/');
  if (rows.length !== 8) {
    throw new Error('Invalid FEN: must have exactly 8 rows');
  }
  
  for (let r = 0; r < 8; r++) {
    let c = 0;
    for (const char of rows[r]) {
      if (/[1-8]/.test(char)) {
        const num = parseInt(char);
        if (isNaN(num) || num < 1 || num > 8) {
          throw new Error(`Invalid FEN: invalid number in row ${r}`);
        }
        c += num;
        if (c > 8) {
          throw new Error(`Invalid FEN: row ${r} exceeds 8 squares`);
        }
      } else {
        const color = char === char.toUpperCase() ? 'w' : 'b';
        const type = char.toLowerCase() as PieceType;
        if (!['p', 'r', 'n', 'b', 'q', 'k'].includes(type)) {
          throw new Error(`Invalid FEN: invalid piece character '${char}'`);
        }
        if (c >= 8) {
          throw new Error(`Invalid FEN: row ${r} exceeds 8 squares`);
        }
        board[r][c] = { color, type };
        c++;
      }
    }
    if (c !== 8) {
      throw new Error(`Invalid FEN: row ${r} does not have exactly 8 squares`);
    }
  }

  // 2. Turn
  const turn = parts[1] as PieceColor;
  if (turn !== 'w' && turn !== 'b') {
    throw new Error('Invalid FEN: turn must be "w" or "b"');
  }

  // 3. Castling
  const castlingRights = parts[2];

  // 4. En Passant
  let enPassantTarget: Position | null = null;
  if (parts[3] !== '-') {
    if (parts[3].length !== 2) {
      throw new Error('Invalid FEN: en passant target must be 2 characters or "-"');
    }
    const col = parts[3].charCodeAt(0) - 'a'.charCodeAt(0);
    const row = 8 - parseInt(parts[3][1]);
    if (col < 0 || col > 7 || row < 0 || row > 7) {
      throw new Error('Invalid FEN: en passant target out of bounds');
    }
    enPassantTarget = { row, col };
  }

  return {
    board,
    turn,
    castlingRights,
    enPassantTarget,
    halfMoveClock: parseInt(parts[4]) || 0,
    fullMoveNumber: parseInt(parts[5]) || 1,
  };
};

export const boardToFen = (
  board: Board, 
  turn: PieceColor, 
  castlingRights: string, 
  enPassantTarget: Position | null,
  halfMoveClock: number,
  fullMoveNumber: number
): string => {
  let fen = '';
  for (let r = 0; r < 8; r++) {
    let emptyCount = 0;
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) {
        emptyCount++;
      } else {
        if (emptyCount > 0) {
          fen += emptyCount;
          emptyCount = 0;
        }
        const char = p.type;
        fen += p.color === 'w' ? char.toUpperCase() : char;
      }
    }
    if (emptyCount > 0) fen += emptyCount;
    if (r < 7) fen += '/';
  }

  const ep = enPassantTarget ? toAlgebraic(enPassantTarget) : '-';
  return `${fen} ${turn} ${castlingRights} ${ep} ${halfMoveClock} ${fullMoveNumber}`;
};

// --- Move Generation ---

export const getPseudoLegalMoves = (
  board: Board, 
  color: PieceColor,
  castlingRights: string,
  enPassantTarget: Position | null
): Move[] => {
  const moves: Move[] = [];

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.color === color) {
        const from = { row: r, col: c };
        
        // Pawn
        if (piece.type === 'p') {
          const direction = color === 'w' ? -1 : 1;
          const startRow = color === 'w' ? 6 : 1;
          
          // Forward 1
          if (isWithinBounds(r + direction, c) && !board[r + direction][c]) {
            // Promotion check
            if (r + direction === 0 || r + direction === 7) {
              ['q', 'r', 'b', 'n'].forEach(pt => {
                 moves.push({ from, to: { row: r + direction, col: c }, promotion: pt as PieceType });
              });
            } else {
              moves.push({ from, to: { row: r + direction, col: c } });
            }

            // Forward 2
            if (r === startRow && !board[r + (direction * 2)][c]) {
               moves.push({ from, to: { row: r + (direction * 2), col: c } });
            }
          }

          // Captures
          [c - 1, c + 1].forEach(targetCol => {
            if (isWithinBounds(r + direction, targetCol)) {
              const targetRow = r + direction;
              const targetP = board[targetRow][targetCol];
              
              // Normal capture
              if (targetP && targetP.color !== color) {
                 if (targetRow === 0 || targetRow === 7) {
                    ['q', 'r', 'b', 'n'].forEach(pt => {
                       moves.push({ from, to: { row: targetRow, col: targetCol }, promotion: pt as PieceType });
                    });
                 } else {
                    moves.push({ from, to: { row: targetRow, col: targetCol } });
                 }
              }

              // En Passant
              if (!targetP && enPassantTarget && enPassantTarget.row === targetRow && enPassantTarget.col === targetCol) {
                moves.push({ from, to: { row: targetRow, col: targetCol }, isEnPassant: true });
              }
            }
          });
        }

        // Knight
        if (piece.type === 'n') {
          const offsets = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
          offsets.forEach(([dr, dc]) => {
            const tr = r + dr, tc = c + dc;
            if (isWithinBounds(tr, tc)) {
              if (!board[tr][tc] || board[tr][tc]?.color !== color) {
                moves.push({ from, to: { row: tr, col: tc } });
              }
            }
          });
        }

        // King
        if (piece.type === 'k') {
          const offsets = [[-1,-1], [-1,0], [-1,1], [0,-1], [0,1], [1,-1], [1,0], [1,1]];
          offsets.forEach(([dr, dc]) => {
            const tr = r + dr, tc = c + dc;
            if (isWithinBounds(tr, tc)) {
               if (!board[tr][tc] || board[tr][tc]?.color !== color) {
                moves.push({ from, to: { row: tr, col: tc } });
              }
            }
          });

          // Castling (simplified logic check, validation happens later)
          if (color === 'w') {
            if (castlingRights.includes('K')) {
               if (!board[7][5] && !board[7][6]) moves.push({ from, to: { row: 7, col: 6 }, isCastling: true });
            }
            if (castlingRights.includes('Q')) {
               if (!board[7][1] && !board[7][2] && !board[7][3]) moves.push({ from, to: { row: 7, col: 2 }, isCastling: true });
            }
          } else {
             if (castlingRights.includes('k')) {
               if (!board[0][5] && !board[0][6]) moves.push({ from, to: { row: 0, col: 6 }, isCastling: true });
            }
            if (castlingRights.includes('q')) {
               if (!board[0][1] && !board[0][2] && !board[0][3]) moves.push({ from, to: { row: 0, col: 2 }, isCastling: true });
            }
          }
        }

        // Sliding Pieces (R, B, Q)
        if (['r', 'b', 'q'].includes(piece.type)) {
          const directions = [];
          if (piece.type === 'r' || piece.type === 'q') directions.push([0, 1], [0, -1], [1, 0], [-1, 0]);
          if (piece.type === 'b' || piece.type === 'q') directions.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
          
          directions.forEach(([dr, dc]) => {
            let tr = r + dr;
            let tc = c + dc;
            while(isWithinBounds(tr, tc)) {
              if (board[tr][tc]) {
                if (board[tr][tc]?.color !== color) {
                   moves.push({ from, to: { row: tr, col: tc } });
                }
                break; // blocked
              }
              moves.push({ from, to: { row: tr, col: tc } });
              tr += dr;
              tc += dc;
            }
          });
        }
      }
    }
  }
  return moves;
};

// --- Move Validation (Check Logic) ---

export const cloneBoard = (board: Board): Board => board.map(row => row.map(p => (p ? { ...p } : null)));

export const applyMove = (board: Board, move: Move): Board => {
  // Validate move bounds
  if (!isWithinBounds(move.from.row, move.from.col)) {
    throw new Error('Invalid move: from position out of bounds');
  }
  if (!isWithinBounds(move.to.row, move.to.col)) {
    throw new Error('Invalid move: to position out of bounds');
  }
  
  const newBoard = cloneBoard(board);
  const p = newBoard[move.from.row][move.from.col];
  
  if (!p) {
    throw new Error('Invalid move: no piece at from position');
  }
  
  newBoard[move.to.row][move.to.col] = p;
  newBoard[move.from.row][move.from.col] = null;

  if (move.promotion) {
    newBoard[move.to.row][move.to.col] = { type: move.promotion, color: p.color };
  }

  if (move.isEnPassant) {
    // Remove the captured pawn (which is "behind" the landing spot)
    newBoard[move.from.row][move.to.col] = null;
  }

  if (move.isCastling) {
    if (move.to.col === 6) { // Kingside
      const rook = newBoard[move.to.row][7];
      newBoard[move.to.row][5] = rook!;
      newBoard[move.to.row][7] = null;
    } else if (move.to.col === 2) { // Queenside
      const rook = newBoard[move.to.row][0];
      newBoard[move.to.row][3] = rook!;
      newBoard[move.to.row][0] = null;
    }
  }
  return newBoard;
};

export const isSquareAttacked = (board: Board, square: Position, attackerColor: PieceColor): boolean => {
  // Simplification: Check if any opponent piece can move to `square`.
  // Optimization: Generate opponent moves and see if any land on `square`.
  // Note: This is computationally expensive but sufficient for simple React app.
  // Ideally, we reverse-check (e.g., look for knights from `square`).
  
  // Quick reverse check for common threats to improve perf
  
  // 1. Pawn attacks
  const pawnDir = attackerColor === 'w' ? -1 : 1; // attackers move this way, so we look backwards
  // Wait, if white is attacking, they are coming from row+1? No.
  // If attacker is White (moving UP, row--), a pawn at (r+1, c+/-1) attacks (r,c)
  const attackRow = square.row + (attackerColor === 'w' ? 1 : -1);
  if (isWithinBounds(attackRow, square.col - 1)) {
    const p = board[attackRow][square.col - 1];
    if (p && p.color === attackerColor && p.type === 'p') return true;
  }
  if (isWithinBounds(attackRow, square.col + 1)) {
    const p = board[attackRow][square.col + 1];
    if (p && p.color === attackerColor && p.type === 'p') return true;
  }

  // 2. Knights
  const knightOffsets = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  for (const [dr, dc] of knightOffsets) {
    const r = square.row + dr, c = square.col + dc;
    if (isWithinBounds(r, c)) {
      const p = board[r][c];
      if (p && p.color === attackerColor && p.type === 'n') return true;
    }
  }

  // 3. Sliding (Rook/Queen)
  const orthogonal = [[0,1],[0,-1],[1,0],[-1,0]];
  for (const [dr, dc] of orthogonal) {
     let r = square.row + dr, c = square.col + dc;
     while(isWithinBounds(r, c)) {
       const p = board[r][c];
       if (p) {
         if (p.color === attackerColor && (p.type === 'r' || p.type === 'q')) return true;
         break;
       }
       r += dr; c += dc;
     }
  }

  // 4. Sliding (Bishop/Queen)
  const diagonal = [[1,1],[1,-1],[-1,1],[-1,-1]];
  for (const [dr, dc] of diagonal) {
     let r = square.row + dr, c = square.col + dc;
     while(isWithinBounds(r, c)) {
       const p = board[r][c];
       if (p) {
         if (p.color === attackerColor && (p.type === 'b' || p.type === 'q')) return true;
         break;
       }
       r += dr; c += dc;
     }
  }

  // 5. King
  const kingOffsets = [[-1,-1], [-1,0], [-1,1], [0,-1], [0,1], [1,-1], [1,0], [1,1]];
  for(const [dr, dc] of kingOffsets) {
    const r = square.row + dr, c = square.col + dc;
    if (isWithinBounds(r, c)) {
      const p = board[r][c];
      if (p && p.color === attackerColor && p.type === 'k') return true;
    }
  }

  return false;
};

export const isInCheck = (board: Board, color: PieceColor): boolean => {
  // Find King
  let kingPos: Position | null = null;
  for(let r=0; r<8; r++) {
    for(let c=0; c<8; c++) {
      const p = board[r][c];
      if (p && p.color === color && p.type === 'k') {
        kingPos = { row: r, col: c };
        break;
      }
    }
    if (kingPos) break;
  }
  if (!kingPos) return false; // Should not happen

  return isSquareAttacked(board, kingPos, getOpponent(color));
};

export const getLegalMoves = (fen: string): Move[] => {
  const { board, turn, castlingRights, enPassantTarget } = fenToBoard(fen);
  const pseudoMoves = getPseudoLegalMoves(board, turn, castlingRights, enPassantTarget);
  
  const legalMoves = pseudoMoves.filter(move => {
    // 1. Does it leave king in check?
    const nextBoard = applyMove(board, move);
    if (isInCheck(nextBoard, turn)) return false;

    // 2. Castling Specifics
    if (move.isCastling) {
      if (isInCheck(board, turn)) return false; // Cannot castle out of check
      
      const row = turn === 'w' ? 7 : 0;
      // Check path squares
      const dir = move.to.col > move.from.col ? 1 : -1;
      // Must check square traversed by king
      if (isSquareAttacked(board, { row, col: move.from.col + dir }, getOpponent(turn))) return false;
      // Note: Final square is checked by step 1 (isInCheck on nextBoard)
    }
    
    return true;
  });

  return legalMoves;
};

export const getGameStatus = (fen: string): { status: GameStatus, winner: PieceColor | null } => {
  const moves = getLegalMoves(fen);
  const { board, turn } = fenToBoard(fen);
  const inCheck = isInCheck(board, turn);

  if (moves.length === 0) {
    if (inCheck) {
      return { status: 'CHECKMATE', winner: getOpponent(turn) };
    } else {
      return { status: 'STALEMATE', winner: null };
    }
  }
  
  // Basic material draw check could go here, omitting for brevity
  return { status: 'IN_PROGRESS', winner: null };
};

// Helper to update FEN after a move
export const updateFen = (currentFen: string, move: Move): string => {
    const { board, turn, castlingRights, enPassantTarget, halfMoveClock, fullMoveNumber } = fenToBoard(currentFen);
    
    // Update Board
    const newBoard = applyMove(board, move);
    
    // Update Turn
    const nextTurn = getOpponent(turn);

    // Update Castling Rights
    let nextCastlingRights = castlingRights;
    const movedPiece = board[move.from.row][move.from.col]!;
    
    // If king moves, lose all rights
    if (movedPiece.type === 'k') {
        if (turn === 'w') {
            nextCastlingRights = nextCastlingRights.replace('K', '').replace('Q', '');
        } else {
            nextCastlingRights = nextCastlingRights.replace('k', '').replace('q', '');
        }
    }
    
    // If rook moves or is captured
    // (Simplification: if a rook starts at a corner, remove that right. 
    // Does not perfectly handle rook re-entry but standard for simple engines)
    const updateRookRights = (r: number, c: number) => {
        if (r === 7 && c === 0) nextCastlingRights = nextCastlingRights.replace('Q', '');
        if (r === 7 && c === 7) nextCastlingRights = nextCastlingRights.replace('K', '');
        if (r === 0 && c === 0) nextCastlingRights = nextCastlingRights.replace('q', '');
        if (r === 0 && c === 7) nextCastlingRights = nextCastlingRights.replace('k', '');
    };
    
    updateRookRights(move.from.row, move.from.col); // Moving rook
    updateRookRights(move.to.row, move.to.col);     // Capturing rook

    if (nextCastlingRights === '') nextCastlingRights = '-';

    // Update En Passant
    let nextEnPassant: Position | null = null;
    if (movedPiece.type === 'p' && Math.abs(move.to.row - move.from.row) === 2) {
        nextEnPassant = { row: (move.from.row + move.to.row) / 2, col: move.from.col };
    }

    // Update Clocks
    let nextHalfMove = halfMoveClock + 1;
    if (movedPiece.type === 'p' || board[move.to.row][move.to.col]) {
        nextHalfMove = 0; // Reset on pawn move or capture
    }
    const nextFullMove = turn === 'b' ? fullMoveNumber + 1 : fullMoveNumber;

    return boardToFen(newBoard, nextTurn, nextCastlingRights, nextEnPassant, nextHalfMove, nextFullMove);
};
