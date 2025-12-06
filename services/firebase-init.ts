/**
 * Firebase initialization module
 * Handles Firebase app, auth, and firestore initialization
 */

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAnalytics, Analytics } from 'firebase/analytics';
import { getFirebaseConfig } from '../utils/env';
import { logger } from '../utils/logger';

// Singleton instances
let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let analytics: Analytics | null = null;

/**
 * Initializes Firebase services
 */
export const initializeFirebase = () => {
  if (app) return { app, auth, db, analytics };

  const config = getFirebaseConfig();
  if (!config) {
    return { app: null, auth: null, db: null, analytics: null };
  }

  // Check if Firebase is already initialized
  const existingApps = getApps();
  if (existingApps.length > 0) {
    app = existingApps[0];
  } else {
    app = initializeApp(config);
  }

  auth = getAuth(app);
  db = getFirestore(app);

  // Initialize Analytics only in browser environment
  if (typeof window !== 'undefined' && config.measurementId) {
    try {
      analytics = getAnalytics(app);
    } catch (error) {
      logger.warn('Analytics initialization failed', error);
    }
  }

  return { app, auth, db, analytics };
};

/**
 * Gets initialized Firebase services
 */
export const getFirebaseServices = () => {
  if (!app) {
    return initializeFirebase();
  }
  return { app, auth, db, analytics };
};

