import type { Plant } from '@/lib/types';
import quindioPack from './quindio-pack.json';

// Curadas manualmente (prioridad) - flores representativas Quindío/Colombia
const curated: Plant[] = [
  {
    id: 'andesanthus-lepidotus', slug: 'siete-cueros', scientificName: 'Andesanthus lepidotus', family: 'Melastomataceae',
    commonNames: ['Siete cueros', 'Sietecueros', 'Flor de mayo'], regionalSynonyms: ['Tibouchina lepidota','Pleroma lepidotum','Andesanthus lepidotus'], regions: ['Andina'], departments: ['Quindío','Risaralda','Caldas','Tolima','Antioquia'],
    native: true, endemic: false, conservationStatus: 'VU', elevationMinM: 1400, elevationMaxM: 2800, habit: 'árbol', leafShape: 'simple',
    flowerColor: ['morado', 'rosado'], flowerColorsNormalized: ['morado', 'rosado'],
    keyTraits: ['Flores moradas intensas', 'Árbol ornamental andino', 'Hojas ásperas con venas marcadas'],
    similarSpeciesSlugs: ['passiflora-antioquiensis'],
    description: 'Árbol andino emblemático del Eje Cafetero, conocido por su floración morada espectacular. Muy común en el Quindío.',
    usesNotes: 'Ornamental y melífera.',
    imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Tibouchina_lepidota_(5).jpg?width=960',
    imageCredit: 'Wikimedia Commons (CC BY-SA)', referenceUrl: 'https://es.wikipedia.org/wiki/Andesanthus_lepidotus', gbifKey: 10703055
  },
  {
    id: 'cattleya-trianae', slug: 'orquidea-cattleya-trianae', scientificName: 'Cattleya trianae', family: 'Orchidaceae',
    commonNames: ['Flor de Mayo', 'Lirio de mayo'], regionalSynonyms: ['Mayito'], regions: ['Andina'], departments: ['Quindío','Cundinamarca','Huila','Tolima'],
    native: true, endemic: true, conservationStatus: 'EN', elevationMinM: 1000, elevationMaxM: 2000, habit: 'epífita', leafShape: 'simple',
    flowerColor: ['rosado', 'morado', 'amarillo en labelo'], flowerColorsNormalized: ['rosado', 'morado'],
    keyTraits: ['Flor grande y fragante', 'Labelo vistoso con centro amarillo', 'Epífita en árboles'],
    similarSpeciesSlugs: ['cattleya-schroederae', 'odontoglossum-luteopurpureum'],
    description: 'Flor nacional de Colombia. Orquídea epífita de bosques húmedos andinos, muy apreciada por su tamaño y fragancia.',
    usesNotes: 'Ornamental; comercio regulado (CITES).', imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Cattleya_trianae.jpg?width=960',
    imageCredit: 'Wikimedia Commons (CC BY-SA)', referenceUrl: 'https://es.wikipedia.org/wiki/Cattleya_trianae', gbifKey: 2800938
  },
  {
    id: 'brugmansia-aurea', slug: 'borrachero', scientificName: 'Brugmansia aurea', family: 'Solanaceae',
    commonNames: ['Borrachero', 'Floripondio'], regionalSynonyms: ['Trompeta de ángel'], regions: ['Andina'], departments: ['Quindío','Risaralda','Cundinamarca','Antioquia','Nariño','Valle del Cauca'],
    native: true, endemic: false, conservationStatus: 'EW', elevationMinM: 1500, elevationMaxM: 3000, habit: 'arbusto', leafShape: 'simple',
    flowerColor: ['amarillo', 'blanco'], flowerColorsNormalized: ['amarillo', 'blanco'],
    keyTraits: ['Flores grandes colgantes en trompeta', 'Aroma intenso nocturno', 'Arbusto leñoso'],
    similarSpeciesSlugs: ['dahlia-imperialis'],
    description: 'Arbusto andino de flores péndulas en forma de trompeta. Muy llamativo en jardines de clima frío.',
    usesNotes: 'Ornamental.',
    toxicOrMedicinalWarning: '⚠️ ALTAMENTE TÓXICA. Contiene alcaloides tropánicos. Puede causar delirio, taquicardia, coma y muerte. No ingerir ni preparar remedios caseros.',
    imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Brugmansia_arborea_(1).jpg?width=960',
    imageCredit: 'Wikimedia Commons (CC BY-SA)', referenceUrl: 'https://es.wikipedia.org/wiki/Brugmansia_aurea', gbifKey: 2928807
  },
  {
    id: 'passiflora-antioquiensis', slug: 'curuba-antioquena', scientificName: 'Passiflora antioquiensis', family: 'Passifloraceae',
    commonNames: ['Curuba antioqueña', 'Passiflora roja'], regionalSynonyms: ['Curuba roja'], regions: ['Andina'], departments: ['Quindío','Risaralda','Caldas','Antioquia'],
    native: true, endemic: true, conservationStatus: 'VU', elevationMinM: 1800, elevationMaxM: 2700, habit: 'bejuco', leafShape: 'simple',
    flowerColor: ['rojo', 'rosado'], flowerColorsNormalized: ['rojo', 'rosado'],
    keyTraits: ['Flor tubular roja colgante', 'Trepadora con zarcillos', 'Flor de forma alargada'],
    similarSpeciesSlugs: ['bomarea'],
    description: 'Passiflora endémica de los Andes colombianos, de flores rojas tubulares colgantes muy ornamentales.',
    usesNotes: 'Ornamental; relacionada con frutas de pasifloras.', imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Passiflora_antioquiensis_-_D7-11-4710.jpg?width=960',
    imageCredit: 'Wikimedia Commons (CC BY-SA)', referenceUrl: 'https://es.wikipedia.org/wiki/Passiflora_antioquiensis', gbifKey: 2874202
  }
];

function normalizeName(s: string) {
  return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}

const packItems = ((quindioPack as any).items || []) as Plant[];

// Merge: curadas primero, luego pack (sin duplicados por nombre científico)
const seen = new Set<string>();
const merged: Plant[] = [];
for (const p of [...curated, ...packItems]) {
  const key = normalizeName(p.scientificName);
  if (!key || seen.has(key)) continue;
  // basic sanity
  if (!p.commonNames || p.commonNames.length === 0) p.commonNames = [p.scientificName];
  if (!p.regions || p.regions.length === 0) p.regions = ['Andina'];
  if (!p.departments || p.departments.length === 0) p.departments = ['Quindío'];
  if (!p.imageUrl) continue;
  seen.add(key);
  merged.push(p);
}

export const seedPlants: Plant[] = merged;
export const quindioPackMeta = {
  generatedAt: (quindioPack as any).generatedAt,
  source: (quindioPack as any).source,
  place: (quindioPack as any).place,
  count: merged.length,
};
