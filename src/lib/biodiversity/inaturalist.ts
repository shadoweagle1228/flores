const INAT_BASE = 'https://api.inaturalist.org/v1';

export interface INatTaxon {
  id: number;
  name: string;
  preferred_common_name?: string;
  default_photo?: { medium_url?: string; attribution?: string };
  wikipedia_url?: string;
  observations_count?: number;
}

/**
 * Search taxa on iNaturalist, biased to Plantae and place_id=7196 (Colombia).
 */
export async function searchInatTaxaColombia(query: string, limit = 10): Promise<INatTaxon[]> {
  if (!query.trim()) return [];
  const url = `${INAT_BASE}/taxa?q=${encodeURIComponent(query)}&taxon_id=47126&place_id=7196&is_active=true&per_page=${limit}`;
  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`iNaturalist taxa search failed: ${res.status}`);
  const data = await res.json();
  return (data.results || []).map((t: any) => ({
    id: t.id,
    name: t.name,
    preferred_common_name: t.preferred_common_name,
    default_photo: t.default_photo ? { medium_url: t.default_photo.medium_url, attribution: t.default_photo.attribution } : undefined,
    wikipedia_url: t.wikipedia_url,
    observations_count: t.observations_count,
  }));
}

export async function getInatObservationsForTaxon(taxonId: number, limit = 5) {
  const url = `${INAT_BASE}/observations?taxon_id=${taxonId}&place_id=7196&per_page=${limit}&order=desc&order_by=observed_on&photos=true`;
  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`iNaturalist observations failed: ${res.status}`);
  const data = await res.json();
  return (data.results || []).map((o: any) => ({
    id: o.id,
    observedOn: o.observed_on,
    placeGuess: o.place_guess,
    qualityGrade: o.quality_grade,
    imageUrl: o.photos?.[0]?.url?.replace('square', 'medium'),
    uri: o.uri,
  }));
}
