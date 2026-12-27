import type { GuideAnswers, GuideMatch, Plant } from './types';

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function formatPercent(score: number): string {
  return `${Math.round(score * 100)}%`;
}

export function confidenceLabel(score: number): string {
  if (score >= 0.75) return 'Alta';
  if (score >= 0.45) return 'Media';
  return 'Baja';
}

export function confidenceTone(score: number): 'green' | 'amber' | 'red' {
  if (score >= 0.75) return 'green';
  if (score >= 0.45) return 'amber';
  return 'red';
}

export function matchPlantsByGuide(plants: Plant[], answers: GuideAnswers): GuideMatch[] {
  const hasAny = Object.values(answers).some(Boolean);
  if (!hasAny) return plants.map((p) => ({ plant: p, score: 0, reasons: [] }));

  const matches: GuideMatch[] = plants.map((plant) => {
    let score = 0;
    const reasons: string[] = [];

    if (answers.habit) {
      if (plant.habit === answers.habit) {
        score += 30;
        reasons.push(`Porte: ${plant.habit}`);
      } else {
        score -= 5;
      }
    }

    if (answers.leafShape) {
      if (plant.leafShape === answers.leafShape) {
        score += 25;
        reasons.push(`Hoja ${plant.leafShape}`);
      } else {
        score -= 3;
      }
    }

    if (answers.flowerColor) {
      if (plant.flowerColorsNormalized.includes(answers.flowerColor as any)) {
        score += 25;
        reasons.push(`Flor/color: ${answers.flowerColor}`);
      } else {
        score -= 3;
      }
    }

    if (answers.region) {
      if (plant.regions.includes(answers.region as any)) {
        score += 15;
        reasons.push(`Región ${answers.region}`);
      } else {
        score -= 10;
      }
    }

    if (answers.elevationBand) {
      const [min, max] = answers.elevationBand.split('-').map(Number);
      const overlaps = plant.elevationMaxM >= min && plant.elevationMinM <= max;
      if (overlaps) {
        score += 15;
        reasons.push(`Elevación ${answers.elevationBand} m`);
      } else {
        score -= 8;
      }
    }

    // normalize to 0-100 based on max possible for selected criteria
    return { plant, score: Math.max(0, Math.min(100, score)), reasons };
  });

  return matches
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score || a.plant.commonNames[0].localeCompare(b.plant.commonNames[0]));
}

export function searchPlants(plants: Plant[], q: string): Plant[] {
  const term = q.trim().toLowerCase();
  if (!term) return plants;
  return plants.filter((p) => {
    const hay = [
      p.scientificName,
      p.family,
      ...p.commonNames,
      ...p.regionalSynonyms,
      ...p.regions,
      ...p.departments,
      p.habit,
      p.description,
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(term);
  });
}

export function unique<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}

export function formatDateISO(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
