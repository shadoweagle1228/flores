import type { IdentifyRequest, IdentifyResponse, IdentificationCandidate } from '@/lib/types';
import type { PlantIdProvider } from './plantIdProvider';
import { seedPlants } from '@/data/seed-plants';

function matchSeed(scientificName: string) {
  const norm = (scientificName || '').toLowerCase();
  return seedPlants.find((p) => {
    const sci = (p.scientificName || '').toLowerCase();
    if (sci && (norm.includes(sci) || sci.includes(norm))) return true;
    return (p.regionalSynonyms || []).some((s) => {
      const n = s.toLowerCase();
      return n && (norm.includes(n) || n.includes(norm));
    });
  }) || null;
}

export class INaturalistProvider implements PlantIdProvider {
  name = 'inaturalist';
  private token?: string;

  constructor(token?: string) {
    this.token = token;
  }

  async identify(req: IdentifyRequest): Promise<IdentifyResponse> {
    if (!req.imageBase64) {
      return { provider: this.name, candidates: [], warnings: ['No se recibió imagen.'], usedMock: false };
    }
    const blob = await fetch(req.imageBase64).then((r) => r.blob());
    const form = new FormData();
    form.append('image', blob, 'photo.jpg');
    // hint: plants kingdom (Plantae) taxon_id 47126
    form.append('taxon_id', '47126');

    const headers: Record<string, string> = {};
    if (this.token) headers['Authorization'] = `Bearer ${this.token}`;

    const res = await fetch('https://api.inaturalist.org/v1/computercv/score_image', {
      method: 'POST',
      body: form,
      headers,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`iNaturalist CV error ${res.status}: ${text.slice(0, 200)}`);
    }
    const data = await res.json();
    const results = (data.results || []).slice(0, 5);
    const candidates: IdentificationCandidate[] = results.map((r: any) => {
      const taxon = r.taxon || {};
      const scientificName = taxon.name || 'Desconocido';
      const seed = matchSeed(scientificName);
      return {
        plant: seed,
        scientificName,
        commonName: taxon.preferred_common_name || seed?.commonNames[0],
        score: Number(r.vision_score ?? r.combined_score ?? 0),
        source: 'inaturalist' as const,
        images: (taxon.default_photo ? [{ url: taxon.default_photo.medium_url || taxon.default_photo.url || taxon.default_photo.square_url, credit: taxon.default_photo.attribution }] : []).filter((img: any) => !!img.url),
        referenceUrl: taxon.id ? `https://www.inaturalist.org/taxa/${taxon.id}` : seed?.referenceUrl,
        notes: seed ? undefined : 'Especie no encontrada en la base semilla local; verifica con referencias.',
      };
    });

    return {
      provider: this.name,
      candidates,
      warnings: ['Resultado del modelo de visión de iNaturalist. Confirma con guías locales y observación de campo.'],
      usedMock: false,
    };
  }
}
