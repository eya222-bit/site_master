import { useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import type { CampaignInfo, MasterProgram } from '../types/portal';

export function PortalCatalogue({
  campaign,
  masters,
  loading,
  onApplyClick,
}: {
  campaign: CampaignInfo | null;
  masters: MasterProgram[];
  loading: boolean;
  onApplyClick: (masterId: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'Tous' | 'Recherche' | 'Professionnel'>('Tous');

  const filtered = masters.filter((m) => {
    const matchesType = typeFilter === 'Tous' || m.type === typeFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      m.title.toLowerCase().includes(q) ||
      m.department.toLowerCase().includes(q) ||
      m.code.toLowerCase().includes(q);
    return matchesType && matchesQuery;
  });

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="space-y-8 border-b border-[#E5E2DC] pb-10">
        <div className="max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-zinc-500">
            <span>{campaign?.name || 'Campagne d’Admission en Master'}</span>
            <span aria-hidden="true">·</span>
            <span>
              {campaign?.open ? 'Inscriptions ouvertes' : 'Campagne clôturée'}
            </span>
            {campaign?.deadline && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Clôture le {campaign.deadline}</span>
              </>
            )}
          </div>

          <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl leading-[1.12] [text-wrap:balance]">
            Portail de Pré-inscription et Sélection en Master
          </h1>

          <p className="text-base sm:text-lg leading-relaxed text-zinc-600">
            Consultez les parcours de Master ouverts, déposez votre dossier académique
            en ligne avec calcul transparent du score de mérite et suivez votre
            admission en temps réel.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-[#E5E2DC] bg-white p-5">
            <div className="font-mono text-2xl font-semibold text-zinc-900 tabular-nums">
              {masters.length}
            </div>
            <div className="mt-1 text-sm font-medium text-zinc-700">Parcours ouverts</div>
            <div className="mt-0.5 text-xs text-zinc-500">Recherche &amp; Professionnel</div>
          </div>
          <div className="rounded-xl border border-[#E5E2DC] bg-white p-5">
            <div className="font-mono text-2xl font-semibold text-zinc-900 tabular-nums">
              {masters.reduce((acc, m) => acc + m.capacity, 0)}
            </div>
            <div className="mt-1 text-sm font-medium text-zinc-700">Places pédagogiques</div>
            <div className="mt-0.5 text-xs text-zinc-500">Capacité d’accueil globale</div>
          </div>
          <div className="rounded-xl border border-[#E5E2DC] bg-white p-5">
            <div className="font-mono text-2xl font-semibold text-zinc-900 tabular-nums">
              {masters.reduce((acc, m) => acc + (m.applicantCount || 0), 0)}
            </div>
            <div className="mt-1 text-sm font-medium text-zinc-700">Dossiers déposés</div>
            <div className="mt-0.5 text-xs text-zinc-500">Suivi centralisé en direct</div>
          </div>
          <div className="rounded-xl border border-[#E5E2DC] bg-white p-5">
            <div className="font-mono text-2xl font-semibold text-[#1E3A8A] tabular-nums">
              4 rôles
            </div>
            <div className="mt-1 text-sm font-medium text-zinc-700">Workflow complet</div>
            <div className="mt-0.5 text-xs text-zinc-500">React + API Spring Boot</div>
          </div>
        </div>
      </section>

      {/* Master Catalog */}
      <section className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-zinc-900">
              Offres de formation en Master
            </h2>
            <p className="text-sm text-zinc-500">
              Sélectionnez un parcours pour consulter ses critères ou démarrer une candidature.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher un Master..."
                aria-label="Rechercher un Master"
                className="h-9 w-56 rounded-lg border border-[#E5E2DC] bg-white pl-9 pr-3 text-sm focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>

            <div
              className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DC] bg-white p-1"
              role="tablist"
              aria-label="Filtrer par type de Master"
            >
              {(['Tous', 'Recherche', 'Professionnel'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={typeFilter === t}
                  onClick={() => setTypeFilter(t)}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    typeFilter === t
                      ? 'bg-[#1E3A8A] text-white'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-5 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-56 animate-pulse rounded-xl border border-[#E5E2DC] bg-white p-6"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-[#E5E2DC] bg-white p-10 text-center text-sm text-zinc-500">
            Aucun parcours de Master ne correspond à vos critères de recherche.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filtered.map((master) => (
              <article
                key={master.id}
                className="flex flex-col justify-between rounded-xl border border-[#E5E2DC] bg-white p-6"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                    <span className="font-mono font-medium text-[#1E3A8A]">
                      {master.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{master.department}</span>
                    <span aria-hidden="true">·</span>
                    <span>Master {master.type}</span>
                    <span aria-hidden="true">·</span>
                    <span className={master.isOpen ? 'text-emerald-700 font-medium' : 'text-zinc-500'}>
                      {master.isOpen ? 'Ouvert' : 'Fermé'}
                    </span>
                  </div>

                  <h3 className="font-sans text-lg font-semibold text-zinc-900">
                    {master.title}
                  </h3>

                  <p className="text-sm text-zinc-600 leading-relaxed">
                    <span className="font-medium text-zinc-800">Prérequis : </span>
                    {master.prerequisites}
                  </p>
                </div>

                <div className="mt-5 space-y-4 border-t border-[#ECE9E2] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600 tabular-nums">
                    <span>
                      Formule :{' '}
                      <span className="font-mono text-zinc-800">
                        {Math.round(master.weights.s1s4 * 100)}% (S1–S4) +{' '}
                        {Math.round(master.weights.s5s6 * 100)}% (S5–S6)
                      </span>
                    </span>
                    <span>
                      Quota : <strong className="text-zinc-900">{master.capacity}</strong> places
                      {' · '}
                      <strong className="text-zinc-900">{master.applicantCount ?? 0}</strong>{' '}
                      candidats
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-zinc-500 tabular-nums">
                      Date limite : {master.deadline}
                    </span>
                    <button
                      type="button"
                      disabled={!master.isOpen || !campaign?.open}
                      onClick={() => onApplyClick(master.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Postuler</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
