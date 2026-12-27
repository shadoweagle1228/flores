'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { seedPlants } from '@/data/seed-plants';
import { REGIONS_CO, CONSERVATION_LABELS } from '@/lib/constants';
import type { RegionCO, ConservationStatus } from '@/lib/types';

const CONSERVATION_OPTIONS: ConservationStatus[] = ['LC', 'NT', 'VU', 'EN', 'CR', 'EW', 'DD', 'NE'];

export default function ExplorePage() {
  const [q, setQ] = useState('');
  const [region, setRegion] = useState<RegionCO | ''>('');
  const [native, setNative] = useState<'all' | 'native' | 'endemic' | 'introduced'>('all');
  const [conservation, setConservation] = useState<ConservationStatus | ''>('');

  const items = useMemo(() => {
    const term = q.trim().toLowerCase();
    return seedPlants.filter((p) => {
      if (term) {
        const hay = [p.scientificName, p.family, ...p.commonNames, ...p.regionalSynonyms, ...p.departments, ...p.regions].join(' ').toLowerCase();
        if (!hay.includes(term)) return false;
      }
      if (region && !p.regions.includes(region)) return false;
      if (conservation && p.conservationStatus !== conservation) return false;
      if (native === 'native' && !p.native) return false;
      if (native === 'endemic' && !p.endemic) return false;
      if (native === 'introduced' && p.native) return false;
      return true;
    });
  }, [q, region, native, conservation]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-forest-600 dark:text-forest-300">Explorador</p>
        <h1 className="mt-1 text-2xl font-extrabold text-forest-900 dark:text-forest-50">Flores del Quindío y Colombia</h1>
        <p className="mt-2 text-sm text-forest-700 dark:text-forest-200">
          Busca por nombre común, científico o departamento. Filtra por región natural, endemismo y estado de conservación. Catálogo local enfocado en flores del Quindío.
        </p>
      </div>

      <div className="card p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="md:col-span-2">
            <label className="label" htmlFor="q">Buscar</label>
            <input id="q" className="input" placeholder="Ej: frailejón, Quindío, palma..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="region">Región</label>
            <select id="region" className="input" value={region} onChange={(e) => setRegion(e.target.value as RegionCO | '')}>
              <option value="">Todas las regiones</option>
              {REGIONS_CO.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="native">Origen</label>
            <select id="native" className="input" value={native} onChange={(e) => setNative(e.target.value as any)}>
              <option value="all">Todas</option>
              <option value="native">Nativas</option>
              <option value="endemic">Endémicas</option>
              <option value="introduced">Introducidas</option>
            </select>
          </div>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-4">
          <div>
            <label className="label" htmlFor="cons">Conservación</label>
            <select id="cons" className="input" value={conservation} onChange={(e) => setConservation(e.target.value as ConservationStatus | '')}>
              <option value="">Todos los estados</option>
              {CONSERVATION_OPTIONS.map((c) => <option key={c} value={c}>{c} — {CONSERVATION_LABELS[c]}</option>)}
            </select>
          </div>
          <div className="flex items-end">
            <button onClick={() => { setQ(''); setRegion(''); setNative('all'); setConservation(''); }} className="btn-secondary w-full">Limpiar filtros</button>
          </div>
          <div className="md:col-span-2 flex items-end justify-end text-sm text-forest-600 dark:text-forest-300">
            Mostrando {items.length} de {seedPlants.length} especies (catálogo semilla)
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((p) => (
          <Link key={p.id} href={`/species/${p.slug}`} className="card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
            <div className="aspect-[4/3] bg-forest-100 dark:bg-forest-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.imageUrl} alt={p.commonNames[0]} className="h-full w-full object-cover" loading="lazy" onError={(e:any)=>{e.currentTarget.onerror=null;e.currentTarget.src="/icons/icon-512.svg";}} />
            </div>
            <div className="p-4">
              <div className="flex flex-wrap gap-2">
                {p.endemic ? <span className="chip">Endémica</span> : p.native ? <span className="chip">Nativa</span> : <span className="chip">Introducida</span>}
                <span className="chip">{p.conservationStatus} · {CONSERVATION_LABELS[p.conservationStatus] || p.conservationStatus}</span>
              </div>
              <h2 className="mt-2 text-lg font-bold text-forest-900 dark:text-forest-50">{p.commonNames[0]}</h2>
              <p className="text-sm italic text-forest-700 dark:text-forest-300">{p.scientificName}</p>
              <p className="mt-1 text-xs text-forest-600 dark:text-forest-300">{p.family} · {p.habit}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.regions.map((r) => (
                  <span key={r} className="rounded-full bg-forest-50 px-2 py-0.5 text-[11px] text-forest-700 dark:bg-forest-900 dark:text-forest-200">{r}</span>
                ))}
              </div>
              {p.toxicOrMedicinalWarning && (
                <p className="mt-3 rounded-lg bg-red-50 px-2 py-1.5 text-[11px] font-medium text-red-700 dark:bg-red-950/30 dark:text-red-200">⚠️ Tiene advertencia de toxicidad/uso medicinal</p>
              )}
            </div>
          </Link>
        ))}
      </div>

      {items.length === 0 && (
        <div className="card p-8 text-center text-sm text-forest-700 dark:text-forest-200">
          No hay resultados con esos filtros. Prueba limpiar filtros o buscar por otro nombre.
        </div>
      )}

      <p className="text-xs text-forest-600 dark:text-forest-300">
        Nota: el explorador muestra el catálogo semilla local. La arquitectura incluye adaptadores para ampliar con GBIF/iNaturalist filtrados por país (CO) desde la API.
      </p>
    </div>
  );
}
