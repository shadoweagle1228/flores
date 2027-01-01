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

export class PlantNetProvider implements PlantIdProvider {
  name = 'plantnet';
  private apiKey: string;
  private project: string;

  constructor(apiKey: string, project = 'all') {
    this.apiKey = apiKey;
    this.project = project;
  }

  async identify(req: IdentifyRequest): Promise<IdentifyResponse> {
    if (!this.apiKey) {
      throw new Error('PLANTNET_API_KEY no configurada');
    }
    if (!req.imageBase64) {
      return { provider: this.name, candidates: [], warnings: ['No se recibió imagen.'], usedMock: false };
    }

    // PlantNet expects multipart/form-data with images and organs.
    const blob = await fetch(req.imageBase64).then((r) => r.blob());
    const form = new FormData();
    form.append('images', blob, 'photo.jpg');
    const organMap: Record<string, string> = { flor: 'flower', hoja: 'leaf', fruto: 'fruit', corteza: 'bark', habito: 'auto', habit: 'auto' };
    const organ = organMap[req.organ || ''] || req.organ || 'flower';
    form.append('organs', organ);

    const url = `https://my-api.plantnet.org/v2/identify/${encodeURIComponent(this.project)}?api-key=${encodeURIComponent(this.apiKey)}&lang=es`;
    const res = await fetch(url, { method: 'POST', body: form });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`PlantNet error ${res.status}: ${text.slice(0, 200)}`);
    }
    const data = await res.json();
    const results = (data.results || []).slice(0, 5);
    const candidates: IdentificationCandidate[] = await Promise.all(results.map(async (r: any) => {
      const scientificName = r.species?.scientificNameWithoutAuthor || r.species?.scientificName || 'Desconocido';
      const seed = matchSeed(scientificName);
      let images = (r.images || []).slice(0, 4).map((img: any) => ({
        url: img.url?.m || img.url?.s || img.url?.o || img.url?.l || (typeof img.url === 'string' ? img.url : ''),
        organ: img.organ,
        credit: img.author,
      })).filter((img: any) => !!img.url);

      // Fallback: if PlantNet gave no images, try iNaturalist taxon photo
      if (images.length === 0) {
        try {
          const q = encodeURIComponent(scientificName);
          const ir = await fetch(`https://api.inaturalist.org/v1/taxa?q=${q}&per_page=1&locale=es`);
          if (ir.ok) {
            const idata = await ir.json();
            const taxon = idata?.results?.[0];
            const photo = taxon?.default_photo;
            const url = photo?.medium_url || photo?.url;
            if (url) images = [{ url, organ: 'flor', credit: photo?.attribution || 'iNaturalist' }];
          }
        } catch { /* ignore */ }
      }

      return {
        plant: seed,
        scientificName,
        commonName: r.species?.commonNames?.[0] || seed?.commonNames[0],
        score: Number(r.score || 0),
        source: 'plantnet' as const,
        images,
        referenceUrl: seed?.referenceUrl || (r.gbif?.id ? `https://www.gbif.org/species/${r.gbif?.id}` : `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(scientificName + ' flor')}`),
        notes: seed ? undefined : 'Especie no encontrada en la base semilla local; verifica con referencias.',
      };
    }));

    return {
      provider: this.name,
      candidates,
      warnings: ['Verifica la identificación con un experto antes de tomar decisiones. La confianza no es certeza.'],
      usedMock: false,
    };
  }
}
