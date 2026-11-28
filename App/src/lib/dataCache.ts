/**
 * dataCache.ts
 * Lightweight in-memory TTL cache for Supabase data.
 * Entries are keyed by string and expire after a configurable TTL.
 * The store lives for the lifetime of the JS process (cleared on full app restart).
 */

interface CacheEntry<T> {
  data: T;
  fetchedAt: number; // Unix timestamp in ms
}

// Module-level store — shared across all imports
const store: Record<string, CacheEntry<any>> = {};

/**
 * Write a value into the cache for the given key.
 */
export const setCache = <T>(key: string, data: T): void => {
  store[key] = { data, fetchedAt: Date.now() };
};

/**
 * Read a cached value.
 * Returns null if the key is missing or the entry is older than maxAgeMs.
 */
export const getCache = <T>(key: string, maxAgeMs: number): T | null => {
  const entry = store[key];
  if (!entry) return null;
  if (Date.now() - entry.fetchedAt > maxAgeMs) {
    delete store[key];
    return null;
  }
  return entry.data as T;
};

/**
 * Invalidate one key (or all keys when called with no argument).
 */
export const invalidateCache = (key?: string): void => {
  if (key) {
    delete store[key];
  } else {
    Object.keys(store).forEach((k) => delete store[k]);
  }
};
