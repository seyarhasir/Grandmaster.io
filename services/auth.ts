/**
 * Authentication service
 * Handles user authentication with Firebase
 */

import { signInAnonymously, User as FirebaseAuthUser } from 'firebase/auth';
import { initializeFirebase } from './firebase-init';
import { isFirebaseConfigured } from '../utils/env';
import { logger } from '../utils/logger';

// Define User Interface manually to mimic Firebase User
export interface User {
  uid: string;
  isAnonymous: boolean;
  isOffline?: boolean;
  email: string | null;
  emailVerified: boolean;
  displayName: string | null;
  metadata: any;
  providerData: any[];
  refreshToken: string;
  tenantId: string | null;
  delete: () => Promise<void>;
  getIdToken: () => Promise<string>;
  getIdTokenResult: () => Promise<any>;
  reload: () => Promise<void>;
  toJSON: () => any;
  phoneNumber: string | null;
  photoURL: string | null;
  providerId: string;
}

// Convert Firebase Auth User to our User interface
const convertFirebaseUser = (firebaseUser: FirebaseAuthUser | null): User | null => {
  if (!firebaseUser) return null;

  return {
    uid: firebaseUser.uid,
    isAnonymous: firebaseUser.isAnonymous,
    isOffline: false,
    email: firebaseUser.email,
    emailVerified: firebaseUser.emailVerified,
    displayName: firebaseUser.displayName,
    metadata: {
      creationTime: firebaseUser.metadata.creationTime,
      lastSignInTime: firebaseUser.metadata.lastSignInTime,
    },
    providerData: firebaseUser.providerData.map(p => ({
      uid: p.uid,
      email: p.email,
      displayName: p.displayName,
      photoURL: p.photoURL,
      providerId: p.providerId,
    })),
    refreshToken: firebaseUser.refreshToken,
    tenantId: firebaseUser.tenantId,
    delete: async () => {
      await firebaseUser.delete();
    },
    getIdToken: async () => {
      return await firebaseUser.getIdToken();
    },
    getIdTokenResult: async () => {
      return await firebaseUser.getIdTokenResult();
    },
    reload: async () => {
      await firebaseUser.reload();
    },
    toJSON: () => {
      return firebaseUser.toJSON();
    },
    phoneNumber: firebaseUser.phoneNumber,
    photoURL: firebaseUser.photoURL,
    providerId: firebaseUser.providerId,
  };
};

/**
 * Creates a guest user for offline mode
 */
const createGuestUser = (): User => {
  return {
    uid: `guest_${Math.random().toString(36).substr(2, 9)}`,
    isAnonymous: true,
    isOffline: true,
    email: null,
    emailVerified: false,
    displayName: 'Guest Player',
    metadata: {},
    providerData: [],
    refreshToken: '',
    tenantId: null,
    delete: async () => {},
    getIdToken: async () => '',
    getIdTokenResult: async () => ({} as any),
    reload: async () => {},
    toJSON: () => ({}),
    phoneNumber: null,
    photoURL: null,
    providerId: 'guest',
  };
};

/**
 * Authenticates user with Firebase (anonymous authentication)
 */
export const authenticateUser = async (): Promise<User | null> => {
  const isConfigured = isFirebaseConfigured();
  logger.debug('Firebase configured?', { isConfigured });

  if (!isConfigured) {
    logger.warn('Entering Offline Guest Mode (Firebase not configured - check .env file)');
    logger.warn('Make sure you have a .env or .env.local file with VITE_FIREBASE_* variables');
    logger.warn('Restart the dev server after creating/updating .env file');
    // Simulate a small delay
    await new Promise(resolve => setTimeout(resolve, 300));
    return createGuestUser();
  }

  try {
    logger.info('Initializing Firebase...');
    const { auth: firebaseAuth, app: firebaseApp } = initializeFirebase();

    if (!firebaseAuth) {
      throw new Error('Firebase Auth not initialized - check environment variables');
    }

    if (!firebaseApp) {
      throw new Error('Firebase App not initialized');
    }

    logger.info('Firebase initialized, signing in anonymously...');
    // Sign in anonymously
    const userCredential = await signInAnonymously(firebaseAuth);
    const user = convertFirebaseUser(userCredential.user);

    logger.info('Firebase authentication successful!', {
      uid: user?.uid,
      isAnonymous: user?.isAnonymous,
      isOffline: user?.isOffline,
    });

    return user;
  } catch (error) {
    logger.error('Firebase authentication error', error);

    // Check for specific Firebase auth errors
    if (error instanceof Error) {
      if (error.message.includes('admin-restricted-operation')) {
        logger.error('Anonymous authentication is disabled in Firebase Console!');
        logger.error('To fix this:');
        logger.error('  1. Go to Firebase Console: https://console.firebase.google.com');
        logger.error('  2. Select your project: grandmaster-io');
        logger.error('  3. Go to Authentication > Sign-in method');
        logger.error('  4. Enable \'Anonymous\' sign-in provider');
        logger.error('  5. Click \'Save\'');
      } else if (error.message.includes('network')) {
        logger.error('Network error - check your internet connection');
      } else {
        logger.error('Error details:', {
          message: error.message,
          code: (error as any).code,
        });
      }
    }

    logger.warn('Falling back to guest mode');
    // Fall back to guest mode on error
    return createGuestUser();
  }
};

/**
 * Gets the current authenticated user
 */
export const getCurrentUser = (): User | null => {
  if (!isFirebaseConfigured()) {
    return null;
  }

  try {
    const { auth: firebaseAuth } = initializeFirebase();
    if (!firebaseAuth) {
      return null;
    }

    const firebaseUser = firebaseAuth.currentUser;
    return convertFirebaseUser(firebaseUser);
  } catch (error) {
    logger.error('Error getting current user', error);
    return null;
  }
};

