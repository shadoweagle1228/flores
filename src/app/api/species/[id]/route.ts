import { NextResponse } from 'next/server';
import { seedPlants } from '@/data/seed-plants';
import { enrichPlantWithGbif } from '@/lib/biodiversity/gbif';
import { getInatObservationsForTaxon } from '@/lib/biodiversity/inaturalist';

export const runtime = 'nodejs';

interface Ctx { params: { id: string } }

export async function GET(_request: Request, { params }: Ctx) {
  const id = params.id;
  const plant = seedPlants.find((p) => p.slug === id || p.id === id);
  if (!plant) {
    return NextResponse.json({ error: 'Especie no encontrada' }, { status: 404 });
  }

  const similar = seedPlants.filter((p) => plant.similarSpeciesSlugs.includes(p.slug));

  // Best-effort enrichment (non-blocking failure)
  let gbif: any = null;
  let inatObservations: any = null;
  try {
    [gbif, inatObservations] = await Promise.all([
      enrichPlantWithGbif(plant),
      plant.inatTaxonId ? getInatObservationsForTaxon(plant.inatTaxonId, 4) : Promise.resolve(null),
    ]);
  } catch {
    // ignore enrichment errors
  }

  return NextResponse.json({
    plant,
    similar,
    enrichment: { gbif, inatObservations },
  });
}
