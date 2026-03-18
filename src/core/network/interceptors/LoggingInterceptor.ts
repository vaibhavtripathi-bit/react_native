import {InternalAxiosRequestConfig, AxiosResponse, AxiosError} from 'axios';
import {ILoggerService} from '../../logging/ILoggerService';

/**
 * LoggingInterceptor — logs all HTTP requests and responses.
 *
 * Only active when logging is enabled in AppConfig (dev/staging).
 * Sensitive headers (Authorization) are redacted in logs.
 */
export class LoggingInterceptor {
  constructor(private readonly logger: ILoggerService) {}

  onRequest(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
    const safeHeaders = {...(config.headers as Record<string, string>)};
    if (safeHeaders['Authorization']) {
      safeHeaders['Authorization'] = 'Bearer [REDACTED]';
    }

    this.logger.debug(`→ ${config.method?.toUpperCase()} ${config.url}`, {
      headers: safeHeaders,
      params: config.params,
    });
    return config;
  }

  onResponse(response: AxiosResponse): AxiosResponse {
    this.logger.debug(`← ${response.status} ${response.config.url}`, {
      data: response.data,
    });
    return response;
  }

  onError(error: AxiosError): Promise<never> {
    this.logger.error(`✗ ${error.config?.method?.toUpperCase()} ${error.config?.url}`, {
      status: error.response?.status,
      message: error.message,
    });
    return Promise.reject(error);
  }
}
