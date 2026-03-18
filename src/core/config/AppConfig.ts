import {Environment, resolveEnvironment} from './Environment';

/**
 * Shape of the full application configuration.
 * All environment-specific values are typed here for compile-time safety.
 */
export interface IAppConfig {
  environment: Environment;
  api: {
    baseUrl: string;
    timeoutMs: number;
    retryCount: number;
    retryDelayMs: number;
  };
  logging: {
    enabled: boolean;
    remoteEnabled: boolean;
  };
  analytics: {
    enabled: boolean;
  };
  crashReporting: {
    enabled: boolean;
  };
  cache: {
    restaurantListTTLSeconds: number;
    restaurantDetailTTLSeconds: number;
  };
}

/**
 * Per-environment configuration objects.
 * react-native-config reads from .env.* files at build time.
 * We fall back to safe defaults so the app never crashes on missing keys.
 */
const configs: Record<Environment, IAppConfig> = {
  [Environment.Development]: {
    environment: Environment.Development,
    api: {
      baseUrl: 'https://dev-api.restaurantapp.com/v1',
      timeoutMs: 30_000,
      retryCount: 3,
      retryDelayMs: 1_000,
    },
    logging: {enabled: true, remoteEnabled: false},
    analytics: {enabled: false},
    crashReporting: {enabled: false},
    cache: {restaurantListTTLSeconds: 60, restaurantDetailTTLSeconds: 120},
  },
  [Environment.Staging]: {
    environment: Environment.Staging,
    api: {
      baseUrl: 'https://staging-api.restaurantapp.com/v1',
      timeoutMs: 30_000,
      retryCount: 3,
      retryDelayMs: 1_000,
    },
    logging: {enabled: true, remoteEnabled: true},
    analytics: {enabled: true},
    crashReporting: {enabled: true},
    cache: {restaurantListTTLSeconds: 120, restaurantDetailTTLSeconds: 300},
  },
  [Environment.UAT]: {
    environment: Environment.UAT,
    api: {
      baseUrl: 'https://uat-api.restaurantapp.com/v1',
      timeoutMs: 30_000,
      retryCount: 3,
      retryDelayMs: 1_000,
    },
    logging: {enabled: true, remoteEnabled: true},
    analytics: {enabled: true},
    crashReporting: {enabled: true},
    cache: {restaurantListTTLSeconds: 120, restaurantDetailTTLSeconds: 300},
  },
  [Environment.Production]: {
    environment: Environment.Production,
    api: {
      baseUrl: 'https://api.restaurantapp.com/v1',
      timeoutMs: 30_000,
      retryCount: 3,
      retryDelayMs: 2_000,
    },
    logging: {enabled: false, remoteEnabled: false},
    analytics: {enabled: true},
    crashReporting: {enabled: true},
    cache: {restaurantListTTLSeconds: 300, restaurantDetailTTLSeconds: 600},
  },
};

/**
 * Singleton accessor for the current app configuration.
 * Reads APP_ENV from react-native-config; defaults to Development.
 */
class AppConfigService {
  private readonly config: IAppConfig;

  constructor() {
    // In a real build, replace this with: Config.APP_ENV from react-native-config
    const envString =
      process.env.APP_ENV ?? (global as Record<string, unknown>).__APP_ENV__ ?? 'development';
    const environment = resolveEnvironment(envString as string);
    this.config = configs[environment];
  }

  get(): IAppConfig {
    return this.config;
  }
}

export const appConfig = new AppConfigService().get();
