import type { IdentifyRequest, IdentifyResponse, IdentificationCandidate } from '@/lib/types';
import type { PlantIdProvider } from './plantIdProvider';
import { seedPlants } from '@/data/seed-plants';

function pickCandidates(organ?: string): IdentificationCandidate[] {
  // Simple demo heuristic: bias by organ/habit to make results feel contextual.
  const pool = [...seedPlants];
  const scored = pool.map((p) => {
    let score = 0.35 + Math.random() * 0.25;
    if (organ === 'flor' && p.flowerColorsNormalized.length > 0 && !p.flowerColorsNormalized.includes('inconspicua')) score += 0.2;
    if (organ === 'hoja') score += p.leafShape === 'compuesta' ? 0.15 : 0.08;
    if (organ === 'corteza' || organ === 'habito') score += p.habit === 'árbol' || p.habit === 'palma' ? 0.15 : 0.05;
    if (organ === 'fruto' && ['cacao', 'moriche', 'caracoli', 'ceiba'].includes(p.slug)) score += 0.2;
    return { plant: p, score: Math.min(0.96, score) };
  });
  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 5);
  // normalize so top feels confident but not absolute
  const max = top[0]?.score || 1;
  return top.map((item, i) => ({
    plant: item.plant,
    scientificName: item.plant.scientificName,
    commonName: item.plant.commonNames[0],
    score: Number((item.score / max * (0.88 - i * 0.08)).toFixed(2)),
    source: 'mock' as const,
    images: [
      { url: item.plant.imageUrl, organ: (organ as any) || 'habito', credit: item.plant.imageCredit },
    ],
    referenceUrl: item.plant.referenceUrl,
    notes: i === 0 ? 'Resultado demo basado en datos semilla locales.' : undefined,
  }));
}

export class MockPlantIdProvider implements PlantIdProvider {
  name = 'mock';
  async identify(req: IdentifyRequest): Promise<IdentifyResponse> {
    // Small artificial delay to feel realistic
    await new Promise((r) => setTimeout(r, 700));
    return {
      provider: this.name,
      candidates: pickCandidates(req.organ),
      warnings: [
        'Modo demo (sin API key): los resultados son ilustrativos. Configura PLANTNET_API_KEY o INATURALIST para identificación real.',
      ],
      usedMock: true,
    };
  }
}
