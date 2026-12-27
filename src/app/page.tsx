import Link from 'next/link';
import { seedPlants } from '@/data/seed-plants';

const actions = [
  {
    href: '/identify',
    title: 'Identificar foto',
    description: 'Toma o sube una foto de hoja, flor, fruto o corteza y recibe candidatos con confianza.',
    icon: '📷',
    color: 'bg-forest-600 text-white',
    cta: 'Abrir cámara / foto',
  },
  {
    href: '/guide',
    title: 'Guía rápida',
    description: 'Responde 5 preguntas simples (porte, hoja, flor, región, altitud) para acotar especies.',
    icon: '🧭',
    color: 'bg-amber-500 text-white',
    cta: 'Iniciar guía',
  },
  {
    href: '/explore',
    title: 'Explorar Colombia',
    description: 'Navega especies por región natural, endemismo, estado de conservación y nombres comunes.',
    icon: '🗺️',
    color: 'bg-sky-700 text-white',
    cta: 'Ver especies',
  },
];

export default function HomePage() {
  const featured = seedPlants.slice(0, 4);
  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-gradient-to-br from-forest-700 via-forest-600 to-forest-800 px-6 py-8 text-white shadow-soft sm:px-10 sm:py-10">
        <p className="mb-2 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide uppercase">
          Flores del Quindío · Colombia · offline-first
        </p>
        <h1 className="max-w-2xl text-3xl font-extrabold leading-tight sm:text-4xl">
          Identifica flores del Quindío, primero en tu dispositivo.
        </h1>
        <p className="mt-3 max-w-2xl text-base text-forest-50/90 sm:text-lg">
          FloraCO usa un modelo local en el navegador y un catálogo local enfocado en flores del Quindío (y flora colombiana). Solo consulta un proveedor externo si no encuentra una coincidencia confiable.
        </p>
        <div className="mt-5 flex flex-wrap gap-3 text-sm text-forest-50/90">
          <span className="rounded-full bg-white/10 px-3 py-1">🌎 6 regiones naturales</span>
          <span className="rounded-full bg-white/10 px-3 py-1">🌸 {seedPlants.length} flores en catálogo local</span>
          <span className="rounded-full bg-white/10 px-3 py-1">📶 Modelo local + fallback externo</span>
        </div>
      </section>

      <section aria-label="Acciones principales" className="grid gap-4 md:grid-cols-3">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="card group flex min-h-[220px] flex-col justify-between p-6 transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <div>
              <div className={`mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl text-2xl ${action.color}`}>
                {action.icon}
              </div>
              <h2 className="text-xl font-bold text-forest-900 dark:text-forest-50">{action.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-forest-700 dark:text-forest-200">{action.description}</p>
            </div>
            <span className="mt-5 inline-flex items-center text-sm font-semibold text-forest-700 group-hover:underline dark:text-forest-200">
              {action.cta} <span className="ml-1">→</span>
            </span>
          </Link>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <div className="card p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-forest-900 dark:text-forest-50">Especies emblemáticas</h2>
              <p className="text-sm text-forest-700 dark:text-forest-200">Una muestra del catálogo semilla incluido para usar la app de inmediato.</p>
            </div>
            <Link href="/explore" className="text-sm font-semibold text-forest-700 hover:underline dark:text-forest-200">Ver todas</Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {featured.map((p) => (
              <Link key={p.id} href={`/species/${p.slug}`} className="rounded-xl border border-forest-100 p-3 hover:bg-forest-50 dark:border-forest-800 dark:hover:bg-forest-900/40">
                <div className="mb-2 aspect-square overflow-hidden rounded-lg bg-forest-100 dark:bg-forest-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.imageUrl} alt={p.commonNames[0]} className="h-full w-full object-cover" loading="lazy" />
                </div>
                <p className="line-clamp-2 text-sm font-semibold text-forest-900 dark:text-forest-50">{p.commonNames[0]}</p>
                <p className="line-clamp-1 text-xs italic text-forest-600 dark:text-forest-300">{p.scientificName}</p>
              </Link>
            ))}
          </div>
        </div>

        <div className="card flex flex-col justify-between p-6">
          <div>
            <p className="text-2xl">📒</p>
            <h2 className="mt-2 text-lg font-bold text-forest-900 dark:text-forest-50">Tu bitácora de campo</h2>
            <p className="mt-2 text-sm text-forest-700 dark:text-forest-200">
              Guarda avistamientos con fecha, lugar, coordenadas y notas. Tus datos quedan en tu dispositivo (IndexedDB) para uso sin señal.
            </p>
          </div>
          <Link href="/sightings" className="btn-primary mt-5 w-full">Abrir mi bitácora</Link>
        </div>
      </section>

      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-100">
        <strong>Aviso importante:</strong> FloraCO es una herramienta de apoyo. La identificación automática puede fallar; confirma con guías locales y expertos. 
        <span className="block mt-1">No uses la app para decidir consumo, uso medicinal o manipulación de plantas. Algunas especies pueden ser tóxicas.</span>
      </section>
    </div>
  );
}
