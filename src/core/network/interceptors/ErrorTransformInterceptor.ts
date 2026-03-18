import {AxiosError} from 'axios';
import {
  NetworkException,
  ServerException,
  TimeoutException,
  AuthException,
  ParseException,
} from '../../error/AppException';

/**
 * ErrorTransformInterceptor — converts Axios errors into typed AppExceptions.
 *
 * This is the boundary between Axios (infrastructure) and the app's error model.
 * After this interceptor, no Axios-specific types leak into the rest of the app.
 */
export function transformAxiosError(error: AxiosError): never {
  if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
    throw new TimeoutException('Request timed out. Please try again.');
  }

  if (!error.response) {
    throw new NetworkException('No network connection. Please check your internet.');
  }

  const {status, data} = error.response;
  const serverMessage = extractServerMessage(data) ?? error.message;

  if (status === 401 || status === 403) {
    throw new AuthException(serverMessage);
  }

  if (status === 422) {
    throw new ParseException(serverMessage);
  }

  throw new ServerException(serverMessage, status);
}

function extractServerMessage(data: unknown): string | null {
  if (typeof data === 'object' && data !== null) {
    const d = data as Record<string, unknown>;
    if (typeof d['message'] === 'string') return d['message'];
    if (typeof d['error'] === 'string') return d['error'];
  }
  return null;
}
