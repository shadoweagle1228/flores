import { NextResponse } from 'next/server';
import { seedPlants } from '@/data/seed-plants';
import { searchPlants } from '@/lib/utils';
import type { RegionCO, ConservationStatus } from '@/lib/types';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';
  const region = (searchParams.get('region') || '') as RegionCO | '';
  const native = searchParams.get('native') || 'all';
  const conservation = (searchParams.get('conservation') || '') as ConservationStatus | '';

  let items = [...seedPlants];

  if (q) items = searchPlants(items, q);
  if (region) items = items.filter((p) => p.regions.includes(region));
  if (conservation) items = items.filter((p) => p.conservationStatus === conservation);
  if (native === 'native') items = items.filter((p) => p.native);
  if (native === 'endemic') items = items.filter((p) => p.endemic);
  if (native === 'introduced') items = items.filter((p) => !p.native);

  return NextResponse.json({
    total: items.length,
    items,
    source: 'seed',
    note: 'Catálogo semilla local. Conecta GBIF/iNaturalist para ampliar resultados.',
  });
}
