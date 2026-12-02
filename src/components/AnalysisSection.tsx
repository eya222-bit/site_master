import { useState } from 'react';
import {
  EXISTING_PROCESS,
  CRITIQUE_POINTS,
  SOLUTION_MODULES,
  BEFORE_AFTER_COMPARISON,
  type CritiquePoint,
} from '../data/conceptionData';

const AXES: Array<'Tous' | CritiquePoint['axis']> = [
  'Tous',
  'Opérationnel',
  'Fiabilité',
  'Transparence',
  'Sécurité',
];

export function AnalysisSection() {
  const [selectedAxis, setSelectedAxis] = useState<'Tous' | CritiquePoint['axis']>('Tous');

  const filteredCritiques =
    selectedAxis === 'Tous'
      ? CRITIQUE_POINTS
      : CRITIQUE_POINTS.filter((c) => c.axis === selectedAxis);

  return (
    <div className="space-y-20">
      {/* 01. Étude de l'existant */}
      <section id="existant" className="scroll-mt-24 space-y-8">
        <div className="max-w-3xl space-y-3">
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
            01 · Analyse préalable
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
            Étude de l’existant
          </h2>
          <p className="text-base leading-relaxed text-zinc-600">
            Actuellement, la gestion des candidatures en Master repose sur un enchaînement
            hybride de supports papier, de formulaires génériques et de feuilles de calcul
            locales. L’observation du circuit actuel met en évidence cinq étapes séquentielles.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#E5E2DC] bg-white">
          <div className="divide-y divide-[#E5E2DC]">
            {EXISTING_PROCESS.map((step) => (
              <div
                key={step.phase}
                className="grid gap-4 p-6 transition-colors hover:bg-[#FAF9F6]/70 md:grid-cols-12 md:gap-6 print-avoid-break"
              >
                <div className="md:col-span-3 space-y-1">
                  <div className="font-mono text-xs font-medium text-[#1E3A8A] tabular-nums">
                    {step.phase}
                  </div>
                  <h3 className="font-sans text-base font-semibold text-zinc-900">
                    {step.title}
                  </h3>
                  <div className="text-xs text-zinc-500">{step.actor}</div>
                </div>

                <div className="md:col-span-5 space-y-1.5">
                  <div className="text-xs font-medium text-zinc-500">
                    Support utilisé : <span className="text-zinc-800">{step.support}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-zinc-600">{step.description}</p>
                </div>

                <div className="md:col-span-4 rounded-lg bg-[#FAF9F6] p-3.5 border border-[#ECE9E2]">
                  <div className="text-xs font-medium text-amber-800">
                    Point de friction observé
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-700">{step.friction}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 02. Critique de l'existant */}
      <section id="critique" className="scroll-mt-24 space-y-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
              02 · Diagnostic
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
              Critique de l’existant
            </h2>
            <p className="text-base leading-relaxed text-zinc-600">
              L’audit du processus actuel révèle des limites structurelles affectant la
              qualité de service, la fiabilité des classements et la protection des données.
            </p>
          </div>

          <div
            className="no-print inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#E5E2DC] bg-white p-1"
            role="tablist"
            aria-label="Filtrer les critiques par axe"
          >
            {AXES.map((axis) => (
              <button
                key={axis}
                type="button"
                role="tab"
                aria-selected={selectedAxis === axis}
                onClick={() => setSelectedAxis(axis)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedAxis === axis
                    ? 'bg-[#1E3A8A] text-white'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                }`}
              >
                {axis}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {filteredCritiques.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-[#E5E2DC] bg-white p-6 print-avoid-break"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <span className="font-mono font-medium text-zinc-800 tabular-nums">
                    {item.id}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.axis}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      item.severity === 'Critique'
                        ? 'font-medium text-red-700'
                        : 'font-medium text-amber-700'
                    }
                  >
                    Gravité : {item.severity}
                  </span>
                </div>

                <h3 className="font-sans text-lg font-semibold text-zinc-900">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-zinc-600">{item.observation}</p>
              </div>

              <div className="mt-5 border-t border-[#ECE9E2] pt-3.5 text-sm text-zinc-700">
                <span className="font-medium text-zinc-900">Impact : </span>
                {item.impact}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 03. Solution proposée */}
      <section id="solution" className="scroll-mt-24 space-y-10">
        <div className="max-w-3xl space-y-3">
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
            03 · Architecture cible
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
            Solution proposée
          </h2>
          <p className="text-base leading-relaxed text-zinc-600">
            Nous proposons la conception d’une plateforme web centralisée et sécurisée
            couvrant l’intégralité du cycle d’admission en Master : de la publication des
            offres jusqu’à l’inscription administrative définitive et la gestion automatisée
            des repêchages.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {SOLUTION_MODULES.map((mod) => (
            <div
              key={mod.id}
              className="rounded-xl border border-[#E5E2DC] bg-white p-6 space-y-4 print-avoid-break"
            >
              <div className="space-y-1.5">
                <div className="font-mono text-xs font-medium text-[#1E3A8A] tabular-nums">
                  {mod.id}
                </div>
                <h3 className="font-sans text-lg font-semibold text-zinc-900">
                  {mod.title}
                </h3>
                <p className="text-sm text-zinc-600">{mod.objective}</p>
              </div>

              <ul className="space-y-2 border-t border-[#ECE9E2] pt-4 text-sm text-zinc-700">
                {mod.capabilities.map((cap, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1E3A8A]" />
                    <span className="leading-relaxed">{cap}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Matrice comparative Avant / Après */}
        <div className="overflow-hidden rounded-xl border border-[#E5E2DC] bg-white print-avoid-break">
          <div className="border-b border-[#E5E2DC] bg-[#FAF9F6] px-6 py-4">
            <h3 className="font-sans text-base font-semibold text-zinc-900">
              Synthèse comparative : Processus actuel vs Solution proposée
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E2DC] text-xs font-medium text-zinc-500">
                  <th className="px-6 py-3.5">Critère</th>
                  <th className="px-6 py-3.5">Existant (Avant)</th>
                  <th className="px-6 py-3.5">Plateforme cible (Après)</th>
                  <th className="px-6 py-3.5">Gain attendu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE9E2]">
                {BEFORE_AFTER_COMPARISON.map((row) => (
                  <tr key={row.criterion} className="hover:bg-[#FAF9F6]/60">
                    <td className="px-6 py-4 font-medium text-zinc-900">{row.criterion}</td>
                    <td className="px-6 py-4 text-zinc-600">{row.before}</td>
                    <td className="px-6 py-4 text-zinc-800">{row.after}</td>
                    <td className="px-6 py-4 font-medium text-[#1E3A8A] tabular-nums">
                      {row.gain}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
