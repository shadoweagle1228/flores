'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import type { IdentificationCandidate, IdentifyResponse } from '@/lib/types';
import { confidenceLabel, confidenceTone, formatPercent } from '@/lib/utils';
import { classifyOffline, shouldFallbackToExternal } from '@/lib/offline/flowerClassifier';

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
    reader.readAsDataURL(file);
  });
}

async function downscaleImage(dataUrl: string, maxSize = 1280): Promise<string> {
  const img = new Image();
  img.src = dataUrl;
  await new Promise((r, rej) => { img.onload = r; img.onerror = () => rej(new Error('Imagen inválida')); });
  const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
  if (scale === 1) return dataUrl;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.85);
}

function ConfidenceBadge({ score }: { score: number }) {
  const tone = confidenceTone(score);
  const styles = {
    green: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
    amber: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
    red: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200',
  }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${styles}`}>{formatPercent(score)} · {confidenceLabel(score)}</span>;
}

function CandidateCard({ c, rank, selected, onSelect }: { c: IdentificationCandidate; rank: number; selected: boolean; onSelect: () => void }) {
  const plant = c.plant;
  return (
    <div className={`card overflow-hidden p-4 ${selected ? 'ring-2 ring-forest-500 border-forest-400' : ''}`}>
      <div className="flex gap-4">
        <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl bg-forest-100 dark:bg-forest-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.images?.[0]?.url || plant?.imageUrl || '/icons/icon-192.svg'} alt={c.commonName || c.scientificName} className="h-full w-full object-cover" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/icons/icon-512.svg'; }} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-forest-500">#{rank}</span>
            <ConfidenceBadge score={c.score} />
            <span className="chip">{c.source === 'seed' ? 'local/offline' : c.source}</span>
            {selected && <span className="chip bg-forest-600 text-white">Seleccionada</span>}
          </div>
          <h3 className="mt-1 text-lg font-bold text-forest-900 dark:text-forest-50">{c.commonName || plant?.commonNames?.[0] || 'Candidato'}</h3>
          <p className="text-sm italic text-forest-700 dark:text-forest-300">{c.scientificName}</p>
          {plant && <p className="mt-1 text-xs text-forest-600 dark:text-forest-300">{plant.family} · {plant.native ? (plant.endemic ? 'Endémica de CO' : 'Nativa') : 'Introducida'} · {plant.regions.join(', ')}</p>}
        </div>
      </div>
      {c.images && c.images.length > 0 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {c.images.slice(0, 4).map((img, i) => (
            <div key={i} className="w-20 flex-shrink-0">
              <div className="h-20 overflow-hidden rounded-lg bg-forest-100 dark:bg-forest-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt={img.organ || 'flor'} className="h-full w-full object-cover" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/icons/icon-512.svg'; }} />
              </div>
              <p className="mt-1 truncate text-[10px] text-forest-600 dark:text-forest-300">{img.organ || 'flor'}</p>
            </div>
          ))}
        </div>
      )}
      {plant?.toxicOrMedicinalWarning && <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200">{plant.toxicOrMedicinalWarning}</div>}
      {c.notes && <p className="mt-2 text-xs text-forest-600 dark:text-forest-300">{c.notes}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={onSelect} className={`!px-3 !py-2 text-sm rounded-xl font-semibold ${selected ? 'bg-forest-600 text-white' : 'bg-forest-100 text-forest-800 hover:bg-forest-200 dark:bg-forest-900 dark:text-forest-100'}`}>
          {selected ? '✅ Seleccionada' : '✅ Esta es la correcta'}
        </button>
        {plant && <Link href={`/species/${plant.slug}`} className="btn-secondary !px-3 !py-2 text-sm">Ver ficha</Link>}
        {(c.referenceUrl || plant?.referenceUrl) && <a href={c.referenceUrl || plant?.referenceUrl} target="_blank" rel="noreferrer" className="btn-secondary !px-3 !py-2 text-sm">Referencia externa ↗</a>}
      </div>
    </div>
  );
}

export default function IdentifyPage() {
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [photoUploadedAt, setPhotoUploadedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [externalLoading, setExternalLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<IdentifyResponse | null>(null);
  const [localLabels, setLocalLabels] = useState<{ label: string; prob: number }[]>([]);
  const [usedExternal, setUsedExternal] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const imgRef = useRef<HTMLImageElement | null>(null);

  async function onFileChange(file?: File | null) {
    if (!file) return;
    setError(null); setResult(null); setLocalLabels([]); setUsedExternal(false); setStatus(null); setSelectedIndex(0);
    try {
      const raw = await readAsDataUrl(file);
      const scaled = await downscaleImage(raw);
      setImageDataUrl(scaled);
      setPhotoUploadedAt(new Date().toISOString());
    } catch (e: any) {
      setError(e?.message || 'No se pudo cargar la imagen');
    }
  }

  async function identify() {
    if (!imageDataUrl) return;
    setLoading(true); setError(null); setUsedExternal(false);
    try {
      // 1) MODELO LOCAL OFFLINE (primero)
      setStatus('Cargando modelo local offline (primera vez puede tardar)...');
      const img = imgRef.current;
      if (!img) throw new Error('No se encontró la imagen cargada');
      // ensure image is loaded
      if (!img.complete) await new Promise((r, rej) => { img.onload = r; img.onerror = () => rej(new Error('No se pudo cargar la imagen')); });

      const local = await classifyOffline(img);
      setLocalLabels(local.rawLabels);
      let candidates = local.candidates;
      const warnings: string[] = [
        'Identificación local/offline: se usa modelo en el dispositivo (TF.js/MobileNet) + catálogo local de flores de Colombia. La precisión puede variar.',
      ];

      // 2) FALLBACK EXTERNO solo si no se encuentra/confianza baja
      let externalUsed = false;
      if (shouldFallbackToExternal(candidates)) {
        setStatus('No hubo coincidencia local confiable. Consultando proveedor externo como respaldo...');
        try {
          const res = await fetch('/api/identify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageBase64: imageDataUrl, organ: 'flower' }),
          });
          const data = await res.json();
          if (res.ok && data?.candidates?.length) {
            const ext = data as IdentifyResponse;
            // merge: keep local first, append external not duplicated
            const seen = new Set(candidates.map((c) => (c.scientificName || '').toLowerCase()));
            for (const c of ext.candidates || []) {
              const key = (c.scientificName || '').toLowerCase();
              if (!key || !seen.has(key)) {
                candidates.push(c);
                if (key) seen.add(key);
              }
            }
            warnings.push('Se usó proveedor externo como respaldo porque no hubo coincidencia local confiable.');
            if (ext.warnings?.length) warnings.push(...ext.warnings);
            externalUsed = true;
            setUsedExternal(true);
          } else {
            warnings.push('No se pudo obtener respaldo externo; se muestran resultados locales.');
          }
        } catch {
          warnings.push('Sin conexión o error del proveedor externo; se muestran resultados locales.');
        }
      } else {
        warnings.push('Coincidencia encontrada en la BD local del dispositivo. No se usó proveedor externo.');
      }

      const sorted = [...candidates].sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 8);
      setSelectedIndex(0);
      setResult({ provider: externalUsed ? 'local+externo' : 'local-offline', candidates: sorted, warnings, usedMock: false });
      setStatus(null);
    } catch (e: any) {
      setError(e?.message || 'No se pudo identificar la flor.');
      setStatus(null);
    } finally {
      setLoading(false);
    }
  }

  async function buscarExterno() {
    if (!imageDataUrl) return;
    setExternalLoading(true);
    setError(null);
    try {
      setStatus('Consultando proveedor externo...');
      const res = await fetch('/api/identify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: imageDataUrl, organ: 'flower' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Error en proveedor externo');
      const ext = data as IdentifyResponse;
      setResult((prev) => {
        const base = prev?.candidates || [];
        const seen = new Set(base.map((c) => (c.scientificName || '').toLowerCase()));
        const merged = [...base];
        for (const c of ext.candidates || []) {
          const key = (c.scientificName || '').toLowerCase();
          if (!key || !seen.has(key)) { merged.push(c); if (key) seen.add(key); }
        }
        const sorted = merged.sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 8);
        const warnings = [...(prev?.warnings || []), ...(ext.warnings || []), `Búsqueda externa manual: proveedor ${ext.provider}.`];
        return { provider: `local+${ext.provider}`, candidates: sorted, warnings, usedMock: ext.usedMock };
      });
      setSelectedIndex(0);
      setUsedExternal(true);
      setStatus(null);
    } catch (e: any) {
      setError(e?.message || 'No se pudo consultar el proveedor externo.');
      setStatus(null);
    } finally {
      setExternalLoading(false);
    }
  }

  const selectedCandidate = result?.candidates?.[selectedIndex] || result?.candidates?.[0];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-forest-600 dark:text-forest-300">Identificación de flores (Colombia)</p>
        <h1 className="mt-1 text-2xl font-extrabold text-forest-900 dark:text-forest-50">¿Qué flor es esta?</h1>
        <p className="mt-2 text-sm text-forest-700 dark:text-forest-200">
          Sube una foto de la flor. La app intenta identificar primero con el <strong>modelo local offline</strong> (catálogo en el dispositivo) y solo usa un proveedor externo si no encuentra coincidencia confiable.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="card p-5 space-y-4">
          <div>
            <p className="label">Foto de la flor</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="btn-secondary cursor-pointer !py-3 text-sm">
                📷 Tomar foto
                <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => onFileChange(e.target.files?.[0])} />
              </label>
              <label className="btn-secondary cursor-pointer !py-3 text-sm">
                🖼️ Elegir de galería
                <input type="file" accept="image/*" className="hidden" onChange={(e) => onFileChange(e.target.files?.[0])} />
              </label>
            </div>
            <p className="mt-2 text-xs text-forest-600 dark:text-forest-300">Puedes usar la cámara o seleccionar una imagen guardada. Enfoca la flor con buena luz.</p>
          </div>

          {imageDataUrl && (
            <div className="overflow-hidden rounded-xl bg-forest-100 dark:bg-forest-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img ref={imgRef} src={imageDataUrl} alt="Vista previa" className="max-h-80 w-full object-contain" crossOrigin="anonymous" />
            </div>
          )}

          <button onClick={identify} disabled={!imageDataUrl || loading} className="btn-primary w-full text-base">
            {loading ? 'Identificando…' : 'Identificar flor (offline primero)'}
          </button>

          {status && <div className="rounded-xl border border-forest-200 bg-forest-50 px-4 py-3 text-sm text-forest-800 dark:border-forest-800 dark:bg-forest-900/40 dark:text-forest-100">{status}</div>}
          {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200">{error}</div>}

          <p className="text-xs text-forest-600 dark:text-forest-300">
            Nota: el modelo offline (TF.js/MobileNet) se descarga la primera vez y luego el navegador puede reutilizarlo en caché. El catálogo local es de flores de Colombia.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-forest-900 dark:text-forest-50">Resultados</h2>
            {result && <span className="text-xs text-forest-600 dark:text-forest-300">Fuente: {result.provider}</span>}
          </div>

          {!result && !loading && <div className="card p-6 text-sm text-forest-700 dark:text-forest-200"><p className="font-medium">Aquí verás los candidatos.</p><p className="mt-1">Primero se consulta el modelo local; si no hay coincidencia confiable, se usa el proveedor externo.</p></div>}
          {loading && <div className="card p-6 text-sm text-forest-700 dark:text-forest-200">Analizando la foto…</div>}

          {result?.warnings?.length ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-100">
              {result.warnings.map((w, i) => <p key={i}>{w}</p>)}
            </div>
          ) : null}

          {localLabels.length > 0 && (
            <div className="card p-4">
              <p className="text-xs font-semibold text-forest-700 dark:text-forest-200">Señales del modelo local (offline)</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {localLabels.map((l, i) => <span key={i} className="chip">{l.label} ({Math.round(l.prob * 100)}%)</span>)}
              </div>
            </div>
          )}

          {result?.candidates?.length ? (
            <div className="space-y-3">
              {result.candidates.map((c, i) => (
                <CandidateCard key={`${c.scientificName}-${i}`} c={c} rank={i + 1} selected={i === selectedIndex} onSelect={() => setSelectedIndex(i)} />
              ))}
            </div>
          ) : result && !loading ? (
            <div className="card p-6 text-sm text-forest-700 dark:text-forest-200">No se encontraron candidatos. Prueba con otra foto o usa la <Link href="/guide" className="underline">guía rápida</Link>.</div>
          ) : null}

          {result && (
            <div className="card p-4 space-y-3">
              <p className="text-sm font-semibold text-forest-900 dark:text-forest-50">¿Ninguna coincide?</p>
              <p className="text-xs text-forest-700 dark:text-forest-200">Puedes consultar el proveedor externo configurado o buscar manualmente en otras plataformas.</p>
              <button onClick={buscarExterno} disabled={externalLoading || !imageDataUrl} className="btn-secondary w-full">
                {externalLoading ? 'Consultando externo…' : 'Buscar con proveedor externo (PlantNet/iNaturalist)'}
              </button>
              <div className="flex flex-wrap gap-2">
                <a href="https://identify.plantnet.org/es" target="_blank" rel="noreferrer" className="btn-secondary !px-3 !py-2 text-sm">Abrir Pl@ntNet ↗</a>
                <a href="https://www.inaturalist.org/observations/identify" target="_blank" rel="noreferrer" className="btn-secondary !px-3 !py-2 text-sm">Abrir iNaturalist ↗</a>
                <a href="https://www.google.com/search?tbm=isch&q=flor+Quind%C3%ADo+Colombia" target="_blank" rel="noreferrer" className="btn-secondary !px-3 !py-2 text-sm">Buscar en Google ↗</a>
              </div>
              <p className="text-[11px] text-forest-600 dark:text-forest-300">Nota: si no configuraste API key, el proveedor externo usará modo demo. Los enlaces externos te permiten comparar manualmente con tu foto.</p>
            </div>
          )}

          {selectedCandidate && (
            <div className="card p-4">
              <p className="text-sm font-semibold text-forest-900 dark:text-forest-50">Flor seleccionada</p>
              <p className="mt-1 text-sm text-forest-700 dark:text-forest-200">
                <strong>{selectedCandidate.commonName || selectedCandidate.plant?.commonNames?.[0] || selectedCandidate.scientificName}</strong> ({selectedCandidate.scientificName}) — {formatPercent(selectedCandidate.score)}
              </p>
              <p className="mt-1 text-xs text-forest-600 dark:text-forest-300">Si no es la correcta, toca “✅ Esta es la correcta” en otra opción de la lista.</p>
              <Link href={`/sightings?${selectedCandidate.plant?.slug ? `plant=${encodeURIComponent(selectedCandidate.plant.slug)}&` : ''}name=${encodeURIComponent(selectedCandidate.commonName || selectedCandidate.plant?.commonNames?.[0] || '')}&sciname=${encodeURIComponent(selectedCandidate.scientificName)}&confidence=${selectedCandidate.score}${photoUploadedAt ? `&uploadedAt=${encodeURIComponent(photoUploadedAt)}` : ''}${(selectedCandidate.images?.[0]?.url || selectedCandidate.plant?.imageUrl) ? `&img=${encodeURIComponent((selectedCandidate.images?.[0]?.url || selectedCandidate.plant?.imageUrl) as string)}` : ''}`} className="btn-primary mt-3 w-full">
                Guardar en bitácora
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
