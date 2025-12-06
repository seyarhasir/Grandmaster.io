/**
 * Logger utility with environment-aware logging
 * Only logs in development, uses proper error tracking in production
 */

const isDevelopment = import.meta.env.DEV;

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
  [key: string]: unknown;
}

class Logger {
  private shouldLog(level: LogLevel): boolean {
    if (isDevelopment) return true;
    // In production, only log warnings and errors
    return level === 'warn' || level === 'error';
  }

  private formatMessage(message: string, context?: LogContext): string {
    if (!context || Object.keys(context).length === 0) {
      return message;
    }
    return `${message} ${JSON.stringify(context)}`;
  }

  debug(message: string, context?: LogContext): void {
    if (this.shouldLog('debug')) {
      console.debug(`[DEBUG] ${this.formatMessage(message, context)}`);
    }
  }

  info(message: string, context?: LogContext): void {
    if (this.shouldLog('info')) {
      console.info(`[INFO] ${this.formatMessage(message, context)}`);
    }
  }

  warn(message: string, context?: LogContext): void {
    if (this.shouldLog('warn')) {
      console.warn(`[WARN] ${this.formatMessage(message, context)}`);
    }
    // In production, send to error tracking service
    if (!isDevelopment) {
      // TODO: Send to error tracking service (e.g., Sentry)
      // if (window.Sentry) {
      //   window.Sentry.captureMessage(message, { level: 'warning', contexts: { custom: context } });
      // }
    }
  }

  error(message: string, error?: unknown, context?: LogContext): void {
    if (this.shouldLog('error')) {
      console.error(`[ERROR] ${this.formatMessage(message, context)}`, error);
    }
    // In production, send to error tracking service
    if (!isDevelopment) {
      // TODO: Send to error tracking service (e.g., Sentry)
      // if (window.Sentry) {
      //   window.Sentry.captureException(error || new Error(message), { contexts: { custom: context } });
      // }
    }
  }
}

export const logger = new Logger();

