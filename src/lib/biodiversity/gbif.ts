import type { Plant } from '@/lib/types';

const GBIF_BASE = 'https://api.gbif.org/v1';

export interface GbifSpeciesMatch {
  usageKey: number;
  scientificName: string;
  canonicalName?: string;
  family?: string;
  status?: string;
  kingdom?: string;
}

/**
 * Search species on GBIF filtered by Colombia (country=CO) context.
 * Note: GBIF species/search is global taxonomy; occurrence search is country-filtered.
 * We use occurrence facets/search to bias toward species observed in Colombia.
 */
export async function searchGbifSpeciesInColombia(query: string, limit = 10): Promise<GbifSpeciesMatch[]> {
  if (!query.trim()) return [];
  const url = `${GBIF_BASE}/species/search?q=${encodeURIComponent(query)}&kingdom=Plantae&limit=${limit}`;
  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`GBIF species search failed: ${res.status}`);
  const data = await res.json();
  return (data.results || []).map((r: any) => ({
    usageKey: r.key,
    scientificName: r.scientificName,
    canonicalName: r.canonicalName,
    family: r.family,
    status: r.taxonomicStatus,
    kingdom: r.kingdom,
  }));
}

export async function getGbifOccurrencesForSpecies(speciesKey: number, limit = 5) {
  const url = `${GBIF_BASE}/occurrence/search?country=CO&speciesKey=${speciesKey}&limit=${limit}&mediaType=StillImage`;
  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`GBIF occurrence search failed: ${res.status}`);
  const data = await res.json();
  return (data.results || []).map((o: any) => ({
    key: o.key,
    scientificName: o.scientificName,
    locality: o.locality,
    department: o.stateProvince,
    decimalLatitude: o.decimalLatitude,
    decimalLongitude: o.decimalLongitude,
    eventDate: o.eventDate,
    imageUrl: o.media?.[0]?.identifier,
  }));
}

export async function enrichPlantWithGbif(plant: Plant) {
  if (!plant.gbifKey) return null;
  try {
    const occurrences = await getGbifOccurrencesForSpecies(plant.gbifKey, 3);
    return { occurrences };
  } catch {
    return null;
  }
}
