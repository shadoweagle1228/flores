'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { seedPlants } from '@/data/seed-plants';
import { HABIT_OPTIONS, LEAF_OPTIONS, FLOWER_COLOR_OPTIONS, REGION_DESCRIPTIONS, ELEVATION_OPTIONS, REGIONS_CO } from '@/lib/constants';
import { matchPlantsByGuide } from '@/lib/utils';
import type { GuideAnswers } from '@/lib/types';

const STEPS = [
  { key: 'habit', title: '¿Cómo es el porte?', help: 'Elige la forma general de la planta.' },
  { key: 'leafShape', title: '¿Cómo es la hoja?', help: 'Observa la forma principal de la hoja.' },
  { key: 'flowerColor', title: '¿De qué color es la flor?', help: 'Si no ves flor, elige el más cercano o salta.' },
  { key: 'region', title: '¿En qué región de Colombia estás?', help: 'Esto ayuda mucho a acotar especies.' },
  { key: 'elevationBand', title: '¿A qué altitud aproximada?', help: 'La elevación en Colombia cambia mucho la flora.' },
] as const;

type StepKey = typeof STEPS[number]['key'];

export default function GuidePage() {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<GuideAnswers>({});

  const step = STEPS[stepIndex];
  const progress = Math.round(((stepIndex + 1) / STEPS.length) * 100);

  const matches = useMemo(() => matchPlantsByGuide(seedPlants, answers), [answers]);
  const topMatches = matches.slice(0, 6);

  function setAnswer(key: StepKey, value: string) {
    setAnswers((prev) => ({ ...prev, [key]: prev[key] === value ? '' : value }));
  }

  function next() { setStepIndex((i) => Math.min(STEPS.length - 1, i + 1)); }
  function back() { setStepIndex((i) => Math.max(0, i - 1)); }
  function reset() { setAnswers({}); setStepIndex(0); }

  function OptionGrid({ options, keyName }: { options: readonly { value: string; label: string }[]; keyName: StepKey }) {
    const current = (answers as any)[keyName] || '';
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {options.map((opt) => {
          const active = current === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => setAnswer(keyName, opt.value)}
              className={`rounded-2xl border px-4 py-4 text-left text-sm font-semibold transition min-h-[64px] ${active ? 'border-forest-500 bg-forest-50 ring-2 ring-forest-300 dark:bg-forest-900/60 dark:border-forest-400' : 'border-forest-200 bg-white hover:bg-forest-50 dark:border-forest-700 dark:bg-transparent dark:hover:bg-forest-900/40'}`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    );
  }

  function renderStep() {
    switch (step.key) {
      case 'habit':
        return <OptionGrid options={HABIT_OPTIONS} keyName="habit" />;
      case 'leafShape':
        return <OptionGrid options={LEAF_OPTIONS} keyName="leafShape" />;
      case 'flowerColor':
        return <OptionGrid options={FLOWER_COLOR_OPTIONS} keyName="flowerColor" />;
      case 'region':
        return (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {REGIONS_CO.map((r) => {
              const active = answers.region === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setAnswer('region', r)}
                  className={`rounded-2xl border px-4 py-4 text-left transition ${active ? 'border-forest-500 bg-forest-50 ring-2 ring-forest-300 dark:bg-forest-900/60' : 'border-forest-200 hover:bg-forest-50 dark:border-forest-700 dark:hover:bg-forest-900/40'}`}
                >
                  <span className="block text-sm font-semibold">{r}</span>
                  <span className="mt-1 block text-xs text-forest-600 dark:text-forest-300">{REGION_DESCRIPTIONS[r]}</span>
                </button>
              );
            })}
          </div>
        );
      case 'elevationBand':
        return <OptionGrid options={ELEVATION_OPTIONS} keyName="elevationBand" />;
      default:
        return null;
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-forest-600 dark:text-forest-300">Identificación guiada</p>
        <h1 className="mt-1 text-2xl font-extrabold text-forest-900 dark:text-forest-50">Guía rápida paso a paso</h1>
        <p className="mt-2 text-sm text-forest-700 dark:text-forest-200">
          Observa la planta y responde lo que puedas. No hace falta completar todo; cada pista mejora el resultado.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="card p-5">
          <div className="mb-4">
            <div className="mb-2 flex items-center justify-between text-xs text-forest-600 dark:text-forest-300">
              <span>Paso {stepIndex + 1} de {STEPS.length}</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-forest-100 dark:bg-forest-900">
              <div className="h-full rounded-full bg-forest-500 transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <h2 className="text-xl font-bold text-forest-900 dark:text-forest-50">{step.title}</h2>
          <p className="mt-1 text-sm text-forest-700 dark:text-forest-200">{step.help}</p>

          <div className="mt-5">{renderStep()}</div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={back} disabled={stepIndex === 0} className="btn-secondary">Atrás</button>
            {stepIndex < STEPS.length - 1 ? (
              <button onClick={next} className="btn-primary">Siguiente</button>
            ) : (
              <button onClick={() => setStepIndex(0)} className="btn-primary">Revisar pasos</button>
            )}
            <button onClick={reset} className="btn-secondary">Limpiar</button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-forest-900 dark:text-forest-50">Coincidencias</h2>
            <span className="text-xs text-forest-600 dark:text-forest-300">{topMatches.length} sugerencias</span>
          </div>

          {topMatches.length === 0 ? (
            <div className="card p-6 text-sm text-forest-700 dark:text-forest-200">
              Selecciona al menos una característica para ver especies posibles.
            </div>
          ) : (
            <div className="space-y-3">
              {topMatches.map((m, idx) => (
                <Link key={m.plant.id} href={`/species/${m.plant.slug}`} className="card block p-4 hover:bg-forest-50/60 dark:hover:bg-forest-900/30">
                  <div className="flex gap-4">
                    <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-forest-100 dark:bg-forest-900">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={m.plant.imageUrl} alt={m.plant.commonNames[0]} className="h-full w-full object-cover" loading="lazy" onError={(e:any)=>{e.currentTarget.onerror=null;e.currentTarget.src="/icons/icon-512.svg";}} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-forest-500">#{idx + 1}</span>
                        <span className="chip">{m.score} pts</span>
                        {m.plant.endemic && <span className="chip">Endémica</span>}
                      </div>
                      <h3 className="mt-1 font-bold text-forest-900 dark:text-forest-50">{m.plant.commonNames[0]}</h3>
                      <p className="text-sm italic text-forest-700 dark:text-forest-300">{m.plant.scientificName}</p>
                      {m.reasons.length > 0 && (
                        <p className="mt-1 text-xs text-forest-600 dark:text-forest-300">Coincide en: {m.reasons.join(' · ')}</p>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-100">
            La guía usa el catálogo semilla local (funciona sin conexión). Para mayor precisión, confirma con la ficha de especie y una referencia externa.
          </div>
        </div>
      </div>
    </div>
  );
}
