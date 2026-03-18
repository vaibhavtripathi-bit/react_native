import {Failure} from './Failures';

/**
 * Result<T> — a discriminated union representing either success or failure.
 *
 * Inspired by Rust's Result<T, E> and Kotlin's sealed classes.
 * All repository and use case methods return Result<T> instead of throwing.
 *
 * Usage:
 *   const result = await getRestaurantsUseCase.execute(params);
 *   if (result.isSuccess()) {
 *     console.log(result.getValue());
 *   } else {
 *     console.error(result.getFailure());
 *   }
 */

export type Result<T> = Success<T> | Failure_<T>;

class Success<T> {
  readonly _tag = 'success' as const;
  constructor(private readonly value: T) {}

  isSuccess(): this is Success<T> {
    return true;
  }

  isFailure(): this is Failure_<T> {
    return false;
  }

  getValue(): T {
    return this.value;
  }

  getFailure(): never {
    throw new Error('Cannot call getFailure() on a Success result.');
  }

  map<U>(fn: (value: T) => U): Result<U> {
    return ok(fn(this.value));
  }

  flatMap<U>(fn: (value: T) => Result<U>): Result<U> {
    return fn(this.value);
  }
}

class Failure_<T> {
  readonly _tag = 'failure' as const;
  constructor(private readonly failure: Failure) {}

  isSuccess(): this is Success<T> {
    return false;
  }

  isFailure(): this is Failure_<T> {
    return true;
  }

  getValue(): never {
    throw new Error('Cannot call getValue() on a Failure result.');
  }

  getFailure(): Failure {
    return this.failure;
  }

  map<U>(_fn: (value: T) => U): Result<U> {
    return fail<U>(this.failure);
  }

  flatMap<U>(_fn: (value: T) => Result<U>): Result<U> {
    return fail<U>(this.failure);
  }
}

/** Create a successful Result */
export function ok<T>(value: T): Result<T> {
  return new Success(value);
}

/** Create a failed Result */
export function fail<T>(failure: Failure): Result<T> {
  return new Failure_(failure);
}

/** Type guard for success */
export function isOk<T>(result: Result<T>): result is Success<T> {
  return result._tag === 'success';
}

/** Type guard for failure */
export function isFail<T>(result: Result<T>): result is Failure_<T> {
  return result._tag === 'failure';
}
