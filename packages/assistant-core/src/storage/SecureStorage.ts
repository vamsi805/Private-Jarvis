import { MMKV } from 'react-native-mmkv';

const storage = new MMKV({
  id: 'private-jarvis-storage',
  encryptionKey: 'your-32-char-encryption-key-here',
});

export class SecureStorage {
  static set(key: string, value: any): void {
    storage.set(key, JSON.stringify(value));
  }
  
  static get<T>(key: string, defaultValue?: T): T | undefined {
    const value = storage.getString(key);
    if (!value) return defaultValue;
    try {
      return JSON.parse(value) as T;
    } catch {
      return defaultValue;
    }
  }
  
  static delete(key: string): void {
    storage.delete(key);
  }
  
  static clear(): void {
    storage.clearAll();
  }
  
  static getAllKeys(): string[] {
    return storage.getAllKeys();
  }
}

export const STORAGE_KEYS = {
  CONVERSATIONS: 'conversations',
  MEMORIES: 'memories',
  PREFERENCES: 'preferences',
  TOOL_RECEIPTS: 'tool_receipts',
  SETTINGS: 'settings',
  PERMISSIONS: 'permissions',
} as const;
