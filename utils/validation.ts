import { Move, Position, PieceColor } from '../types';
import { isWithinBounds, getLegalMoves, validateFen } from './chessLogic';

// Input validation constants
const MAX_GAME_ID_LENGTH = 100;
const MAX_DISPLAY_NAME_LENGTH = 50;
const MAX_FEN_LENGTH = 200;
const MAX_MOVE_NOTATION_LENGTH = 10;

// Rate limiting (simple in-memory implementation)
const moveRateLimit = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const MAX_MOVES_PER_WINDOW = 30;

/**
 * Validates FEN string format (wrapper around chessLogic.validateFen with length check)
 */
export const validateFenWithLength = (fen: string): { valid: boolean; error?: string } => {
  if (fen.length > MAX_FEN_LENGTH) {
    return { valid: false, error: `FEN exceeds maximum length of ${MAX_FEN_LENGTH}` };
  }
  return validateFen(fen);
};

/**
 * Validates a move object
 */
export const validateMove = (move: Move, currentFen: string): { valid: boolean; error?: string } => {
  if (!move || typeof move !== 'object') {
    return { valid: false, error: 'Move must be an object' };
  }

  if (!move.from || !move.to) {
    return { valid: false, error: 'Move must have from and to positions' };
  }

  // Validate positions
  if (!isWithinBounds(move.from.row, move.from.col)) {
    return { valid: false, error: 'Invalid move: from position out of bounds' };
  }

  if (!isWithinBounds(move.to.row, move.to.col)) {
    return { valid: false, error: 'Invalid move: to position out of bounds' };
  }

  // Validate promotion piece type if present
  if (move.promotion && !['q', 'r', 'b', 'n'].includes(move.promotion)) {
    return { valid: false, error: 'Invalid promotion piece type' };
  }

  // Validate FEN
  const fenValidation = validateFenWithLength(currentFen);
  if (!fenValidation.valid) {
    return fenValidation;
  }

  // Check if move is legal
  try {
    const legalMoves = getLegalMoves(currentFen);
    const isLegal = legalMoves.some(
      m =>
        m.from.row === move.from.row &&
        m.from.col === move.from.col &&
        m.to.row === move.to.row &&
        m.to.col === move.to.col &&
        m.promotion === move.promotion
    );

    if (!isLegal) {
      return { valid: false, error: 'Move is not legal' };
    }
  } catch (error) {
    return { valid: false, error: 'Error validating move legality' };
  }

  return { valid: true };
};

/**
 * Sanitizes and validates game ID
 */
export const validateGameId = (gameId: string): { valid: boolean; error?: string; sanitized?: string } => {
  if (!gameId || typeof gameId !== 'string') {
    return { valid: false, error: 'Game ID must be a non-empty string' };
  }

  if (gameId.length > MAX_GAME_ID_LENGTH) {
    return { valid: false, error: `Game ID exceeds maximum length of ${MAX_GAME_ID_LENGTH}` };
  }

  // Sanitize: only allow alphanumeric, underscore, and hyphen
  const sanitized = gameId.replace(/[^a-zA-Z0-9_-]/g, '');
  
  if (sanitized !== gameId) {
    return { valid: false, error: 'Game ID contains invalid characters', sanitized };
  }

  return { valid: true, sanitized };
};

/**
 * Sanitizes and validates display name
 */
export const validateDisplayName = (name: string | null): { valid: boolean; error?: string; sanitized?: string } => {
  if (name === null || name === undefined) {
    return { valid: true, sanitized: null };
  }

  if (typeof name !== 'string') {
    return { valid: false, error: 'Display name must be a string' };
  }

  if (name.length > MAX_DISPLAY_NAME_LENGTH) {
    return { valid: false, error: `Display name exceeds maximum length of ${MAX_DISPLAY_NAME_LENGTH}` };
  }

  // Sanitize: remove HTML tags and trim
  const sanitized = name.trim().replace(/<[^>]*>/g, '');

  if (sanitized.length === 0) {
    return { valid: false, error: 'Display name cannot be empty after sanitization' };
  }

  return { valid: true, sanitized };
};

/**
 * Validates move notation
 */
export const validateMoveNotation = (notation: string): { valid: boolean; error?: string } => {
  if (!notation || typeof notation !== 'string') {
    return { valid: false, error: 'Move notation must be a non-empty string' };
  }

  if (notation.length > MAX_MOVE_NOTATION_LENGTH) {
    return { valid: false, error: `Move notation exceeds maximum length of ${MAX_MOVE_NOTATION_LENGTH}` };
  }

  // Basic pattern check for algebraic notation
  if (!/^[a-h][1-8][-x][a-h][1-8](=[QRBN])?[+#]?$/.test(notation) && notation !== 'O-O' && notation !== 'O-O-O') {
    // Allow simple format like "e2-e4" as well
    if (!/^[a-h][1-8]-[a-h][1-8](=[QRBN])?$/.test(notation)) {
      return { valid: false, error: 'Invalid move notation format' };
    }
  }

  return { valid: true };
};

/**
 * Rate limiting for move submissions
 * NOTE: This is client-side rate limiting and can be bypassed.
 * TODO: Move rate limiting to server-side (Firebase Functions) for production.
 * This should be implemented as a Cloud Function that validates moves server-side.
 */
export const checkRateLimit = (userId: string): { allowed: boolean; error?: string } => {
  const now = Date.now();
  const userLimit = moveRateLimit.get(userId);

  if (!userLimit || now > userLimit.resetTime) {
    // Reset or initialize
    moveRateLimit.set(userId, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return { allowed: true };
  }

  if (userLimit.count >= MAX_MOVES_PER_WINDOW) {
    const timeLeft = Math.ceil((userLimit.resetTime - now) / 1000);
    return {
      allowed: false,
      error: `Rate limit exceeded. Please wait ${timeLeft} seconds.`,
    };
  }

  userLimit.count++;
  return { allowed: true };
};

/**
 * Validates user ID format
 */
export const validateUserId = (userId: string): { valid: boolean; error?: string } => {
  if (!userId || typeof userId !== 'string') {
    return { valid: false, error: 'User ID must be a non-empty string' };
  }

  if (userId.length > 200) {
    return { valid: false, error: 'User ID exceeds maximum length' };
  }

  return { valid: true };
};

