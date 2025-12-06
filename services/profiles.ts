/**
 * User profile service
 * Handles user profile operations in Firestore
 */

import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { initializeFirebase } from './firebase-init';
import { isFirebaseConfigured } from '../utils/env';
import { validateDisplayName } from '../utils/validation';
import { logger } from '../utils/logger';
import { UserProfile } from '../types';

/**
 * Gets user profile from Firestore
 */
export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  if (!isFirebaseConfigured()) {
    return null;
  }

  try {
    const { db: firestore } = initializeFirebase();
    if (!firestore) {
      return null;
    }

    const profileRef = doc(firestore, 'users', userId);
    const profileSnap = await getDoc(profileRef);

    if (profileSnap.exists()) {
      const data = profileSnap.data();
      return {
        uid: profileSnap.id,
        username: data.username || `Player${userId.substring(0, 6)}`,
        createdAt: data.createdAt || Date.now(),
        lastSeen: data.lastSeen || Date.now(),
        gamesPlayed: data.gamesPlayed || 0,
        gamesWon: data.gamesWon || 0,
        rating: data.rating || 1200,
      };
    }

    return null;
  } catch (error) {
    logger.error('Error getting user profile', error);
    return null;
  }
};

/**
 * Creates or updates user profile in Firestore
 */
export const createOrUpdateUserProfile = async (userId: string, username: string): Promise<UserProfile> => {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase not configured');
  }

  const { db: firestore } = initializeFirebase();
  if (!firestore) {
    throw new Error('Firestore not initialized');
  }

  // Validate username
  const usernameValidation = validateDisplayName(username);
  if (!usernameValidation.valid || !usernameValidation.sanitized) {
    throw new Error(usernameValidation.error || 'Invalid username');
  }

  const sanitizedUsername = usernameValidation.sanitized;

  // Check if username is taken
  const usersRef = collection(firestore, 'users');
  const q = query(usersRef, where('username', '==', sanitizedUsername));
  const querySnapshot = await getDocs(q);

  if (!querySnapshot.empty) {
    const existingUser = querySnapshot.docs[0];
    if (existingUser.id !== userId) {
      throw new Error('Username already taken');
    }
  }

  const profileRef = doc(firestore, 'users', userId);

  // Check if profile exists
  const profileSnap = await getDoc(profileRef);
  const exists = profileSnap.exists();

  if (exists) {
    const existing = profileSnap.data();
    await updateDoc(profileRef, {
      username: sanitizedUsername,
      lastSeen: Date.now(),
    });
    const updatedProfile: UserProfile = {
      uid: userId,
      username: sanitizedUsername,
      createdAt: existing?.createdAt || Date.now(),
      lastSeen: Date.now(),
      gamesPlayed: existing?.gamesPlayed || 0,
      gamesWon: existing?.gamesWon || 0,
      rating: existing?.rating || 1200,
    };
    return updatedProfile;
  } else {
    const profileData: UserProfile = {
      uid: userId,
      username: sanitizedUsername,
      createdAt: Date.now(),
      lastSeen: Date.now(),
      gamesPlayed: 0,
      gamesWon: 0,
      rating: 1200,
    };
    await setDoc(profileRef, profileData);
    return profileData;
  }
};

/**
 * Gets username for a user ID
 */
export const getUsername = async (userId: string): Promise<string> => {
  const profile = await getUserProfile(userId);
  return profile?.username || `Player${userId.substring(0, 6)}`;
};

