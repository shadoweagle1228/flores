import type { Sighting } from '@/lib/types';
import { dbGetAll, dbPut, dbDelete, dbGet } from './db';

export async function listSightings(): Promise<Sighting[]> {
  const items = await dbGetAll<Sighting>('sightings');
  return items.sort((a, b) => (b.observedAt || b.createdAt).localeCompare(a.observedAt || a.createdAt));
}

export async function getSighting(id: string): Promise<Sighting | undefined> {
  return dbGet<Sighting>('sightings', id);
}

export async function saveSighting(sighting: Sighting): Promise<void> {
  await dbPut('sightings', sighting);
}

export async function removeSighting(id: string): Promise<void> {
  await dbDelete('sightings', id);
}
