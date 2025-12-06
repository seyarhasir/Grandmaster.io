// Chess Logic Types
export type PieceType = 'p' | 'r' | 'n' | 'b' | 'q' | 'k';
export type PieceColor = 'w' | 'b';

export interface Piece {
  type: PieceType;
  color: PieceColor;
}

export type Board = (Piece | null)[][];

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
  promotion?: PieceType;
  isCastling?: boolean;
  isEnPassant?: boolean;
}

// Game State Types for Firestore
export type GameStatus = 'WAITING' | 'IN_PROGRESS' | 'CHECKMATE' | 'STALEMATE' | 'DRAW';

export interface FirestoreGame {
  id?: string;
  fen: string;
  turn: PieceColor;
  playerWhiteId: string;
  playerBlackId: string | null;
  playerWhiteName?: string; // Username of white player
  playerBlackName?: string; // Username of black player
  status: GameStatus;
  lastMove: string | null; // Algebraic notation e.g., "e2-e4"
  moveHistory?: string[]; // Array of all moves in the game
  winner: PieceColor | 'draw' | null;
  createdAt: number;
}

// User Profile in Firestore
export interface UserProfile {
  uid: string;
  username: string;
  createdAt: number;
  lastSeen: number;
  gamesPlayed: number;
  gamesWon: number;
  rating: number;
}

// Global Window Extensions for the specialized environment
// Note: Firebase config should come from environment variables, not window object
declare global {
  interface Window {
    __app_id?: string;
    __initial_auth_token?: string;
    // Deprecated: Use environment variables instead of window.__firebase_config
    // __firebase_config?: any;
  }
}
