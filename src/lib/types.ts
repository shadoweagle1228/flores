export type RegionCO = 'Andina' | 'Amazónica' | 'Caribe' | 'Pacífica' | 'Orinoquía' | 'Insular';

export type ConservationStatus =
  | 'LC' // Least Concern
  | 'NT'
  | 'VU'
  | 'EN'
  | 'CR'
  | 'EW' // Extinct in the Wild
  | 'DD'
  | 'NE';

export type PlantPart = 'hoja' | 'flor' | 'fruto' | 'corteza' | 'habito';

export interface Plant {
  id: string;
  slug: string;
  scientificName: string;
  family: string;
  commonNames: string[]; // first is the primary Colombian name
  regionalSynonyms: string[];
  regions: RegionCO[];
  departments: string[];
  native: boolean;
  endemic: boolean;
  conservationStatus: ConservationStatus;
  elevationMinM: number;
  elevationMaxM: number;
  habit: 'árbol' | 'arbusto' | 'hierba' | 'palma' | 'epífita' | 'bejuco' | 'cactus';
  leafShape: 'simple' | 'compuesta' | 'acicular' | 'cordada' | 'lanceolada' | 'palmeada' | 'escamosa';
  flowerColor: string[];
  flowerColorsNormalized: ('amarillo' | 'blanco' | 'rojo' | 'naranja' | 'rosado' | 'morado' | 'verde' | 'azul' | 'inconspicua')[];
  keyTraits: string[];
  similarSpeciesSlugs: string[];
  description: string;
  usesNotes?: string;
  toxicOrMedicinalWarning?: string;
  imageUrl: string;
  imageCredit: string;
  referenceUrl: string;
  gbifKey?: number;
  inatTaxonId?: number;
}

export interface IdentificationCandidate {
  plant: Plant | null;
  scientificName: string;
  commonName?: string;
  score: number; // 0-1
  source: 'seed' | 'plantnet' | 'inaturalist' | 'gbif' | 'mock';
  images: { url: string; organ?: PlantPart; credit?: string }[];
  referenceUrl?: string;
  notes?: string;
}

export interface IdentifyRequest {
  imageBase64?: string;
  organ?: PlantPart;
  lat?: number;
  lng?: number;
}

export interface IdentifyResponse {
  provider: string;
  candidates: IdentificationCandidate[];
  warnings: string[];
  usedMock: boolean;
}

export interface GuideAnswers {
  habit?: Plant['habit'] | '';
  leafShape?: Plant['leafShape'] | '';
  flowerColor?: Plant['flowerColorsNormalized'][number] | '';
  region?: RegionCO | '';
  elevationBand?: '0-1000' | '1000-2000' | '2000-3000' | '3000-4500' | '';
}

export interface GuideMatch {
  plant: Plant;
  score: number; // 0-100
  reasons: string[];
}

export interface Sighting {
  id: string;
  plantId?: string;
  plantSlug?: string;
  scientificName: string;
  commonName: string;
  observerName?: string;
  observedAt: string; // ISO (cuando se observó en campo)
  photoUploadedAt?: string; // ISO (cuando se subió la foto / se identificó)
  department: string;
  municipality: string;
  locality?: string;
  latitude?: number;
  longitude?: number;
  notes?: string;
  variation?: string; // ej. "flor amarilla", "fruto verde", "hojas variegadas"
  photoDataUrl?: string;
  referenceImageUrl?: string; // foto de referencia de la especie
  confidence?: number;
  createdAt: string; // cuando se registró en la bitácora
  updatedAt: string;
}

export interface SpeciesQuery {
  q?: string;
  region?: RegionCO | '';
  native?: 'all' | 'native' | 'endemic' | 'introduced';
  conservation?: ConservationStatus | '';
}
