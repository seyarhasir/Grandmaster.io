/**
 * Firebase service - re-exports for backward compatibility
 * This file maintains backward compatibility while the actual implementation
 * has been split into separate modules: auth.ts, games.ts, profiles.ts
 */

// Re-export auth functions
export { authenticateUser, getCurrentUser, type User } from './auth';

// Re-export game functions
export { createGame, joinGame, makeMoveInDb, subscribeToGame, subscribeToLobby, type Unsubscribe } from './games';

// Re-export profile functions
export { getUserProfile, createOrUpdateUserProfile, getUsername } from './profiles';
