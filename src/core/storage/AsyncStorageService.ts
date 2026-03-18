import AsyncStorage from '@react-native-async-storage/async-storage';
import {IStorageService} from './IStorageService';
import {CacheException} from '../error/AppException';

/**
 * AsyncStorageService — IStorageService implementation using AsyncStorage.
 *
 * All values are JSON-serialized. Errors are wrapped in CacheException
 * so the repository layer can convert them to CacheFailure.
 *
 * For high-frequency reads (e.g., cart state), consider swapping this
 * with MmkvStorageService (react-native-mmkv) — same interface, faster.
 */
export class AsyncStorageService implements IStorageService {
  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(key);
      if (raw === null) return null;
      return JSON.parse(raw) as T;
    } catch (error) {
      throw new CacheException(`Failed to read key "${key}": ${String(error)}`);
    }
  }

  async set<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      throw new CacheException(`Failed to write key "${key}": ${String(error)}`);
    }
  }

  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      throw new CacheException(`Failed to remove key "${key}": ${String(error)}`);
    }
  }

  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      throw new CacheException(`Failed to clear storage: ${String(error)}`);
    }
  }

  async getAllKeys(): Promise<string[]> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      return [...keys];
    } catch (error) {
      throw new CacheException(`Failed to get all keys: ${String(error)}`);
    }
  }
}
