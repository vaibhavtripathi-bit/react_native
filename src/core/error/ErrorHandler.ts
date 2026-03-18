import {
  AppException,
  NetworkException,
  ServerException,
  TimeoutException,
  CacheException,
  ParseException,
  AuthException,
} from './AppException';
import {
  Failure,
  NetworkFailure,
  ServerFailure,
  TimeoutFailure,
  CacheFailure,
  ParseFailure,
  AuthFailure,
  UnknownFailure,
} from './Failures';

/**
 * ErrorHandler — converts raw exceptions into typed Failure objects.
 *
 * Repositories call mapExceptionToFailure() in their catch blocks.
 * This is the single translation point between the data layer (exceptions)
 * and the domain layer (failures).
 */
export function mapExceptionToFailure(error: unknown): Failure {
  if (error instanceof AuthException) {
    return new AuthFailure(error.message);
  }
  if (error instanceof NetworkException) {
    return new NetworkFailure(error.message);
  }
  if (error instanceof TimeoutException) {
    return new TimeoutFailure(error.message);
  }
  if (error instanceof ServerException) {
    return new ServerFailure(error.message, error.statusCode);
  }
  if (error instanceof CacheException) {
    return new CacheFailure(error.message);
  }
  if (error instanceof ParseException) {
    return new ParseFailure(error.message);
  }
  if (error instanceof AppException) {
    return new UnknownFailure(error.message, error);
  }
  if (error instanceof Error) {
    return new UnknownFailure(error.message, error);
  }
  return new UnknownFailure('An unexpected error occurred.', error);
}

/**
 * Returns a user-friendly message for a given Failure.
 * Used by the UI layer to display error messages.
 */
export function getUserFriendlyMessage(failure: Failure): string {
  return failure.message;
}
