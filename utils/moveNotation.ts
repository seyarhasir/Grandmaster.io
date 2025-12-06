/**
 * Move notation utilities
 * Converts moves to proper algebraic notation
 */

import { Move, PieceType, Position } from '../types';
import { toAlgebraic, fenToBoard } from './chessLogic';

/**
 * Converts a move to standard algebraic notation (SAN)
 */
export const moveToAlgebraic = (
  move: Move,
  fen: string,
  isCapture: boolean = false
): string => {
  const { board } = fenToBoard(fen);
  const piece = board[move.from.row][move.from.col];
  
  if (!piece) return '';

  // Castling
  if (move.isCastling) {
    if (move.to.col === 6) return 'O-O'; // Kingside
    if (move.to.col === 2) return 'O-O-O'; // Queenside
  }

  const from = toAlgebraic(move.from);
  const to = toAlgebraic(move.to);

  // Use standard format: e2-e4 for moves, e2xe4 for captures
  const separator = isCapture ? 'x' : '-';
  let notation = `${from}${separator}${to}`;

  // Add promotion
  if (move.promotion) {
    notation += `=${move.promotion.toUpperCase()}`;
  }

  return notation;
};

/**
 * Formats move with move number for display
 * Returns format like "1. e4" or "1... e5"
 */
export const formatMoveWithNumber = (
  moveNumber: number,
  move: string,
  isWhite: boolean
): string => {
  if (isWhite) {
    return `${moveNumber}. ${move}`;
  } else {
    return `${moveNumber}... ${move}`;
  }
};

/**
 * Converts simple notation (e2-e4) to display format
 */
export const formatMoveForDisplay = (notation: string): string => {
  // If already in proper format, return as is
  if (notation.includes('.')) return notation;
  
  // Convert e2-e4 to e2e4 or keep as is
  return notation.replace('-', '');
};

