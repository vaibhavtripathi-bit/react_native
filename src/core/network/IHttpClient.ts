/**
 * IHttpClient — the HTTP abstraction interface.
 *
 * All network calls in the data layer go through this interface.
 * The concrete implementation (AxiosHttpClient) is hidden behind it,
 * making it trivial to swap Axios for fetch, or inject a mock in tests.
 */

export interface RequestConfig {
  headers?: Record<string, string>;
  params?: Record<string, unknown>;
  timeoutMs?: number;
  signal?: AbortSignal;
}

export interface HttpResponse<T> {
  data: T;
  status: number;
  headers: Record<string, string>;
}

export interface IHttpClient {
  get<T>(url: string, config?: RequestConfig): Promise<HttpResponse<T>>;
  post<T>(url: string, body?: unknown, config?: RequestConfig): Promise<HttpResponse<T>>;
  put<T>(url: string, body?: unknown, config?: RequestConfig): Promise<HttpResponse<T>>;
  patch<T>(url: string, body?: unknown, config?: RequestConfig): Promise<HttpResponse<T>>;
  delete<T>(url: string, config?: RequestConfig): Promise<HttpResponse<T>>;
  setAuthToken(token: string): void;
  clearAuthToken(): void;
}
