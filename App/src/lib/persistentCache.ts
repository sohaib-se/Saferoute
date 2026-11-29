/**
 * persistentCache.ts
 * AsyncStorage-backed warm-start cache.
 * Survives app restarts so screens show data instantly on cold open
 * while a background network refresh runs in parallel.
 *
 * Keys are namespaced with '@sr_cache_' to avoid collisions with
 * other AsyncStorage entries (e.g. the session key).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const NS = '@sr_cache_';

interface PersistentEntry<T> {
  data: T;
  ts: number; // Unix timestamp in ms when the entry was written
}

/**
 * Write a value to AsyncStorage.
 */
export const writePersistentCache = async (key: string, data: any): Promise<void> => {
  try {
    const entry: PersistentEntry<any> = { data, ts: Date.now() };
    await AsyncStorage.setItem(`${NS}${key}`, JSON.stringify(entry));
  } catch {
    // Non-fatal — cache write failures are silently ignored
  }
};

/**
 * Read a value from AsyncStorage.
 * Returns null if missing or older than maxAgeMs.
 */
export const readPersistentCache = async <T>(key: string, maxAgeMs: number): Promise<T | null> => {
  try {
    const raw = await AsyncStorage.getItem(`${NS}${key}`);
    if (!raw) return null;
    const entry: PersistentEntry<T> = JSON.parse(raw);
    if (Date.now() - entry.ts > maxAgeMs) return null;
    return entry.data;
  } catch {
    return null;
  }
};

/**
 * Remove all SafeRoute cache entries from AsyncStorage.
 * Called on logout so stale data from one user never leaks to another.
 */
export const clearAllPersistentCache = async (): Promise<void> => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const cacheKeys = keys.filter((k) => k.startsWith(NS));
    if (cacheKeys.length > 0) {
      await AsyncStorage.multiRemove(cacheKeys);
    }
  } catch {
    // Non-fatal
  }
};
