import { NextResponse } from 'next/server';
import { getPlantIdProvider } from '@/lib/providers';
import type { IdentifyRequest } from '@/lib/types';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as IdentifyRequest;
    if (!body.imageBase64) {
      return NextResponse.json({ error: 'Falta imageBase64' }, { status: 400 });
    }
    const provider = getPlantIdProvider();
    const result = await provider.identify({
      imageBase64: body.imageBase64,
      organ: body.organ,
      lat: body.lat,
      lng: body.lng,
    });
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('[FloraCO] /api/identify error', error);
    return NextResponse.json(
      { error: error?.message || 'Error al identificar la planta' },
      { status: 500 }
    );
  }
}
