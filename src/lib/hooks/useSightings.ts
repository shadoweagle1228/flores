'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Sighting } from '@/lib/types';
import { listSightings, removeSighting, saveSighting } from '@/lib/storage/sightings';

export function useSightings() {
  const [sightings, setSightings] = useState<Sighting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const items = await listSightings();
      setSightings(items);
    } catch (e: any) {
      setError(e?.message || 'No se pudo cargar la bitácora');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const upsert = useCallback(async (sighting: Sighting) => {
    await saveSighting(sighting);
    await refresh();
  }, [refresh]);

  const remove = useCallback(async (id: string) => {
    await removeSighting(id);
    await refresh();
  }, [refresh]);

  return { sightings, loading, error, refresh, upsert, remove };
}
