/**
 * IAnalyticsService — analytics event tracking abstraction.
 *
 * Hides Firebase Analytics, Mixpanel, Amplitude, etc.
 * Event names are typed via AnalyticsEvents to prevent string typos.
 */
export interface IAnalyticsService {
  trackEvent(event: string, properties?: Record<string, unknown>): void;
  trackScreen(screenName: string): void;
  setUserProperty(key: string, value: string): void;
  identify(userId: string, traits?: Record<string, unknown>): void;
  reset(): void;
}
