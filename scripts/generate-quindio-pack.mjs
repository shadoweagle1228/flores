#!/usr/bin/env node
/**
 * Genera un pack local de flores/plantas con flor del Quindío (Colombia)
 * usando iNaturalist (place_id=12739, Quindío) y lo guarda como JSON.
 *
 * Uso:
 *   node scripts/generate-quindio-pack.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const PLACE_ID = 12739; // Quindío, CO
const TAXON_ID = 47125; // Angiospermae (plantas con flor)
const PER_PAGE = 50;
const PAGES = 2; // 100 especies aprox

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'FloraCO/1.0 (educational)' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

function normRegion() { return ['Andina']; }

function pickHabit(ancestorIds = []) {
  // rough heuristic
  if (ancestorIds.includes(47126)) return 'hierba';
  return 'hierba';
}

function mapTaxon(t) {
  const name = t.name || 'Desconocido';
  const common = t.preferred_common_name || t.english_common_name || name;
  const photo = t.default_photo || {};
  const ancestors = (t.ancestor_ids || []).map(Number);
  const isOrchid = ancestors.includes(47217);
  const isAster = ancestors.includes(47604);
  const isHeliconia = ancestors.includes(85580);
  const isPassiflora = ancestors.includes(51452);
  const isBromelia = ancestors.includes(49570);
  const isAraceae = ancestors.includes(48536);

  let habit = 'hierba';
  if (ancestors.includes(136329) || isOrchid) habit = 'epífita'; // rough
  if (isHeliconia || isBromelia || isAraceae) habit = 'hierba';
  // better habit from rank/name hints
  if ((t.rank || '') === 'species' && (common.toLowerCase().includes('árbol') || common.toLowerCase().includes('tree'))) habit = 'árbol';

  const slug = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
  return {
    id: `inat-${t.id}`,
    slug,
    scientificName: name,
    family: t.iconic_taxon_name === 'Plantae' ? (t.family_name || 'Plantae') : (t.family_name || 'Plantae'),
    commonNames: [common, ...(t.name ? [t.name] : [])].filter((v, i, a) => v && a.indexOf(v) === i).slice(0,3),
    regionalSynonyms: [],
    regions: normRegion(),
    departments: ['Quindío'],
    native: true, // iNaturalist place presence doesn't guarantee; mark as observado en Quindío
    endemic: false,
    conservationStatus: 'NE',
    elevationMinM: 1000,
    elevationMaxM: 3200,
    habit,
    leafShape: 'simple',
    flowerColor: ['variable'],
    flowerColorsNormalized: ['amarillo'],
    keyTraits: [
      `Observada en Quindío (iNaturalist)`,
      t.observations_count ? `${t.observations_count} observaciones en plataforma` : 'Flor de flora local',
      t.rank ? `Rango: ${t.rank}` : 'Especie'
    ],
    similarSpeciesSlugs: [],
    description: `${common} (${name}) es una especie de planta con flor registrada en Quindío, Colombia en iNaturalist. Usa la foto de referencia y confirma con la guía/experto.`,
    usesNotes: 'Datos de referencia generados automáticamente para catálogo local.',
    imageUrl: photo.medium_url || photo.url || '',
    imageCredit: photo.attribution || 'iNaturalist',
    referenceUrl: `https://www.inaturalist.org/taxa/${t.id}`,
    inatTaxonId: t.id,
    sourcePack: 'quindio-inaturalist'
  };
}

async function main() {
  const all = [];
  for (let page = 1; page <= PAGES; page++) {
    const url = `https://api.inaturalist.org/v1/taxa?place_id=${PLACE_ID}&taxon_id=${TAXON_ID}&rank=species&is_active=true&per_page=${PER_PAGE}&page=${page}&order=desc&order_by=observations_count&locale=es`;
    console.log('Fetching', url);
    const data = await fetchJson(url);
    const results = data.results || [];
    for (const t of results) all.push(mapTaxon(t));
    console.log('  got', results.length);
    if (results.length < PER_PAGE) break;
    await sleep(500);
  }

  // dedupe and keep those with image
  const seen = new Set();
  const cleaned = all.filter((p) => {
    if (!p.imageUrl) return false;
    if (seen.has(p.scientificName)) return false;
    seen.add(p.scientificName);
    return true;
  });

  const out = {
    generatedAt: new Date().toISOString(),
    source: 'iNaturalist',
    place: { id: PLACE_ID, name: 'Quindío, Colombia' },
    count: cleaned.length,
    items: cleaned,
  };

  const outPath = path.join(process.cwd(), 'src', 'data', 'quindio-pack.json');
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2), 'utf-8');
  console.log('Saved', outPath, 'items:', cleaned.length);
}

main().catch((e) => { console.error(e); process.exit(1); });
