import { useState } from 'react';
import { Search } from 'lucide-react';
import {
  FUNCTIONAL_REQUIREMENTS,
  NON_FUNCTIONAL_REQUIREMENTS,
  type FunctionalReq,
  type NonFunctionalReq,
} from '../data/conceptionData';

const ACTOR_FILTERS: Array<'Tous' | FunctionalReq['actor']> = [
  'Tous',
  'Candidat',
  'Commission',
  'Scolarité',
  'Administrateur',
];

const NFR_FILTERS: Array<'Toutes' | NonFunctionalReq['category']> = [
  'Toutes',
  'Sécurité',
  'Performance',
  'Ergonomie',
  'Fiabilité',
  'Maintenabilité',
];

export function RequirementsSection() {
  const [actorFilter, setActorFilter] = useState<'Tous' | FunctionalReq['actor']>('Tous');
  const [searchQuery, setSearchQuery] = useState('');
  const [nfrFilter, setNfrFilter] = useState<'Toutes' | NonFunctionalReq['category']>('Toutes');

  const filteredFR = FUNCTIONAL_REQUIREMENTS.filter((req) => {
    const matchesActor = actorFilter === 'Tous' || req.actor === actorFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      req.id.toLowerCase().includes(q) ||
      req.title.toLowerCase().includes(q) ||
      req.description.toLowerCase().includes(q) ||
      req.module.toLowerCase().includes(q);
    return matchesActor && matchesQuery;
  });

  const filteredNFR =
    nfrFilter === 'Toutes'
      ? NON_FUNCTIONAL_REQUIREMENTS
      : NON_FUNCTIONAL_REQUIREMENTS.filter((item) => item.category === nfrFilter);

  return (
    <section id="besoins" className="scroll-mt-24 space-y-16">
      {/* Besoins fonctionnels */}
      <div className="space-y-8">
        <div className="max-w-3xl space-y-3">
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
            04 · Spécification des exigences
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
            Besoins fonctionnels et non fonctionnels
          </h2>
          <p className="text-base leading-relaxed text-zinc-600">
            Le cahier des exigences formalise les fonctionnalités attendues par chaque acteur
            métier ainsi que les contraintes techniques de qualité, sécurité et performance.
          </p>
        </div>

        <div className="space-y-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <h3 className="font-sans text-xl font-semibold text-zinc-900">
                4.1 Besoins fonctionnels ({filteredFR.length} / {FUNCTIONAL_REQUIREMENTS.length})
              </h3>
              <p className="text-sm text-zinc-500">
                Classés par acteur du système et niveau de priorité.
              </p>
            </div>

            <div className="no-print flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher un besoin..."
                  aria-label="Rechercher un besoin fonctionnel"
                  className="h-9 w-56 rounded-lg border border-[#E5E2DC] bg-white pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>

              <div
                className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#E5E2DC] bg-white p-1"
                role="tablist"
                aria-label="Filtrer par acteur"
              >
                {ACTOR_FILTERS.map((actor) => (
                  <button
                    key={actor}
                    type="button"
                    role="tab"
                    aria-selected={actorFilter === actor}
                    onClick={() => setActorFilter(actor)}
                    className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      actorFilter === actor
                        ? 'bg-[#1E3A8A] text-white'
                        : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                    }`}
                  >
                    {actor}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E5E2DC] bg-white">
            {filteredFR.length === 0 ? (
              <div className="p-8 text-center text-sm text-zinc-500">
                Aucun besoin fonctionnel ne correspond à votre recherche.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E5E2DC] bg-[#FAF9F6] text-xs font-medium text-zinc-500">
                      <th className="px-5 py-3.5 w-24">ID</th>
                      <th className="px-5 py-3.5 w-36">Acteur</th>
                      <th className="px-5 py-3.5 w-36">Module</th>
                      <th className="px-5 py-3.5">Exigence fonctionnelle</th>
                      <th className="px-5 py-3.5 w-28 text-right">Priorité</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECE9E2]">
                    {filteredFR.map((req) => (
                      <tr key={req.id} className="align-top hover:bg-[#FAF9F6]/60 print-avoid-break">
                        <td className="px-5 py-4 font-mono text-xs font-medium text-[#1E3A8A] tabular-nums">
                          {req.id}
                        </td>
                        <td className="px-5 py-4 font-medium text-zinc-800">{req.actor}</td>
                        <td className="px-5 py-4 text-zinc-500">{req.module}</td>
                        <td className="px-5 py-4 space-y-1">
                          <div className="font-medium text-zinc-900">{req.title}</div>
                          <p className="text-zinc-600 leading-relaxed">{req.description}</p>
                        </td>
                        <td className="px-5 py-4 text-right font-medium tabular-nums">
                          <span
                            className={
                              req.priority === 'Haute'
                                ? 'text-zinc-900'
                                : req.priority === 'Moyenne'
                                  ? 'text-zinc-600'
                                  : 'text-zinc-500'
                            }
                          >
                            {req.priority}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Besoins non fonctionnels */}
      <div className="space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
            <h3 className="font-sans text-xl font-semibold text-zinc-900">
              4.2 Besoins non fonctionnels
            </h3>
            <p className="text-sm text-zinc-500">
              Exigences de qualité logicielle, sécurité, tenue en charge et accessibilité.
            </p>
          </div>

          <div
            className="no-print inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#E5E2DC] bg-white p-1"
            role="tablist"
            aria-label="Filtrer par catégorie non fonctionnelle"
          >
            {NFR_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={nfrFilter === cat}
                onClick={() => setNfrFilter(cat)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  nfrFilter === cat
                    ? 'bg-[#1E3A8A] text-white'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredNFR.map((nfr) => (
            <article
              key={nfr.id}
              className="flex flex-col justify-between rounded-xl border border-[#E5E2DC] bg-white p-6 print-avoid-break"
            >
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <span className="font-mono font-medium text-[#1E3A8A] tabular-nums">
                    {nfr.id}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-zinc-700">{nfr.category}</span>
                </div>
                <h4 className="font-sans text-base font-semibold text-zinc-900">
                  {nfr.title}
                </h4>
                <p className="text-sm leading-relaxed text-zinc-600">{nfr.description}</p>
              </div>

              <div className="mt-4 border-t border-[#ECE9E2] pt-3 font-mono text-xs text-zinc-700 tabular-nums">
                {nfr.metric}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
