import {InternalAxiosRequestConfig, AxiosResponse} from 'axios';

/**
 * AuthInterceptor — attaches Bearer token to every outgoing request.
 *
 * The token is stored in memory (set via AxiosHttpClient.setAuthToken).
 * On 401 responses, it triggers a token refresh flow (placeholder).
 */
export class AuthInterceptor {
  private token: string | null = null;

  setToken(token: string): void {
    this.token = token;
  }

  clearToken(): void {
    this.token = null;
  }

  onRequest(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
    if (this.token) {
      config.headers = config.headers ?? {};
      config.headers['Authorization'] = `Bearer ${this.token}`;
    }
    return config;
  }

  onResponse(response: AxiosResponse): AxiosResponse {
    return response;
  }
}
