import {ILoggerService} from './ILoggerService';
import {IAppConfig} from '../config/AppConfig';
import {isDebugBuild} from '../config/Environment';

/**
 * ConsoleLoggerService — development logger that writes to the JS console.
 *
 * In production (logging disabled), all methods are no-ops.
 * Replace with a SentryLoggerService or DatadogLoggerService for production
 * by swapping the registration in InjectionContainer — no other code changes needed.
 */
export class ConsoleLoggerService implements ILoggerService {
  private readonly enabled: boolean;
  private userId: string | null = null;
  private readonly breadcrumbs: Array<{message: string; category?: string; time: string}> = [];

  constructor(config: IAppConfig) {
    this.enabled = config.logging.enabled && isDebugBuild(config.environment);
  }

  debug(message: string, meta?: Record<string, unknown>): void {
    if (!this.enabled) return;
    console.log(`[DEBUG] ${message}`, meta ?? '');
  }

  info(message: string, meta?: Record<string, unknown>): void {
    if (!this.enabled) return;
    console.log(`[INFO] ${message}`, meta ?? '');
  }

  warn(message: string, meta?: Record<string, unknown>): void {
    console.warn(`[WARN] ${message}`, meta ?? '');
  }

  error(message: string, meta?: Record<string, unknown>): void {
    console.error(`[ERROR] ${message}`, meta ?? '');
  }

  fatal(message: string, error?: unknown): void {
    console.error(`[FATAL] ${message}`, error ?? '');
  }

  setUserId(userId: string): void {
    this.userId = userId;
    if (this.enabled) {
      console.log(`[Logger] User ID set: ${userId}`);
    }
  }

  addBreadcrumb(message: string, category?: string): void {
    const crumb = {message, category, time: new Date().toISOString()};
    this.breadcrumbs.push(crumb);
    if (this.breadcrumbs.length > 50) {
      this.breadcrumbs.shift();
    }
    if (this.enabled) {
      console.log(`[Breadcrumb][${category ?? 'app'}] ${message}`);
    }
  }

  getBreadcrumbs() {
    return [...this.breadcrumbs];
  }

  getUserId() {
    return this.userId;
  }
}
