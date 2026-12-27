import type { RegionCO } from './types';

export const REGIONS_CO: RegionCO[] = ['Andina', 'Amazónica', 'Caribe', 'Pacífica', 'Orinoquía', 'Insular'];

export const REGION_DESCRIPTIONS: Record<RegionCO, string> = {
  'Andina': 'Cordilleras, valles interandinos y páramos',
  'Amazónica': 'Selva húmeda tropical del sur',
  'Caribe': 'Llanuras costeras, bosque seco y Sierra Nevada',
  'Pacífica': 'Selva húmeda chocoana y costa pacífica',
  'Orinoquía': 'Llanos orientales, sabanas y morichales',
  'Insular': 'San Andrés, Providencia y Gorgona/Malpelo',
};

export const CONSERVATION_LABELS: Record<string, string> = {
  LC: 'Preocupación menor',
  NT: 'Casi amenazada',
  VU: 'Vulnerable',
  EN: 'En peligro',
  CR: 'En peligro crítico',
  DD: 'Datos deficientes',
  NE: 'No evaluada',
  EW: 'Extinta en estado silvestre',
};

export const HABIT_OPTIONS = [
  { value: 'árbol', label: 'Árbol' },
  { value: 'arbusto', label: 'Arbusto' },
  { value: 'hierba', label: 'Hierba' },
  { value: 'palma', label: 'Palma' },
  { value: 'epífita', label: 'Epífita (sobre árboles)' },
  { value: 'bejuco', label: 'Bejuco / trepadora' },
  { value: 'cactus', label: 'Cactus / suculenta' },
] as const;

export const LEAF_OPTIONS = [
  { value: 'simple', label: 'Simple' },
  { value: 'compuesta', label: 'Compuesta' },
  { value: 'palmeada', label: 'Palmeada / en abanico' },
  { value: 'lanceolada', label: 'Lanceolada / alargada' },
  { value: 'cordada', label: 'Acorazonada' },
  { value: 'acicular', label: 'Acicular / aguja' },
  { value: 'escamosa', label: 'Escamosa / muy pequeña' },
] as const;

export const FLOWER_COLOR_OPTIONS = [
  { value: 'amarillo', label: 'Amarillo' },
  { value: 'blanco', label: 'Blanco' },
  { value: 'rojo', label: 'Rojo' },
  { value: 'naranja', label: 'Naranja' },
  { value: 'rosado', label: 'Rosado' },
  { value: 'morado', label: 'Morado' },
  { value: 'verde', label: 'Verde / inconspicuo' },
  { value: 'azul', label: 'Azul' },
] as const;

export const ELEVATION_OPTIONS = [
  { value: '0-1000', label: '0 – 1.000 m (tierras bajas)' },
  { value: '1000-2000', label: '1.000 – 2.000 m (medio)' },
  { value: '2000-3000', label: '2.000 – 3.000 m (alto andino)' },
  { value: '3000-4500', label: '3.000 – 4.500 m (páramo)' },
] as const;
