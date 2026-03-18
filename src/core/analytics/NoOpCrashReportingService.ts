/**
 * ICrashReportingService — crash reporting abstraction.
 * Hides Sentry, Firebase Crashlytics, Bugsnag, etc.
 */
export interface ICrashReportingService {
  recordError(error: Error, context?: Record<string, unknown>): void;
  setUserId(userId: string): void;
  setContext(key: string, value: Record<string, unknown>): void;
  captureMessage(message: string): void;
}

/**
 * NoOpCrashReportingService — no-op for development.
 * Swap with SentryCrashReportingService in production.
 */
export class NoOpCrashReportingService implements ICrashReportingService {
  recordError(error: Error, context?: Record<string, unknown>): void {
    console.error('[CrashReporting] Error recorded:', error.message, context);
  }

  setUserId(userId: string): void {
    console.log('[CrashReporting] User ID:', userId);
  }

  setContext(key: string, value: Record<string, unknown>): void {
    console.log(`[CrashReporting] Context [${key}]:`, value);
  }

  captureMessage(message: string): void {
    console.log('[CrashReporting] Message:', message);
  }
}
