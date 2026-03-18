import {IAnalyticsService} from './IAnalyticsService';
import {ILoggerService} from '../logging/ILoggerService';

/**
 * NoOpAnalyticsService — analytics implementation that logs events to console.
 *
 * Used in development so analytics calls are visible without a real SDK.
 * In production, swap with FirebaseAnalyticsService or MixpanelService
 * by changing only InjectionContainer.
 */
export class NoOpAnalyticsService implements IAnalyticsService {
  constructor(private readonly logger: ILoggerService) {}

  trackEvent(event: string, properties?: Record<string, unknown>): void {
    this.logger.debug(`[Analytics] Event: ${event}`, properties);
  }

  trackScreen(screenName: string): void {
    this.logger.debug(`[Analytics] Screen: ${screenName}`);
  }

  setUserProperty(key: string, value: string): void {
    this.logger.debug(`[Analytics] UserProperty: ${key} = ${value}`);
  }

  identify(userId: string, traits?: Record<string, unknown>): void {
    this.logger.debug(`[Analytics] Identify: ${userId}`, traits);
  }

  reset(): void {
    this.logger.debug('[Analytics] Reset');
  }
}
