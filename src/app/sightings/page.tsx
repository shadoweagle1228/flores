'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useSightings } from '@/lib/hooks/useSightings';
import { uid, formatDateISO } from '@/lib/utils';
import { seedPlants } from '@/data/seed-plants';
import type { Sighting } from '@/lib/types';

const DEPARTAMENTOS = [
  'Amazonas','Antioquia','Arauca','Atlántico','Bogotá D.C.','Bolívar','Boyacá','Caldas','Caquetá','Casanare','Cauca','Cesar','Chocó','Córdoba','Cundinamarca','Guainía','Guaviare','Huila','La Guajira','Magdalena','Meta','Nariño','Norte de Santander','Putumayo','Quindío','Risaralda','San Andrés y Providencia','Santander','Sucre','Tolima','Valle del Cauca','Vaupés','Vichada'
];

const OBSERVER_KEY = 'floraco-observer-name';

type FormState = Omit<Sighting, 'id' | 'createdAt' | 'updatedAt'>;

function emptyForm(prefill?: Partial<Sighting>): FormState {
  const now = new Date();
  const localIso = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const remembered = typeof window !== 'undefined' ? (localStorage.getItem(OBSERVER_KEY) || '') : '';
  return {
    plantId: prefill?.plantId,
    plantSlug: prefill?.plantSlug,
    scientificName: prefill?.scientificName || '',
    commonName: prefill?.commonName || '',
    observerName: prefill?.observerName || remembered,
    observedAt: prefill?.observedAt || localIso,
    photoUploadedAt: prefill?.photoUploadedAt,
    department: prefill?.department || '',
    municipality: prefill?.municipality || '',
    locality: prefill?.locality || '',
    latitude: prefill?.latitude,
    longitude: prefill?.longitude,
    notes: prefill?.notes || '',
    variation: prefill?.variation || '',
    referenceImageUrl: prefill?.referenceImageUrl || '',
    confidence: prefill?.confidence,
  };
}

function resolveSightingImage(s: Sighting): string {
  if (s.referenceImageUrl && s.referenceImageUrl.startsWith('http')) return s.referenceImageUrl;
  if (s.photoDataUrl) return s.photoDataUrl;

  const norm = (v?: string) => (v || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  const sci = norm(s.scientificName);
  const common = norm(s.commonName);
  const slug = (s.plantSlug || '').trim();

  if (slug) {
    const bySlug = seedPlants.find((p) => p.slug === slug);
    if (bySlug?.imageUrl) return bySlug.imageUrl;
  }

  if (sci) {
    const exact = seedPlants.find((p) => norm(p.scientificName) === sci);
    if (exact?.imageUrl) return exact.imageUrl;

    const synExact = seedPlants.find((p) => (p.regionalSynonyms || []).some((n) => norm(n) === sci));
    if (synExact?.imageUrl) return synExact.imageUrl;
  }

  if (common) {
    const byCommon = seedPlants.find((p) => (p.commonNames || []).some((n) => norm(n) === common));
    if (byCommon?.imageUrl) return byCommon.imageUrl;
  }

  if (sci) {
    const partial = seedPlants.find((p) => {
      const ps = norm(p.scientificName);
      return ps && sci && (ps.includes(sci) || sci.includes(ps));
    });
    if (partial?.imageUrl) return partial.imageUrl;

    const synPartial = seedPlants.find((p) => (p.regionalSynonyms || []).some((n) => {
      const nn = norm(n);
      return nn && (sci.includes(nn) || nn.includes(sci));
    }));
    if (synPartial?.imageUrl) return synPartial.imageUrl;
  }

  return '';
}

function formatDateTime(iso?: string) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return iso;
  }
}

