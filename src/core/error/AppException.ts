/**
 * AppException — typed exceptions thrown at the data layer boundary.
 *
 * Exceptions are thrown inside data sources and caught in repositories,
 * where they are converted into typed Failure objects.
 * This keeps the domain layer exception-free.
 */

export class AppException extends Error {
  constructor(
    message: string,
    public readonly code?: string,
  ) {
    super(message);
    this.name = 'AppException';
  }
}

export class NetworkException extends AppException {
  constructor(message = 'Network error') {
    super(message, 'NETWORK_ERROR');
    this.name = 'NetworkException';
  }
}

export class ServerException extends AppException {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message, `HTTP_${statusCode}`);
    this.name = 'ServerException';
  }
}

export class TimeoutException extends AppException {
  constructor(message = 'Request timed out') {
    super(message, 'TIMEOUT');
    this.name = 'TimeoutException';
  }
}

export class CacheException extends AppException {
  constructor(message = 'Cache operation failed') {
    super(message, 'CACHE_ERROR');
    this.name = 'CacheException';
  }
}

export class ParseException extends AppException {
  constructor(message = 'Failed to parse response') {
    super(message, 'PARSE_ERROR');
    this.name = 'ParseException';
  }
}

export class AuthException extends AppException {
  constructor(message = 'Authentication failed') {
    super(message, 'AUTH_ERROR');
    this.name = 'AuthException';
  }
}
