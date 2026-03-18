import axios, {AxiosError, AxiosInstance} from 'axios';
import {IAppConfig} from '../../config/AppConfig';

/**
 * RetryInterceptor — retries failed requests with exponential backoff.
 *
 * Retries on: network errors, 5xx server errors, 429 (rate limit).
 * Does NOT retry on: 4xx client errors (except 429), auth errors.
 *
 * Exponential backoff: delay = baseDelay * 2^(attempt - 1)
 */

const RETRYABLE_STATUS_CODES = new Set([429, 500, 502, 503, 504]);

interface RetryConfig {
  retryCount: number;
  currentRetry?: number;
}

export function attachRetryInterceptor(axiosInstance: AxiosInstance, config: IAppConfig): void {
  axiosInstance.interceptors.response.use(undefined, async (error: AxiosError) => {
    const retryConfig = (error.config as RetryConfig & typeof error.config) ?? {};
    retryConfig.currentRetry = retryConfig.currentRetry ?? 0;

    const shouldRetry =
      retryConfig.currentRetry < config.api.retryCount &&
      (error.code === 'ECONNABORTED' ||
        error.code === 'ERR_NETWORK' ||
        (error.response && RETRYABLE_STATUS_CODES.has(error.response.status)));

    if (!shouldRetry) {
      return Promise.reject(error);
    }

    retryConfig.currentRetry += 1;
    const delay = config.api.retryDelayMs * Math.pow(2, retryConfig.currentRetry - 1);

    await sleep(delay);
    return axiosInstance(retryConfig as Parameters<typeof axiosInstance>[0]);
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
