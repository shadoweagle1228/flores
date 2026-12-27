'use client';

import { useEffect, useState } from 'react';
import { cacheGet, cacheSet } from '@/lib/storage/cache';

/**
 * Simple client-side cache hook. Fetches JSON from URL and caches it in IndexedDB.
 * Falls back to cached value when offline or on fetch error.
 */
export function useOfflineCache<T>(key: string, url: string | null, ttlMs = 1000 * 60 * 30) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(!!url);
  const [error, setError] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!url) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as T;
        if (cancelled) return;
        setData(json);
        setFromCache(false);
        cacheSet(key, json, ttlMs).catch(() => {});
      } catch (e: any) {
        const cached = await cacheGet<T>(key);
        if (cancelled) return;
        if (cached) {
          setData(cached);
          setFromCache(true);
        } else {
          setError(e?.message || 'Error cargando datos');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [key, url, ttlMs]);

  return { data, loading, error, fromCache };
}
