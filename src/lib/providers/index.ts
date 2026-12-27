import type { PlantIdProvider } from './plantIdProvider';
import { MockPlantIdProvider } from './mockProvider';
import { PlantNetProvider } from './plantNetProvider';
import { INaturalistProvider } from './inaturalistProvider';

export function getPlantIdProvider(): PlantIdProvider {
  const provider = (process.env.PLANT_ID_PROVIDER || 'mock').toLowerCase();
  if (provider === 'plantnet') {
    const key = process.env.PLANTNET_API_KEY;
    if (key) return new PlantNetProvider(key, process.env.PLANTNET_PROJECT || 'all');
    console.warn('[FloraCO] PLANTNET_API_KEY missing, falling back to mock provider');
    return new MockPlantIdProvider();
  }
  if (provider === 'inaturalist') {
    return new INaturalistProvider(process.env.INATURALIST_TOKEN);
  }
  return new MockPlantIdProvider();
}

export type { PlantIdProvider };
