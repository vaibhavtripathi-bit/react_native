import {appConfig} from './AppConfig';
import {Environment} from './Environment';

/**
 * Feature flag definitions.
 * Each flag can be overridden remotely (Firebase Remote Config, LaunchDarkly, etc.)
 * Local defaults are defined per environment here.
 */
export interface IFeatureFlags {
  ratingsEnabled: boolean;
  promotionsEnabled: boolean;
  loyaltyProgramEnabled: boolean;
  offlineModeEnabled: boolean;
  advancedFiltersEnabled: boolean;
  liveOrderTrackingEnabled: boolean;
}

const defaultFlags: Record<Environment, IFeatureFlags> = {
  [Environment.Development]: {
    ratingsEnabled: true,
    promotionsEnabled: true,
    loyaltyProgramEnabled: true,
    offlineModeEnabled: true,
    advancedFiltersEnabled: true,
    liveOrderTrackingEnabled: false,
  },
  [Environment.Staging]: {
    ratingsEnabled: true,
    promotionsEnabled: true,
    loyaltyProgramEnabled: false,
    offlineModeEnabled: true,
    advancedFiltersEnabled: true,
    liveOrderTrackingEnabled: false,
  },
  [Environment.UAT]: {
    ratingsEnabled: true,
    promotionsEnabled: true,
    loyaltyProgramEnabled: true,
    offlineModeEnabled: true,
    advancedFiltersEnabled: true,
    liveOrderTrackingEnabled: true,
  },
  [Environment.Production]: {
    ratingsEnabled: true,
    promotionsEnabled: true,
    loyaltyProgramEnabled: false,
    offlineModeEnabled: true,
    advancedFiltersEnabled: false,
    liveOrderTrackingEnabled: false,
  },
};

/**
 * FeatureFlagService merges local defaults with remote overrides.
 * Remote overrides can be injected via setRemoteOverrides() after
 * fetching from Firebase Remote Config or similar.
 */
class FeatureFlagService {
  private flags: IFeatureFlags;

  constructor() {
    this.flags = defaultFlags[appConfig.environment];
  }

  setRemoteOverrides(overrides: Partial<IFeatureFlags>): void {
    this.flags = {...this.flags, ...overrides};
  }

  isEnabled(flag: keyof IFeatureFlags): boolean {
    return this.flags[flag];
  }

  getAll(): IFeatureFlags {
    return {...this.flags};
  }
}

export const featureFlags = new FeatureFlagService();
