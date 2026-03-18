/**
 * Failures — typed error value objects for the domain layer.
 *
 * Why typed failures instead of throwing exceptions?
 * - Forces callers to handle errors explicitly (no silent swallowing)
 * - Makes error states part of the type system (Result<T, Failure>)
 * - Enables exhaustive switch/case on failure types in the UI layer
 *
 * Each Failure subclass carries a human-readable message and optional metadata.
 */

export abstract class Failure {
  constructor(
    public readonly message: string,
    public readonly code?: string,
  ) {}

  toString(): string {
    return `${this.constructor.name}(message: ${this.message}, code: ${this.code ?? 'N/A'})`;
  }
}

/** Network connectivity issue — device is offline or DNS failed */
export class NetworkFailure extends Failure {
  constructor(message = 'No internet connection. Please check your network.') {
    super(message, 'NETWORK_ERROR');
  }
}

/** Server returned a non-2xx HTTP response */
export class ServerFailure extends Failure {
  constructor(
    message: string,
    public readonly statusCode: number,
    code?: string,
  ) {
    super(message, code ?? `HTTP_${statusCode}`);
  }
}

/** Request timed out before server responded */
export class TimeoutFailure extends Failure {
  constructor(message = 'Request timed out. Please try again.') {
    super(message, 'TIMEOUT');
  }
}

/** Local cache read/write failed */
export class CacheFailure extends Failure {
  constructor(message = 'Failed to read or write local cache.') {
    super(message, 'CACHE_ERROR');
  }
}

/** Data parsing / JSON deserialization failed */
export class ParseFailure extends Failure {
  constructor(message = 'Failed to parse server response.') {
    super(message, 'PARSE_ERROR');
  }
}

/** Business rule violation (e.g., item out of stock) */
export class ValidationFailure extends Failure {
  constructor(
    message: string,
    public readonly field?: string,
  ) {
    super(message, 'VALIDATION_ERROR');
  }
}

/** Authentication required or token expired */
export class AuthFailure extends Failure {
  constructor(message = 'Authentication required. Please log in.') {
    super(message, 'AUTH_ERROR');
  }
}

/** Requested resource not found */
export class NotFoundFailure extends Failure {
  constructor(message = 'The requested resource was not found.') {
    super(message, 'NOT_FOUND');
  }
}

/** Catch-all for unexpected errors */
export class UnknownFailure extends Failure {
  constructor(
    message = 'An unexpected error occurred.',
    public readonly originalError?: unknown,
  ) {
    super(message, 'UNKNOWN');
  }
}
