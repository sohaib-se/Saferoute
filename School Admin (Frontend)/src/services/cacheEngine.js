/**
 * cacheEngine.js
 * Two-tier cache (In-Memory + localStorage) with in-flight request deduplication.
 * Ensures instant navigation (< 10ms) across School Admin screens without
 * hitting the database repeatedly.
 */

const memoryStore = new Map();
const inFlightPromises = new Map();
const NS = '@sr_admin_cache_';

/**
 * Retrieve a cached value if present and within its TTL.
 * Checks fast memory first, then checks localStorage for warm-start.
 */
export const getCache = (key, ttlMs = 3 * 60 * 1000) => {
  const mem = memoryStore.get(key);
  if (mem && Date.now() - mem.timestamp < ttlMs) {
    return mem.data;
  }

  // Check localStorage for warm-start
  try {
    const raw = localStorage.getItem(`${NS}${key}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Date.now() - parsed.timestamp < ttlMs) {
        memoryStore.set(key, { data: parsed.data, timestamp: parsed.timestamp });
        return parsed.data;
      }
    }
  } catch {
    // Ignore localStorage parse errors
  }

  return null;
};

/**
 * Store data into memory and optionally localStorage.
 */
export const setCache = (key, data, persist = true) => {
  const entry = { data, timestamp: Date.now() };
  memoryStore.set(key, entry);
  if (persist) {
    try {
      localStorage.setItem(`${NS}${key}`, JSON.stringify(entry));
    } catch {
      // Non-fatal if storage quota is exceeded
    }
  }
};

/**
 * Invalidate a specific cache entry from memory and localStorage.
 */
export const invalidateCache = (key) => {
  memoryStore.delete(key);
  inFlightPromises.delete(key);
  try {
    localStorage.removeItem(`${NS}${key}`);
  } catch {
    // Non-fatal
  }
};

/**
 * Completely wipe all admin memory and localStorage caches.
 * Invoked on logout or school session switch.
 */
export const clearAllAdminCaches = () => {
  memoryStore.clear();
  inFlightPromises.clear();
  try {
    const keys = Object.keys(localStorage);
    keys.forEach((k) => {
      if (k.startsWith(NS)) {
        localStorage.removeItem(k);
      }
    });
  } catch {
    // Non-fatal
  }
};

/**
 * High-level caching wrapper:
 * 1. Returns cached value if valid (0ms latency).
 * 2. Deduplicates concurrent in-flight requests.
 * 3. Fetches fresh data, caches it, and returns it.
 */
export const fetchWithCache = async (key, fetcherFn, options = {}) => {
  const {
    memoryTtl = 3 * 60 * 1000,
    persist = true,
    forceRefresh = false,
  } = options;

  if (!forceRefresh) {
    const cached = getCache(key, memoryTtl);
    if (cached !== null) {
      return cached;
    }
  }

  // Request deduplication for simultaneous calls
  if (!forceRefresh && inFlightPromises.has(key)) {
    return inFlightPromises.get(key);
  }

  const promise = (async () => {
    try {
      const freshData = await fetcherFn();
      setCache(key, freshData, persist);
      return freshData;
    } finally {
      inFlightPromises.delete(key);
    }
  })();

  inFlightPromises.set(key, promise);
  return promise;
};
