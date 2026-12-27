import type { IdentifyRequest, IdentifyResponse } from '@/lib/types';

export interface PlantIdProvider {
  name: string;
  identify(req: IdentifyRequest): Promise<IdentifyResponse>;
}
