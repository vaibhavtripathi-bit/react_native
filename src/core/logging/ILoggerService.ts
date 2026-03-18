/**
 * ILoggerService — structured logging abstraction.
 *
 * Hides the concrete logging backend (console, Sentry, Datadog, etc.).
 * All log calls accept an optional metadata object for structured context.
 */
export interface ILoggerService {
  debug(message: string, meta?: Record<string, unknown>): void;
  info(message: string, meta?: Record<string, unknown>): void;
  warn(message: string, meta?: Record<string, unknown>): void;
  error(message: string, meta?: Record<string, unknown>): void;
  fatal(message: string, error?: unknown): void;
  setUserId(userId: string): void;
  addBreadcrumb(message: string, category?: string): void;
}
