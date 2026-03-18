import axios, {AxiosInstance, AxiosError} from 'axios';
import {IHttpClient, RequestConfig, HttpResponse} from './IHttpClient';
import {IAppConfig} from '../config/AppConfig';
import {ILoggerService} from '../logging/ILoggerService';
import {IConnectivityService} from './IConnectivityService';
import {AuthInterceptor} from './interceptors/AuthInterceptor';
import {LoggingInterceptor} from './interceptors/LoggingInterceptor';
import {attachRetryInterceptor} from './interceptors/RetryInterceptor';
import {transformAxiosError} from './interceptors/ErrorTransformInterceptor';
import {NetworkException} from '../error/AppException';

/**
 * AxiosHttpClient — the concrete HTTP client implementation.
 *
 * Wraps Axios with:
 * - Auth token injection (AuthInterceptor)
 * - Request/response logging (LoggingInterceptor)
 * - Automatic retry with backoff (RetryInterceptor)
 * - Typed error transformation (ErrorTransformInterceptor)
 * - Connectivity pre-check before each request
 */
export class AxiosHttpClient implements IHttpClient {
  private readonly axiosInstance: AxiosInstance;
  private readonly authInterceptor: AuthInterceptor;

  constructor(
    private readonly config: IAppConfig,
    private readonly logger: ILoggerService,
    private readonly connectivity: IConnectivityService,
  ) {
    this.authInterceptor = new AuthInterceptor();
    const loggingInterceptor = new LoggingInterceptor(logger);

    this.axiosInstance = axios.create({
      baseURL: config.api.baseUrl,
      timeout: config.api.timeoutMs,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    // Request interceptors (applied in reverse order)
    this.axiosInstance.interceptors.request.use(
      c => loggingInterceptor.onRequest(c),
      e => Promise.reject(e),
    );
    this.axiosInstance.interceptors.request.use(
      c => this.authInterceptor.onRequest(c),
      e => Promise.reject(e),
    );

    // Response interceptors
    this.axiosInstance.interceptors.response.use(
      r => loggingInterceptor.onResponse(r),
      (e: AxiosError) => {
        loggingInterceptor.onError(e);
        return Promise.reject(e);
      },
    );

    // Error transformation — must be after logging
    this.axiosInstance.interceptors.response.use(undefined, (error: AxiosError) => {
      transformAxiosError(error);
    });

    // Retry — must be last so it can re-run the full chain
    attachRetryInterceptor(this.axiosInstance, config);
  }

  private async checkConnectivity(): Promise<void> {
    const connected = await this.connectivity.isConnected();
    if (!connected) {
      throw new NetworkException('No internet connection.');
    }
  }

  private mapResponse<T>(response: {data: T; status: number; headers: unknown}): HttpResponse<T> {
    return {
      data: response.data,
      status: response.status,
      headers: (response.headers as Record<string, string>) ?? {},
    };
  }

  async get<T>(url: string, config?: RequestConfig): Promise<HttpResponse<T>> {
    await this.checkConnectivity();
    const response = await this.axiosInstance.get<T>(url, {
      params: config?.params,
      headers: config?.headers,
      timeout: config?.timeoutMs,
      signal: config?.signal,
    });
    return this.mapResponse(response);
  }

  async post<T>(url: string, body?: unknown, config?: RequestConfig): Promise<HttpResponse<T>> {
    await this.checkConnectivity();
    const response = await this.axiosInstance.post<T>(url, body, {
      headers: config?.headers,
      timeout: config?.timeoutMs,
      signal: config?.signal,
    });
    return this.mapResponse(response);
  }

  async put<T>(url: string, body?: unknown, config?: RequestConfig): Promise<HttpResponse<T>> {
    await this.checkConnectivity();
    const response = await this.axiosInstance.put<T>(url, body, {
      headers: config?.headers,
      timeout: config?.timeoutMs,
    });
    return this.mapResponse(response);
  }

  async patch<T>(url: string, body?: unknown, config?: RequestConfig): Promise<HttpResponse<T>> {
    await this.checkConnectivity();
    const response = await this.axiosInstance.patch<T>(url, body, {
      headers: config?.headers,
      timeout: config?.timeoutMs,
    });
    return this.mapResponse(response);
  }

  async delete<T>(url: string, config?: RequestConfig): Promise<HttpResponse<T>> {
    await this.checkConnectivity();
    const response = await this.axiosInstance.delete<T>(url, {
      headers: config?.headers,
      timeout: config?.timeoutMs,
    });
    return this.mapResponse(response);
  }

  setAuthToken(token: string): void {
    this.authInterceptor.setToken(token);
  }

  clearAuthToken(): void {
    this.authInterceptor.clearToken();
  }
}
