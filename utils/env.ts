/**
 * Environment variable validation utility
 * Validates required environment variables on startup
 */

import { logger } from './logger';

interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId?: string;
}

interface EnvConfig {
  firebase: FirebaseConfig | null;
  isFirebaseConfigured: boolean;
}

/**
 * Validates and returns Firebase configuration from environment variables
 */
export const getFirebaseConfig = (): FirebaseConfig | null => {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  const storageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET;
  const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID;
  const measurementId = import.meta.env.VITE_FIREBASE_MEASUREMENT_ID;

  // Check if all required Firebase config values are present
  if (apiKey && authDomain && projectId && storageBucket && messagingSenderId && appId) {
    return {
      apiKey,
      authDomain,
      projectId,
      storageBucket,
      messagingSenderId,
      appId,
      ...(measurementId && { measurementId }),
    };
  }

  return null;
};

/**
 * Validates environment configuration and returns status
 */
export const validateEnv = (): EnvConfig => {
  const firebase = getFirebaseConfig();
  const isFirebaseConfigured = firebase !== null;

  if (import.meta.env.DEV && !isFirebaseConfigured) {
    logger.warn('Firebase configuration incomplete. Missing:', {
      apiKey: !import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: !import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: !import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: !import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: !import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: !import.meta.env.VITE_FIREBASE_APP_ID,
    });
    logger.warn('Please create a .env file with VITE_FIREBASE_* variables. See README.md for details.');
  }

  return {
    firebase,
    isFirebaseConfigured,
  };
};

/**
 * Checks if Firebase is configured
 */
export const isFirebaseConfigured = (): boolean => {
  return getFirebaseConfig() !== null;
};

