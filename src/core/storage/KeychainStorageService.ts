import * as Keychain from 'react-native-keychain';
import {ISecureStorageService} from './IStorageService';
import {CacheException} from '../error/AppException';

/**
 * KeychainStorageService — ISecureStorageService implementation using react-native-keychain.
 *
 * Stores sensitive data in iOS Keychain / Android Keystore.
 * react-native-keychain stores username/password pairs; we use the key as
 * the "service" identifier and the value as the "password" field.
 */
export class KeychainStorageService implements ISecureStorageService {
  async get(key: string): Promise<string | null> {
    try {
      const result = await Keychain.getGenericPassword({service: key});
      if (result === false) return null;
      return result.password;
    } catch (error) {
      throw new CacheException(`Keychain read failed for "${key}": ${String(error)}`);
    }
  }

  async set(key: string, value: string): Promise<void> {
    try {
      await Keychain.setGenericPassword(key, value, {service: key});
    } catch (error) {
      throw new CacheException(`Keychain write failed for "${key}": ${String(error)}`);
    }
  }

  async remove(key: string): Promise<void> {
    try {
      await Keychain.resetGenericPassword({service: key});
    } catch (error) {
      throw new CacheException(`Keychain remove failed for "${key}": ${String(error)}`);
    }
  }

  async clear(): Promise<void> {
    // Keychain doesn't support bulk clear; individual keys must be removed
    // In production, maintain a registry of stored keys to iterate over
    await Keychain.resetGenericPassword();
  }
}
