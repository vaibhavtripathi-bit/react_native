/**
 * ServiceLocator — a lightweight, type-safe dependency injection container.
 *
 * Why not a third-party DI library?
 * React Native's Metro bundler can struggle with decorator-based DI (like InversifyJS).
 * This hand-rolled locator is zero-dependency, fully typed, and easy to mock in tests.
 *
 * Pattern: Service Locator (simplified IoC container)
 * - register<T>(token, factory) — lazy factory registration
 * - registerSingleton<T>(token, instance) — eager singleton registration
 * - resolve<T>(token) — retrieve instance, creating it on first access
 * - reset() — clear all registrations (used in tests)
 */

type Factory<T> = () => T;

interface Registration<T> {
  factory: Factory<T>;
  singleton: boolean;
  instance?: T;
}

class ServiceLocator {
  private readonly registry = new Map<string, Registration<unknown>>();

  /**
   * Register a lazy singleton. The factory is called once on first resolve.
   */
  register<T>(token: string, factory: Factory<T>): void {
    this.registry.set(token, {factory: factory as Factory<unknown>, singleton: true});
  }

  /**
   * Register a pre-created singleton instance directly.
   */
  registerSingleton<T>(token: string, instance: T): void {
    this.registry.set(token, {
      factory: () => instance as unknown,
      singleton: true,
      instance: instance as unknown,
    });
  }

  /**
   * Register a transient (new instance per resolve).
   */
  registerTransient<T>(token: string, factory: Factory<T>): void {
    this.registry.set(token, {factory: factory as Factory<unknown>, singleton: false});
  }

  /**
   * Resolve a registered dependency by token.
   * Throws a descriptive error if the token is not registered — fail fast.
   */
  resolve<T>(token: string): T {
    const registration = this.registry.get(token);
    if (!registration) {
      throw new Error(
        `[ServiceLocator] No registration found for token: "${token}". ` +
          'Did you forget to call register() in InjectionContainer?',
      );
    }

    if (registration.singleton) {
      if (registration.instance === undefined) {
        registration.instance = registration.factory();
      }
      return registration.instance as T;
    }

    return registration.factory() as T;
  }

  isRegistered(token: string): boolean {
    return this.registry.has(token);
  }

  /**
   * Clears all registrations. Used in unit tests to reset state between tests.
   */
  reset(): void {
    this.registry.clear();
  }
}

export const serviceLocator = new ServiceLocator();
