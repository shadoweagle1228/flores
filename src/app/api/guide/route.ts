import { NextResponse } from 'next/server';
import { seedPlants } from '@/data/seed-plants';
import { matchPlantsByGuide } from '@/lib/utils';
import type { GuideAnswers } from '@/lib/types';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const answers = (await request.json()) as GuideAnswers;
    const matches = matchPlantsByGuide(seedPlants, answers).slice(0, 8);
    return NextResponse.json({
      total: matches.length,
      matches,
      note: 'Coincidencias calculadas contra el catálogo semilla local.',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Error en la guía' }, { status: 500 });
  }
}
