'use client';

import type { IdentificationCandidate, Plant } from '@/lib/types';
import { seedPlants } from '@/data/seed-plants';

let mobilenetModel: any = null;
let loadPromise: Promise<any> | null = null;

export async function loadOfflineModel() {
  if (mobilenetModel) return mobilenetModel;
  if (loadPromise) return loadPromise;
  loadPromise = (async () => {
    const tf = await import('@tensorflow/tfjs');
    // ensure backend is ready
    await tf.ready();
    const mobilenet = await import('@tensorflow-models/mobilenet');
    mobilenetModel = await mobilenet.load({ version: 2, alpha: 1.0 });
    return mobilenetModel;
  })();
  return loadPromise;
}

function normalize(text: string = '') {
  return String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

const FLOWER_KEYWORDS = [
  'daisy', 'orchid', 'rose', 'tulip', 'sunflower', 'hibiscus', 'poppy', 'marigold',
  'lavender', 'lily', 'carnation', 'iris', 'violet', 'bougainvillea', 'anthurium',
  'heliconia', 'passion', 'flower', 'blossom', 'petal', 'bell pepper' // some mislabels
];

function isFlowerish(label: string) {
  const n = normalize(label);
  return FLOWER_KEYWORDS.some((k) => n.includes(k));
}

function scoreLocalByLabel(label: string): { plant: Plant; score: number; reason: string }[] {
  const n = normalize(label);
  const words = n.split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  const scored: { plant: Plant; score: number; reason: string }[] = [];

  for (const plant of seedPlants) {
    let score = 0;
    const reasons: string[] = [];
    const hay = normalize([plant.scientificName, ...plant.commonNames, ...plant.regionalSynonyms, plant.family, plant.habit, ...plant.keyTraits].join(' '));

    for (const w of words) {
      if (hay.includes(w)) { score += 0.18; reasons.push(`coincide "${w}"`); }
    }
    // flower family boosts
    if (n.includes('orchid') && plant.family === 'Orchidaceae') { score += 0.45; reasons.push('orquídea'); }
    if ((n.includes('daisy') || n.includes('sunflower')) && plant.family === 'Asteraceae') { score += 0.35; reasons.push('asterácea'); }
    if (n.includes('anthurium') && plant.slug === 'anturio') { score += 0.7; reasons.push('anturio'); }
    if (n.includes('heliconia') && plant.slug.includes('heliconia')) { score += 0.7; reasons.push('heliconia'); }
    if ((n.includes('bell') || n.includes('trumpet')) && plant.slug === 'borrachero') { score += 0.2; reasons.push('forma trompeta'); }

    // small base for local catalog presence (flowers-only Colombia)
    score += 0.05;
    if (score > 0.06) scored.push({ plant, score: Math.min(0.95, score), reason: reasons.join(', ') || 'catálogo local de flores' });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 5);
}

export async function classifyOffline(imageEl: HTMLImageElement): Promise<{
  candidates: IdentificationCandidate[];
  rawLabels: { label: string; prob: number }[];
  flowerDetected: boolean;
}> {
  const model = await loadOfflineModel();
  const predictions = await model.classify(imageEl, 5);
  const rawLabels = (predictions || []).map((p: any) => ({
    label: String(p?.className || p?.label || p?.displayName || 'desconocido'),
    prob: Number(p?.probability ?? p?.score ?? 0),
  }));
  const flowerDetected = rawLabels.some((r: { label: string; prob: number }) => isFlowerish(r.label));

  // Map predictions to local Colombian flower catalog
  const merged = new Map<string, IdentificationCandidate>();
  for (const pred of rawLabels) {
    const matches = scoreLocalByLabel(pred.className);
    for (let i = 0; i < matches.length; i++) {
      const m = matches[i];
      const existing = merged.get(m.plant.id);
      const score = Math.min(0.92, m.score * (0.6 + pred.probability));
      if (!existing || score > existing.score) {
        merged.set(m.plant.id, {
          plant: m.plant,
          scientificName: m.plant.scientificName,
          commonName: m.plant.commonNames[0],
          score: Number(score.toFixed(2)),
          source: 'seed',
          images: [{ url: m.plant.imageUrl, organ: 'flor', credit: m.plant.imageCredit }],
          referenceUrl: m.plant.referenceUrl,
          notes: `Modelo local offline (TF.js/MobileNet) + catálogo Colombia. Señal: "${pred.className}". ${m.reason ? `Coincidencia: ${m.reason}.` : ''}`,
        });
      }
    }
  }

  // If nothing mapped well, still return top local flowers as visual suggestions
  let candidates = Array.from(merged.values()).sort((a, b) => b.score - a.score).slice(0, 5);
  if (candidates.length === 0) {
    candidates = seedPlants.slice(0, 5).map((p, i) => ({
      plant: p,
      scientificName: p.scientificName,
      commonName: p.commonNames[0],
      score: Number((0.2 - i * 0.02).toFixed(2)),
      source: 'seed' as const,
      images: [{ url: p.imageUrl, organ: 'flor' as const, credit: p.imageCredit }],
      referenceUrl: p.referenceUrl,
      notes: 'Sin coincidencia fuerte del modelo local. Mostrando flores del catálogo local para comparación.',
    }));
  }

  return { candidates, rawLabels, flowerDetected };
}

export function shouldFallbackToExternal(candidates: IdentificationCandidate[]) {
  const top = candidates[0];
  if (!top) return true;
  return top.score < 0.35; // umbral: si el modelo local no está seguro, usar externo
}
