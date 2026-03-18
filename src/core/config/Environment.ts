/**
 * Environment enum representing all supported deployment environments.
 * Used throughout the app to gate behavior, logging, and feature flags.
 */
export enum Environment {
  Development = 'development',
  Staging = 'staging',
  UAT = 'uat',
  Production = 'production',
}

/**
 * Resolves the current environment from the APP_ENV env variable.
 * Falls back to Development if unrecognized or missing.
 */
export function resolveEnvironment(envString?: string): Environment {
  switch (envString) {
    case 'staging':
      return Environment.Staging;
    case 'uat':
      return Environment.UAT;
    case 'production':
      return Environment.Production;
    default:
      return Environment.Development;
  }
}

export const isDevelopment = (env: Environment) => env === Environment.Development;
export const isProduction = (env: Environment) => env === Environment.Production;
export const isDebugBuild = (env: Environment) =>
  env === Environment.Development || env === Environment.Staging;
