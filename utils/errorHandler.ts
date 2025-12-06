/**
 * Error handling utilities
 * Provides safe error messages that don't expose system details
 */

const isDevelopment = import.meta.env.DEV;

/**
 * Gets a user-friendly error message without exposing system details
 */
export const getSafeErrorMessage = (error: unknown, defaultMessage: string = 'An error occurred'): string => {
  if (isDevelopment) {
    // In development, show full error for debugging
    if (error instanceof Error) {
      return error.message;
    }
    return String(error);
  }

  // In production, only show generic messages
  if (error instanceof Error) {
    // Map known error types to user-friendly messages
    if (error.message.includes('network') || error.message.includes('fetch')) {
      return 'Network error. Please check your connection.';
    }
    if (error.message.includes('permission') || error.message.includes('unauthorized')) {
      return 'Permission denied. Please try again.';
    }
    if (error.message.includes('not found')) {
      return 'Resource not found.';
    }
    if (error.message.includes('rate limit')) {
      return 'Too many requests. Please wait a moment.';
    }
  }

  return defaultMessage;
};

/**
 * Logs error safely (only in development or to error tracking service)
 */
export const logError = (error: unknown, context?: string): void => {
  if (isDevelopment) {
    console.error(context ? `[${context}]` : '', error);
  }
  // In production, send to error tracking service (e.g., Sentry)
  // if (window.Sentry) {
  //   window.Sentry.captureException(error, { contexts: { custom: { context } } });
  // }
};

/**
 * Creates a CSRF token (simple implementation)
 * In production, use a more robust solution
 */
export const generateCSRFToken = (): string => {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

/**
 * Validates CSRF token
 */
export const validateCSRFToken = (token: string, storedToken: string | null): boolean => {
  if (!storedToken) return false;
  return token === storedToken;
};

