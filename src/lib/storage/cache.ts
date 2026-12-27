import { dbGet, dbPut } from './db';

interface CacheEntry<T> {
  key: string;
  value: T;
  ts: number;
  ttlMs: number;
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const entry = await dbGet<CacheEntry<T>>('cache', key);
    if (!entry) return null;
    if (Date.now() - entry.ts > entry.ttlMs) return null;
    return entry.value;
  } catch {
    return null;
  }
}

export async function cacheSet<T>(key: string, value: T, ttlMs = 1000 * 60 * 30): Promise<void> {
  try {
    const entry: CacheEntry<T> = { key, value, ts: Date.now(), ttlMs };
    await dbPut('cache', entry);
  } catch {
    // ignore cache errors
  }
}
