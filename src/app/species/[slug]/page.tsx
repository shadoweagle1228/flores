import Link from 'next/link';
import { notFound } from 'next/navigation';
import { seedPlants } from '@/data/seed-plants';
import { CONSERVATION_LABELS, REGION_DESCRIPTIONS } from '@/lib/constants';
import type { Metadata } from 'next';

interface Props { params: { slug: string } }

export function generateStaticParams() {
  return seedPlants.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const plant = seedPlants.find((p) => p.slug === params.slug);
  if (!plant) return { title: 'Especie no encontrada' };
  return {
    title: `${plant.commonNames[0]} (${plant.scientificName})`,
    description: plant.description,
  };
}

export default function SpeciesPage({ params }: Props) {
  const plant = seedPlants.find((p) => p.slug === params.slug);
  if (!plant) return notFound();
  const similar = seedPlants.filter((p) => plant.similarSpeciesSlugs.includes(p.slug));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-sm text-forest-600 dark:text-forest-300">
        <Link href="/explore" className="hover:underline">← Explorar</Link>
        <span>/</span>
        <span>{plant.commonNames[0]}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="card overflow-hidden">
          <div className="aspect-[4/3] bg-forest-100 dark:bg-forest-900">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={plant.imageUrl} alt={plant.commonNames[0]} className="h-full w-full object-cover" />
          </div>
          <p className="px-4 py-3 text-xs text-forest-600 dark:text-forest-300">Foto: {plant.imageCredit}. Uso ilustrativo.</p>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex flex-wrap gap-2">
              {plant.endemic ? <span className="chip">Endémica de Colombia</span> : plant.native ? <span className="chip">Nativa</span> : <span className="chip">Introducida</span>}
              <span className="chip">{plant.conservationStatus} · {CONSERVATION_LABELS[plant.conservationStatus] || plant.conservationStatus}</span>
              <span className="chip">{plant.habit}</span>
            </div>
            <h1 className="mt-3 text-3xl font-extrabold text-forest-900 dark:text-forest-50">{plant.commonNames[0]}</h1>
            <p className="mt-1 text-lg italic text-forest-700 dark:text-forest-300">{plant.scientificName}</p>
            <p className="text-sm text-forest-600 dark:text-forest-300">Familia: {plant.family}</p>
          </div>

          {plant.toxicOrMedicinalWarning && (
            <div className="rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-100">
              <p className="font-bold">⚠️ Advertencia de seguridad</p>
              <p className="mt-1">{plant.toxicOrMedicinalWarning}</p>
              <p className="mt-2 text-xs">FloraCO no da recomendaciones médicas ni de consumo.</p>
            </div>
          )}

          <p className="text-base leading-relaxed text-forest-800 dark:text-forest-100">{plant.description}</p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-forest-50 p-4 dark:bg-forest-900/40">
              <p className="text-xs font-semibold uppercase tracking-wide text-forest-600 dark:text-forest-300">Nombres comunes</p>
              <p className="mt-1 text-sm text-forest-900 dark:text-forest-50">{plant.commonNames.join(', ')}</p>
              {plant.regionalSynonyms.length > 0 && (
                <p className="mt-2 text-xs text-forest-700 dark:text-forest-200">Sinónimos regionales: {plant.regionalSynonyms.join(', ')}</p>
              )}
            </div>
            <div className="rounded-xl bg-forest-50 p-4 dark:bg-forest-900/40">
              <p className="text-xs font-semibold uppercase tracking-wide text-forest-600 dark:text-forest-300">Distribución en Colombia</p>
              <p className="mt-1 text-sm text-forest-900 dark:text-forest-50">{plant.regions.join(', ')}</p>
              <p className="mt-2 text-xs text-forest-700 dark:text-forest-200">Departamentos: {plant.departments.join(', ')}</p>
            </div>
            <div className="rounded-xl bg-forest-50 p-4 dark:bg-forest-900/40">
              <p className="text-xs font-semibold uppercase tracking-wide text-forest-600 dark:text-forest-300">Elevación aproximada</p>
              <p className="mt-1 text-sm text-forest-900 dark:text-forest-50">{plant.elevationMinM.toLocaleString('es-CO')} – {plant.elevationMaxM.toLocaleString('es-CO')} m s. n. m.</p>
              <p className="mt-2 text-xs text-forest-700 dark:text-forest-200">Forma de vida: {plant.habit} · Hoja: {plant.leafShape}</p>
            </div>
            <div className="rounded-xl bg-forest-50 p-4 dark:bg-forest-900/40">
              <p className="text-xs font-semibold uppercase tracking-wide text-forest-600 dark:text-forest-300">Rasgos clave</p>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-sm text-forest-900 dark:text-forest-50">
                {plant.keyTraits.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </div>
          </div>

          {plant.usesNotes && (
            <div className="rounded-xl border border-forest-100 p-4 dark:border-forest-800">
              <p className="text-xs font-semibold uppercase tracking-wide text-forest-600 dark:text-forest-300">Usos y notas</p>
              <p className="mt-1 text-sm text-forest-800 dark:text-forest-100">{plant.usesNotes}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <a href={plant.referenceUrl} target="_blank" rel="noreferrer" className="btn-secondary">Ver referencia externa ↗</a>
            <Link href={`/sightings?plant=${encodeURIComponent(plant.slug)}&name=${encodeURIComponent(plant.commonNames[0])}&sciname=${encodeURIComponent(plant.scientificName)}`} className="btn-primary">
              Registrar avistamiento
            </Link>
          </div>
        </div>
      </div>

      <section className="card p-5">
        <h2 className="text-lg font-bold text-forest-900 dark:text-forest-50">¿Dónde se encuentra?</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {plant.regions.map((r) => (
            <div key={r} className="rounded-xl border border-forest-100 p-3 dark:border-forest-800">
              <p className="font-semibold text-forest-900 dark:text-forest-50">{r}</p>
              <p className="text-xs text-forest-600 dark:text-forest-300">{REGION_DESCRIPTIONS[r]}</p>
            </div>
          ))}
        </div>
      </section>

      {similar.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-forest-900 dark:text-forest-50">Plantas similares (evita confusiones)</h2>
          <p className="mt-1 text-sm text-forest-700 dark:text-forest-200">Compara rasgos clave antes de confirmar la identificación.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((s) => (
              <Link key={s.id} href={`/species/${s.slug}`} className="card flex gap-4 p-4 hover:bg-forest-50/60 dark:hover:bg-forest-900/30">
                <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-forest-100 dark:bg-forest-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.imageUrl} alt={s.commonNames[0]} className="h-full w-full object-cover" loading="lazy" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-forest-900 dark:text-forest-50">{s.commonNames[0]}</p>
                  <p className="text-sm italic text-forest-700 dark:text-forest-300">{s.scientificName}</p>
                  <p className="mt-1 text-xs text-forest-600 dark:text-forest-300">{s.habit} · hoja {s.leafShape} · {s.regions.slice(0,2).join(', ')}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