function SightingsInner() {
  const searchParams = useSearchParams();
  const { sightings, loading, error, upsert, remove } = useSightings();
  const [form, setForm] = useState<FormState>(() => emptyForm());
  const [saving, setSaving] = useState(false);
  const [geoMsg, setGeoMsg] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  const [view, setView] = useState<'list' | 'grouped'>('list');

  useEffect(() => {
    // Prefill from query params (coming from identify/species)
    const plant = searchParams.get('plant') || undefined;
    const name = searchParams.get('name') || '';
    const sciname = searchParams.get('sciname') || '';
    const confidence = searchParams.get('confidence');
    const uploadedAt = searchParams.get('uploadedAt') || undefined;
    const img = searchParams.get('img') || undefined;
    if (plant || name || sciname || uploadedAt || img) {
      setForm((prev) => ({
        ...prev,
        plantSlug: plant || prev.plantSlug,
        commonName: name || prev.commonName,
        scientificName: sciname || prev.scientificName,
        confidence: confidence ? Number(confidence) : prev.confidence,
        photoUploadedAt: uploadedAt || prev.photoUploadedAt,
        referenceImageUrl: img || prev.referenceImageUrl,
      }));
    }
    // Ensure remembered observer name is applied on mount
    const remembered = localStorage.getItem(OBSERVER_KEY);
    if (remembered) setForm((prev) => ({ ...prev, observerName: prev.observerName || remembered }));
  }, [searchParams]);

  const filtered = useMemo(() => {
    const t = filter.trim().toLowerCase();
    if (!t) return sightings;
    return sightings.filter((s) => [s.commonName, s.scientificName, s.department, s.municipality, s.locality, s.notes, s.observerName, s.variation].join(' ').toLowerCase().includes(t));
  }, [sightings, filter]);

  const lifeListCount = useMemo(() => {
    const keys = new Set(sightings.map((s) => s.plantSlug || s.scientificName.toLowerCase()));
    return keys.size;
  }, [sightings]);

  const grouped = useMemo(() => {
    const map = new Map<string, { key: string; commonName: string; scientificName: string; plantSlug?: string; items: Sighting[] }>();
    for (const s of filtered) {
      const key = s.plantSlug || s.scientificName.toLowerCase();
      if (!map.has(key)) {
        map.set(key, { key, commonName: s.commonName, scientificName: s.scientificName, plantSlug: s.plantSlug, items: [] });
      }
      map.get(key)!.items.push(s);
    }
    return Array.from(map.values()).sort((a, b) => b.items.length - a.items.length || a.commonName.localeCompare(b.commonName));
  }, [filtered]);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.observerName?.trim()) {
      alert('Ingresa el nombre de la persona que observó la planta.');
      return;
    }
    if (!form.commonName.trim() || !form.scientificName.trim()) {
      alert('Ingresa al menos el nombre común y el nombre científico.');
      return;
    }
    if (!form.department || !form.municipality.trim()) {
      alert('Selecciona el departamento y escribe el municipio.');
      return;
    }
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const observerName = form.observerName.trim();
      localStorage.setItem(OBSERVER_KEY, observerName);
      const sighting: Sighting = {
        id: uid('sighting'),
        ...form,
        observerName,
        commonName: form.commonName.trim(),
        scientificName: form.scientificName.trim(),
        municipality: form.municipality.trim(),
        locality: form.locality?.trim() || '',
        notes: form.notes?.trim() || '',
        variation: form.variation?.trim() || '',
        referenceImageUrl: form.referenceImageUrl?.trim() || resolveSightingImage({ ...form, id: '', createdAt: '', updatedAt: '' } as Sighting) || undefined,
        observedAt: form.observedAt ? new Date(form.observedAt).toISOString() : now,
        photoUploadedAt: form.photoUploadedAt || undefined,
        createdAt: now,
        updatedAt: now,
      };
      await upsert(sighting);
      setForm(emptyForm({ observerName, department: form.department, municipality: form.municipality }));
      setGeoMsg(null);
    } finally {
      setSaving(false);
    }
  }

  function getLocation() {
    if (!('geolocation' in navigator)) {
      setGeoMsg('La geolocalización no está disponible en este dispositivo.');
      return;
    }
    setGeoMsg('Obteniendo ubicación…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        set('latitude', Number(pos.coords.latitude.toFixed(6)));
        set('longitude', Number(pos.coords.longitude.toFixed(6)));
        setGeoMsg('Ubicación capturada.');
      },
      (err) => setGeoMsg(`No se pudo obtener la ubicación: ${err.message}`),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function onDelete(id: string) {
    if (!confirm('¿Eliminar este avistamiento?')) return;
    await remove(id);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-forest-600 dark:text-forest-300">Bitácora / Life List</p>
        <h1 className="mt-1 text-2xl font-extrabold text-forest-900 dark:text-forest-50">Registro de lo que se vio</h1>
        <p className="mt-2 text-sm text-forest-700 dark:text-forest-200">
          Registra quién vio la planta, cuándo se observó, cuándo se subió/registró y sus variaciones (por ejemplo, colores distintos de la misma especie). Se guarda localmente en este dispositivo.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="card p-4">
          <p className="text-xs text-forest-600 dark:text-forest-300">Registros</p>
          <p className="mt-1 text-2xl font-extrabold text-forest-900 dark:text-forest-50">{sightings.length}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-forest-600 dark:text-forest-300">Especies únicas (Life List)</p>
          <p className="mt-1 text-2xl font-extrabold text-forest-900 dark:text-forest-50">{lifeListCount}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-forest-600 dark:text-forest-300">Almacenamiento</p>
          <p className="mt-1 text-sm font-semibold text-forest-900 dark:text-forest-50">Local en este dispositivo</p>
          <p className="text-xs text-forest-600 dark:text-forest-300">Sin cuenta. El nombre se usa solo como etiqueta.</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <form onSubmit={onSubmit} className="card p-5 space-y-4">
          <h2 className="text-lg font-bold text-forest-900 dark:text-forest-50">Nuevo registro</h2>

          <div>
            <label className="label" htmlFor="observerName">Nombre de quien observó *</label>
            <input id="observerName" className="input" value={form.observerName || ''} onChange={(e) => set('observerName', e.target.value)} placeholder="Ej: Ana" />
            <p className="mt-1 text-xs text-forest-600 dark:text-forest-300">Se recuerda en este dispositivo para el próximo registro.</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="commonName">Nombre común *</label>
              <input id="commonName" className="input" value={form.commonName} onChange={(e) => set('commonName', e.target.value)} placeholder="Ej: Palma de cera" />
            </div>
            <div>
              <label className="label" htmlFor="scientificName">Nombre científico *</label>
              <input id="scientificName" className="input" value={form.scientificName} onChange={(e) => set('scientificName', e.target.value)} placeholder="Ej: Ceroxylon quindiuense" />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="variation">Variación / color / rasgo observado</label>
            <input id="variation" className="input" value={form.variation || ''} onChange={(e) => set('variation', e.target.value)} placeholder="Ej: flor amarilla, flor roja, fruto verde, hojas variegadas" />
            <p className="mt-1 text-xs text-forest-600 dark:text-forest-300">Útil para registrar varias variaciones de la misma especie.</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="observedAt">Fecha y hora de observación *</label>
              <input id="observedAt" type="datetime-local" className="input" value={form.observedAt} onChange={(e) => set('observedAt', e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="department">Departamento *</label>
              <select id="department" className="input" value={form.department} onChange={(e) => set('department', e.target.value)}>
                <option value="">Selecciona...</option>
                {DEPARTAMENTOS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          {form.photoUploadedAt && (
            <div className="rounded-xl bg-forest-50 px-3 py-2 text-xs text-forest-700 dark:bg-forest-900/40 dark:text-forest-200">
              Foto subida/identificada el: <strong>{formatDateTime(form.photoUploadedAt)}</strong>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="municipality">Municipio *</label>
              <input id="municipality" className="input" value={form.municipality} onChange={(e) => set('municipality', e.target.value)} placeholder="Ej: Salento" />
            </div>
            <div>
              <label className="label" htmlFor="locality">Vereda / localidad (opcional)</label>
              <input id="locality" className="input" value={form.locality || ''} onChange={(e) => set('locality', e.target.value)} placeholder="Ej: Valle de Cocora" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label className="label mb-0">Coordenadas (opcional)</label>
              <button type="button" onClick={getLocation} className="text-sm font-semibold text-forest-700 hover:underline dark:text-forest-200">Usar mi ubicación</button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input className="input" placeholder="Latitud (ej. 4.637)" value={form.latitude ?? ''} onChange={(e) => set('latitude', e.target.value ? Number(e.target.value) : undefined)} />
              <input className="input" placeholder="Longitud (ej. -75.570)" value={form.longitude ?? ''} onChange={(e) => set('longitude', e.target.value ? Number(e.target.value) : undefined)} />
            </div>
            {geoMsg && <p className="mt-1 text-xs text-forest-600 dark:text-forest-300">{geoMsg}</p>}
          </div>

          <div>
            <label className="label" htmlFor="notes">Notas</label>
            <textarea id="notes" className="input min-h-[100px]" value={form.notes || ''} onChange={(e) => set('notes', e.target.value)} placeholder="Hábitat, altura aproximada, flores/frutos observados, etc." />
          </div>

          {form.plantSlug && (
            <p className="text-xs text-forest-600 dark:text-forest-300">
              Vinculado a ficha: <Link href={`/species/${form.plantSlug}`} className="underline">{form.plantSlug}</Link>
              {typeof form.confidence === 'number' ? ` · confianza ${Math.round(form.confidence * 100)}%` : ''}
            </p>
          )}

          <button type="submit" className="btn-primary w-full" disabled={saving}>{saving ? 'Guardando…' : 'Guardar registro'}</button>
        </form>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-forest-900 dark:text-forest-50">Historial</h2>
            <div className="flex gap-2">
              <button type="button" onClick={() => setView('list')} className={`rounded-lg px-3 py-2 text-xs font-semibold ${view === 'list' ? 'bg-forest-600 text-white' : 'bg-forest-100 text-forest-800 dark:bg-forest-900 dark:text-forest-100'}`}>Lista</button>
              <button type="button" onClick={() => setView('grouped')} className={`rounded-lg px-3 py-2 text-xs font-semibold ${view === 'grouped' ? 'bg-forest-600 text-white' : 'bg-forest-100 text-forest-800 dark:bg-forest-900 dark:text-forest-100'}`}>Por especie / variaciones</button>
            </div>
          </div>
          <input className="input !py-2" placeholder="Filtrar por persona, especie, lugar, variación..." value={filter} onChange={(e) => setFilter(e.target.value)} />

          {loading && <div className="card p-5 text-sm text-forest-700 dark:text-forest-200">Cargando bitácora…</div>}
          {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>}

          {!loading && filtered.length === 0 && (
            <div className="card p-6 text-sm text-forest-700 dark:text-forest-200">
              <p className="font-medium">Aún no hay registros.</p>
              <p className="mt-1">Cuando identifiques una planta, puedes guardarla aquí. También puedes crear un registro manual.</p>
            </div>
          )}

          {view === 'list' && (
            <div className="space-y-3">
              {filtered.map((s) => {
                const img = resolveSightingImage(s);
                return (
                <div key={s.id} className="card p-4">
                  <div className="flex gap-4">
                    <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl bg-forest-100 dark:bg-forest-900">
                      {img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={img} alt={s.commonName} className="h-full w-full object-cover" loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/icons/icon-512.svg'; }} />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-2xl">🌸</div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-bold text-forest-900 dark:text-forest-50">{s.commonName}</p>
                          <p className="text-sm italic text-forest-700 dark:text-forest-300">{s.scientificName}</p>
                        </div>
                        <button onClick={() => onDelete(s.id)} className="text-xs font-semibold text-red-700 hover:underline dark:text-red-300">Eliminar</button>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-forest-600 dark:text-forest-300">
                        <span>👤 {s.observerName || 'Sin nombre'}</span>
                        <span>📅 {formatDateISO(s.observedAt)}</span>
                        <span>🕒 Reg.: {formatDateTime(s.createdAt)}</span>
                      </div>
                      {s.photoUploadedAt && <p className="mt-1 text-xs text-forest-600 dark:text-forest-300">📷 Foto subida: {formatDateTime(s.photoUploadedAt)}</p>}
                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-forest-600 dark:text-forest-300">
                        <span>📍 {s.municipality}, {s.department}</span>
                        {s.locality ? <span>· {s.locality}</span> : null}
                      </div>
                      {s.variation && <p className="mt-2 inline-block rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900 dark:bg-amber-950/40 dark:text-amber-100">Variación: {s.variation}</p>}
                      {s.notes && <p className="mt-2 text-sm text-forest-800 dark:text-forest-100">{s.notes}</p>}
                      {s.plantSlug && <Link href={`/species/${s.plantSlug}`} className="mt-2 inline-block text-xs font-semibold text-forest-700 hover:underline dark:text-forest-200">Ver ficha →</Link>}
                    </div>
                  </div>
                </div>
              );})}
            </div>
          )}

          {view === 'grouped' && (
            <div className="space-y-3">
              {grouped.map((g) => {
                const gImg = resolveSightingImage(g.items[0]);
                return (
                <div key={g.key} className="card p-4">
                  <div className="flex gap-4">
                    <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-forest-100 dark:bg-forest-900">
                      {gImg ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={gImg} alt={g.commonName} className="h-full w-full object-cover" loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/icons/icon-512.svg'; }} />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-2xl">🌸</div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-bold text-forest-900 dark:text-forest-50">{g.commonName}</p>
                          <p className="text-sm italic text-forest-700 dark:text-forest-300">{g.scientificName}</p>
                        </div>
                        <span className="chip">{g.items.length} registro{g.items.length === 1 ? '' : 's'}</span>
                      </div>
                      {g.plantSlug && <Link href={`/species/${g.plantSlug}`} className="mt-1 inline-block text-xs font-semibold text-forest-700 hover:underline dark:text-forest-200">Ver ficha →</Link>}
                    </div>
                  </div>
                  <div className="mt-3 space-y-2">
                    {g.items.map((s) => (
                      <div key={s.id} className="rounded-xl border border-forest-100 p-3 dark:border-forest-800">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-forest-600 dark:text-forest-300">
                            <span>👤 {s.observerName || 'Sin nombre'}</span>
                            <span>📅 {formatDateISO(s.observedAt)}</span>
                            <span>🕒 Reg.: {formatDateTime(s.createdAt)}</span>
                          </div>
                          <button onClick={() => onDelete(s.id)} className="text-xs font-semibold text-red-700 hover:underline dark:text-red-300">Eliminar</button>
                        </div>
                        {s.variation ? (
                          <p className="mt-1 text-sm text-forest-800 dark:text-forest-100"><span className="font-medium">Variación:</span> {s.variation}</p>
                        ) : (
                          <p className="mt-1 text-xs text-forest-500 dark:text-forest-400">Sin variación registrada</p>
                        )}
                        <p className="mt-1 text-xs text-forest-600 dark:text-forest-300">📍 {s.municipality}, {s.department}{s.photoUploadedAt ? ` · 📷 subida ${formatDateTime(s.photoUploadedAt)}` : ''}</p>
                        {s.notes && <p className="mt-1 text-xs text-forest-700 dark:text-forest-200">{s.notes}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              );})}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SightingsPage() {
  return (
    <Suspense fallback={<div className="card p-6 text-sm">Cargando bitácora…</div>}>
      <SightingsInner />
    </Suspense>
  );
}
