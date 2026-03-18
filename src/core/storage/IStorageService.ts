/**
 * IStorageService — abstraction for key-value local storage.
 *
 * Used for non-sensitive data: cached API responses, user preferences, etc.
 * Concrete implementation: AsyncStorageService (uses @react-native-async-storage/async-storage).
 *
 * All methods are async to accommodate both sync (MMKV) and async (AsyncStorage) backends.
 */
export interface IStorageService {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  clear(): Promise<void>;
  getAllKeys(): Promise<string[]>;
}

/**
 * ISecureStorageService — abstraction for sensitive key-value storage.
 *
 * Used for: auth tokens, API keys, PII.
 * Concrete implementation: KeychainStorageService (uses react-native-keychain).
 */
export interface ISecureStorageService {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
  clear(): Promise<void>;
}
