'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { IdentificationCandidate, IdentifyResponse, PlantPart } from '@/lib/types';
import { confidenceLabel, confidenceTone, formatPercent } from '@/lib/utils';

const ORGANS: { value: PlantPart; label: string; hint: string }[] = [
  { value: 'hoja', label: 'Hoja', hint: 'Forma y borde' },
  { value: 'flor', label: 'Flor', hint: 'Color y forma' },
  { value: 'fruto', label: 'Fruto', hint: 'Tamaño y tipo' },
  { value: 'corteza', label: 'Corteza', hint: 'Textura/tronco' },
  { value: 'habito', label: 'Hábito completo', hint: 'Árbol completo' },
];

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
    reader.readAsDataURL(file);
  });
}

async function downscaleImage(dataUrl: string, maxSize = 1280): Promise<string> {
  // Downscale in browser to keep payload manageable for API routes.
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
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${styles}`}>
      {formatPercent(score)} · {confidenceLabel(score)}
    </span>
  );
}

function CandidateCard({ c, rank }: { c: IdentificationCandidate; rank: number }) {
  const plant = c.plant;
  return (
    <div className="card overflow-hidden p-4">
      <div className="flex gap-4">
        <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl bg-forest-100 dark:bg-forest-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.images?.[0]?.url || plant?.imageUrl || '/icons/icon-192.svg'} alt={c.commonName || c.scientificName} className="h-full w-full object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-forest-500">#{rank}</span>
            <ConfidenceBadge score={c.score} />
            <span className="chip">{c.source}</span>
          </div>
          <h3 className="mt-1 text-lg font-bold text-forest-900 dark:text-forest-50">
            {c.commonName || plant?.commonNames?.[0] || 'Candidato'}
          </h3>
          <p className="text-sm italic text-forest-700 dark:text-forest-300">{c.scientificName}</p>
          {plant && (
            <p className="mt-1 text-xs text-forest-600 dark:text-forest-300">
              {plant.family} · {plant.native ? (plant.endemic ? 'Endémica de CO' : 'Nativa') : 'Introducida'} · {plant.regions.join(', ')}
            </p>
          )}
        </div>
      </div>

      {/* Visual comparison / organ images */}
      {c.images && c.images.length > 0 && (
        <div className="mt-3">
          <p className="mb-2 text-xs font-medium text-forest-600 dark:text-forest-300">Comparación visual (partes)</p>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {c.images.slice(0, 4).map((img, i) => (
              <div key={i} className="w-20 flex-shrink-0">
                <div className="h-20 overflow-hidden rounded-lg bg-forest-100 dark:bg-forest-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.organ || 'parte'} className="h-full w-full object-cover" />
                </div>
                <p className="mt-1 truncate text-[10px] text-forest-600 dark:text-forest-300">{img.organ || 'foto'}{img.credit ? ` · ${img.credit}` : ''}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {plant?.toxicOrMedicinalWarning && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200">
          {plant.toxicOrMedicinalWarning}
        </div>
      )}
      {c.notes && <p className="mt-2 text-xs text-forest-600 dark:text-forest-300">{c.notes}</p>}

      <div className="mt-3 flex flex-wrap gap-2">
        {plant && (
          <Link href={`/species/${plant.slug}`} className="btn-secondary !px-3 !py-2 text-sm">
            Ver ficha
          </Link>
        )}
        {(c.referenceUrl || plant?.referenceUrl) && (
          <a href={c.referenceUrl || plant?.referenceUrl} target="_blank" rel="noreferrer" className="btn-secondary !px-3 !py-2 text-sm">
            Referencia externa ↗
          </a>
        )}
      </div>
    </div>
  );
}

export default function IdentifyPage() {
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [photoUploadedAt, setPhotoUploadedAt] = useState<string | null>(null);
  const [organ, setOrgan] = useState<PlantPart>('hoja');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<IdentifyResponse | null>(null);

  const canSubmit = !!imageDataUrl && !loading;

  async function onFileChange(file?: File | null) {
    if (!file) return;
    setError(null);
    setResult(null);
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
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/identify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: imageDataUrl, organ }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Error al identificar');
      setResult(data as IdentifyResponse);
    } catch (e: any) {
      setError(e?.message || 'No se pudo identificar la planta. Revisa tu conexión o la configuración del proveedor.');
    } finally {
      setLoading(false);
    }
  }

  const top = result?.candidates?.[0];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-forest-600 dark:text-forest-300">Identificación por foto</p>
        <h1 className="mt-1 text-2xl font-extrabold text-forest-900 dark:text-forest-50">¿Qué planta es esta?</h1>
        <p className="mt-2 text-sm text-forest-700 dark:text-forest-200">
          Sube una foto clara. Para mejores resultados, fotografía una sola parte (hoja, flor, fruto o corteza) con buena luz.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="card p-5 space-y-4">
          <div>
            <label className="label" htmlFor="photo">Foto de la planta</label>
            <input
              id="photo"
              type="file"
              accept="image/*"
              capture="environment"
              className="block w-full text-sm text-forest-700 file:mr-3 file:rounded-lg file:border-0 file:bg-forest-100 file:px-4 file:py-2 file:font-semibold file:text-forest-800 hover:file:bg-forest-200 dark:text-forest-200 dark:file:bg-forest-900 dark:file:text-forest-100"
              onChange={(e) => onFileChange(e.target.files?.[0])}
            />
            <p className="mt-1 text-xs text-forest-600 dark:text-forest-300">Tip: en móvil puedes usar la cámara. La imagen se reduce antes de enviarse.</p>
          </div>

          {imageDataUrl && (
            <div className="overflow-hidden rounded-xl bg-forest-100 dark:bg-forest-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageDataUrl} alt="Vista previa" className="max-h-80 w-full object-contain" />
            </div>
          )}

          <div>
            <p className="label">¿Qué parte fotografiaste?</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {ORGANS.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => setOrgan(o.value)}
                  className={`rounded-xl border px-3 py-3 text-left transition ${organ === o.value ? 'border-forest-500 bg-forest-50 ring-2 ring-forest-300 dark:bg-forest-900/60' : 'border-forest-200 hover:bg-forest-50 dark:border-forest-700 dark:hover:bg-forest-900/40'}`}
                >
                  <span className="block text-sm font-semibold">{o.label}</span>
                  <span className="block text-[11px] text-forest-600 dark:text-forest-300">{o.hint}</span>
                </button>
              ))}
            </div>
          </div>

          <button onClick={identify} disabled={!canSubmit} className="btn-primary w-full text-base">
            {loading ? 'Identificando…' : 'Identificar planta'}
          </button>

          {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200">{error}</div>}

          <p className="text-xs text-forest-600 dark:text-forest-300">
            Privacidad: la foto se usa solo para la identificación en esta sesión. La bitácora se guarda localmente en tu dispositivo.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-forest-900 dark:text-forest-50">Resultados</h2>
            {result && <span className="text-xs text-forest-600 dark:text-forest-300">Proveedor: {result.provider}{result.usedMock ? ' (demo)' : ''}</span>}
          </div>

          {!result && !loading && (
            <div className="card p-6 text-sm text-forest-700 dark:text-forest-200">
              <p className="font-medium">Aquí verás los candidatos.</p>
              <p className="mt-1">Mostramos varias especies posibles con porcentaje de confianza para que compares antes de decidir.</p>
            </div>
          )}

          {loading && (
            <div className="card p-6 text-sm text-forest-700 dark:text-forest-200">
              Analizando la foto… Esto puede tardar unos segundos.
            </div>
          )}

          {result?.warnings?.length ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-100">
              {result.warnings.map((w, i) => <p key={i}>{w}</p>)}
            </div>
          ) : null}

          {result?.candidates?.length ? (
            <div className="space-y-3">
              {result.candidates.map((c, i) => (
                <CandidateCard key={`${c.scientificName}-${i}`} c={c} rank={i + 1} />
              ))}
            </div>
          ) : result && !loading ? (
            <div className="card p-6 text-sm text-forest-700 dark:text-forest-200">No se encontraron candidatos. Prueba con otra foto o usa la <Link href="/guide" className="underline">guía rápida</Link>.</div>
          ) : null}

          {top && (
            <div className="card p-4">
              <p className="text-sm font-semibold text-forest-900 dark:text-forest-50">¿Era esta planta?</p>
              <p className="mt-1 text-sm text-forest-700 dark:text-forest-200">Guárdala en tu bitácora con el nombre de quien la vio, la fecha y la variación (color/rasgo).</p>
              <Link href={`/sightings?${top.plant?.slug ? `plant=${encodeURIComponent(top.plant.slug)}&` : ''}name=${encodeURIComponent(top.commonName || top.plant?.commonNames[0] || '')}&sciname=${encodeURIComponent(top.scientificName)}&confidence=${top.score}${photoUploadedAt ? `&uploadedAt=${encodeURIComponent(photoUploadedAt)}` : ''}`} className="btn-primary mt-3 w-full">
                Guardar en bitácora
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
