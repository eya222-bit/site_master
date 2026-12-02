import { useState } from 'react';
import {
  USE_CASE_ACTORS,
  USE_CASE_NODES,
  USE_CASE_RELATIONS,
  type UseCaseNode,
} from '../data/conceptionData';

function ActorStickman({
  x,
  y,
  name,
  isSelected,
  onClick,
}: {
  x: number;
  y: number;
  name: string;
  isSelected: boolean;
  onClick: () => void;
}) {
  const stroke = isSelected ? '#1E3A8A' : '#27272A';
  const fill = isSelected ? '#EFF6FF' : '#FFFFFF';

  return (
    <g
      onClick={onClick}
      className="cursor-pointer group"
      role="button"
      tabIndex={0}
      aria-label={`Acteur ${name}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <circle cx={x} cy={y - 36} r={12} fill={fill} stroke={stroke} strokeWidth={2} />
      <line x1={x} y1={y - 24} x2={x} y2={y + 4} stroke={stroke} strokeWidth={2} />
      <line x1={x - 16} y1={y - 14} x2={x + 16} y2={y - 14} stroke={stroke} strokeWidth={2} />
      <line x1={x} y1={y + 4} x2={x - 13} y2={y + 24} stroke={stroke} strokeWidth={2} />
      <line x1={x} y1={y + 4} x2={x + 13} y2={y + 24} stroke={stroke} strokeWidth={2} />
      <text
        x={x}
        y={y + 44}
        textAnchor="middle"
        className="text-[12px] font-semibold fill-zinc-900 select-none"
      >
        {name}
      </text>
    </g>
  );
}

export function UseCaseDiagram() {
  const [selectedUseCaseId, setSelectedUseCaseId] = useState<string>('UC3');
  const [selectedActorId, setSelectedActorId] = useState<string | null>(null);

  const selectedUC: UseCaseNode =
    USE_CASE_NODES.find((u) => u.id === selectedUseCaseId) ?? USE_CASE_NODES[0];

  const handleActorClick = (actorId: string) => {
    setSelectedActorId((prev) => (prev === actorId ? null : actorId));
    const firstUC = USE_CASE_NODES.find((uc) => uc.actors.includes(actorId));
    if (firstUC) {
      setSelectedUseCaseId(firstUC.id);
    }
  };

  const handleUseCaseClick = (ucId: string) => {
    setSelectedUseCaseId(ucId);
    setSelectedActorId(null);
  };

  const isUCHighlighted = (uc: UseCaseNode) => {
    if (selectedActorId) return uc.actors.includes(selectedActorId);
    return uc.id === selectedUseCaseId;
  };

  const getActorAnchor = (actorId: string) => {
    const actor = USE_CASE_ACTORS.find((a) => a.id === actorId)!;
    return actor.side === 'left'
      ? { x: actor.x + 22, y: actor.y - 6 }
      : { x: actor.x - 22, y: actor.y - 6 };
  };

  const getUCEdgePoint = (uc: UseCaseNode, actorSide: 'left' | 'right') => {
    if (uc.id === 'UC1') {
      return actorSide === 'left'
        ? { x: uc.x - uc.rx, y: uc.y }
        : { x: uc.x + uc.rx, y: uc.y };
    }
    return actorSide === 'left'
      ? { x: uc.x - uc.rx, y: uc.y }
      : { x: uc.x + uc.rx, y: uc.y };
  };

  return (
    <section id="usecase" className="scroll-mt-24 space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-3xl space-y-3">
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
            05 · Modélisation statique UML 2.5
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
            Diagramme de cas d’utilisation
          </h2>
          <p className="text-base leading-relaxed text-zinc-600">
            Vue globale des interactions entre les quatre acteurs et la plateforme
            d’inscription en Master. Cliquez sur un acteur pour filtrer ses interactions
            ou sur un cas d’utilisation pour afficher sa fiche descriptive détaillée.
          </p>
        </div>

        {selectedActorId && (
          <button
            type="button"
            onClick={() => setSelectedActorId(null)}
            className="no-print self-start rounded-lg border border-[#E5E2DC] bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 whitespace-nowrap shrink-0"
          >
            Réinitialiser le filtre acteur
          </button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Interactive UML Canvas */}
        <div className="lg:col-span-8 rounded-xl border border-[#E5E2DC] bg-white p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#ECE9E2] pb-3 text-xs text-zinc-500">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-2">
                <span className="inline-block h-0.5 w-6 bg-zinc-500" />
                Association Acteur–Cas
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="inline-block h-0.5 w-6 border-t-2 border-dashed border-[#1E3A8A]" />
                &lt;&lt;include&gt;&gt; / &lt;&lt;extend&gt;&gt;
              </span>
            </div>
            <span className="font-mono text-[11px] text-zinc-500">
              Notation UML 2.5 · Interactif
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 1000 620"
              className="w-full min-w-[740px] h-auto select-none"
              role="img"
              aria-label="Diagramme de cas d'utilisation de la plateforme d'inscription en Master"
            >
              <defs>
                <marker
                  id="uml-open-arrow"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="8"
                  markerHeight="8"
                  orient="auto-start-reverse"
                >
                  <path
                    d="M 1 1 L 9 5 L 1 9"
                    fill="none"
                    stroke="#1E3A8A"
                    strokeWidth="1.6"
                  />
                </marker>
              </defs>

              {/* System Boundary */}
              <rect
                x={195}
                y={24}
                width={610}
                height={578}
                rx={10}
                fill="#FAF9F6"
                stroke="#D4D0C8"
                strokeWidth={1.5}
              />
              <text
                x={500}
                y={48}
                textAnchor="middle"
                className="text-[13px] font-semibold fill-zinc-800"
              >
                Système : Plateforme de Pré-inscription en Master
              </text>

              {/* Actor -> Use Case Associations */}
              {USE_CASE_NODES.map((uc) =>
                uc.actors.map((actorId) => {
                  const actor = USE_CASE_ACTORS.find((a) => a.id === actorId)!;
                  const p1 = getActorAnchor(actorId);
                  const p2 = getUCEdgePoint(uc, actor.side);
                  const active =
                    selectedActorId === actorId ||
                    (!selectedActorId && selectedUseCaseId === uc.id);

                  // Special clean routing for Admin -> UC1 & UC11, Scolarite -> UC1
                  let d = `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`;
                  if (actorId === 'admin' && uc.id === 'UC1') {
                    d = `M ${p1.x} ${p1.y} Q 150 90 ${p2.x} ${p2.y}`;
                  } else if (actorId === 'scolarite' && uc.id === 'UC1') {
                    d = `M ${p1.x} ${p1.y} Q 860 90 ${p2.x} ${p2.y}`;
                  } else if (actorId === 'admin' && uc.id === 'UC11') {
                    d = `M ${p1.x} ${p1.y} Q 340 600 ${uc.x - uc.rx} ${uc.y}`;
                  }

                  return (
                    <path
                      key={`${actorId}-${uc.id}`}
                      d={d}
                      fill="none"
                      stroke={active ? '#1E3A8A' : '#CBD5E1'}
                      strokeWidth={active ? 1.8 : 1.1}
                      opacity={selectedActorId && selectedActorId !== actorId ? 0.25 : 1}
                    />
                  );
                })
              )}

              {/* <<include>> and <<extend>> dashed relations */}
              {USE_CASE_RELATIONS.map((rel) => {
                const fromUC = USE_CASE_NODES.find((u) => u.id === rel.from)!;
                const toUC = USE_CASE_NODES.find((u) => u.id === rel.to)!;

                let pathD = '';
                let labelPos = { x: 0, y: 0 };

                if (rel.from === 'UC3' && rel.to === 'UC1') {
                  // Curve around UC2 cleanly
                  pathD = `M ${fromUC.x + 82} ${fromUC.y - 18} Q 505 182 ${toUC.x - 42} ${toUC.y + 24}`;
                  labelPos = { x: 486, y: 185 };
                } else if (rel.from === 'UC5' && rel.to === 'UC4') {
                  pathD = `M ${fromUC.x} ${fromUC.y - fromUC.ry} L ${toUC.x} ${toUC.y + toUC.ry}`;
                  labelPos = { x: fromUC.x + 44, y: (fromUC.y + toUC.y) / 2 + 4 };
                } else {
                  pathD = `M ${fromUC.x} ${fromUC.y - fromUC.ry} L ${toUC.x} ${toUC.y + toUC.ry}`;
                  labelPos = { x: fromUC.x + 44, y: (fromUC.y + toUC.y) / 2 + 4 };
                }

                return (
                  <g key={`${rel.from}-${rel.to}`}>
                    <path
                      d={pathD}
                      fill="none"
                      stroke="#1E3A8A"
                      strokeWidth={1.3}
                      strokeDasharray="5 4"
                      markerEnd="url(#uml-open-arrow)"
                    />
                    <rect
                      x={labelPos.x - 36}
                      y={labelPos.y - 10}
                      width={72}
                      height={15}
                      rx={3}
                      fill="#FAF9F6"
                    />
                    <text
                      x={labelPos.x}
                      y={labelPos.y + 1}
                      textAnchor="middle"
                      className="font-mono text-[10px] fill-[#1E3A8A]"
                    >
                      {rel.label}
                    </text>
                  </g>
                );
              })}

              {/* Actors */}
              {USE_CASE_ACTORS.map((actor) => (
                <ActorStickman
                  key={actor.id}
                  x={actor.x}
                  y={actor.y}
                  name={actor.name}
                  isSelected={selectedActorId === actor.id}
                  onClick={() => handleActorClick(actor.id)}
                />
              ))}

              {/* Use Case Ellipses */}
              {USE_CASE_NODES.map((uc) => {
                const highlighted = isUCHighlighted(uc);
                const isExactSelected = uc.id === selectedUseCaseId;

                return (
                  <g
                    key={uc.id}
                    onClick={() => handleUseCaseClick(uc.id)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`${uc.code} ${uc.title}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleUseCaseClick(uc.id);
                      }
                    }}
                  >
                    <ellipse
                      cx={uc.x}
                      cy={uc.y}
                      rx={uc.rx}
                      ry={uc.ry}
                      fill={isExactSelected ? '#1E3A8A' : highlighted ? '#EFF6FF' : '#FFFFFF'}
                      stroke={highlighted ? '#1E3A8A' : '#94A3B8'}
                      strokeWidth={isExactSelected ? 2 : 1.3}
                    />
                    <text
                      x={uc.x}
                      y={uc.y - 3}
                      textAnchor="middle"
                      className={`font-mono text-[10px] ${
                        isExactSelected ? 'fill-blue-100' : 'fill-zinc-500'
                      }`}
                    >
                      {uc.code}
                    </text>
                    <text
                      x={uc.x}
                      y={uc.y + 11}
                      textAnchor="middle"
                      className={`text-[11.5px] font-medium ${
                        isExactSelected ? 'fill-white' : 'fill-zinc-900'
                      }`}
                    >
                      {uc.title}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Use Case Textual Specification Panel */}
        <aside className="lg:col-span-4 rounded-xl border border-[#E5E2DC] bg-white p-6 space-y-5 print-avoid-break">
          <div className="space-y-1.5 border-b border-[#ECE9E2] pb-4">
            <div className="flex items-center justify-between text-xs text-zinc-500">
              <span className="font-mono font-medium text-[#1E3A8A]">
                Fiche descriptive · {selectedUC.code}
              </span>
              <span>
                {selectedUC.actors
                  .map((id) => USE_CASE_ACTORS.find((a) => a.id === id)?.name)
                  .join(' · ')}
              </span>
            </div>
            <h3 className="font-sans text-lg font-semibold text-zinc-900">
              {selectedUC.title}
            </h3>
            <p className="text-sm leading-relaxed text-zinc-600">{selectedUC.summary}</p>
          </div>

          <div className="space-y-2">
            <h4 className="font-mono text-xs font-medium uppercase tracking-wider text-zinc-500">
              Préconditions
            </h4>
            <ul className="space-y-1.5 text-sm text-zinc-700">
              {selectedUC.preconditions.map((pre, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-400" />
                  <span>{pre}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-mono text-xs font-medium uppercase tracking-wider text-zinc-500">
              Scénario nominal
            </h4>
            <ol className="space-y-2 text-sm text-zinc-700">
              {selectedUC.nominalFlow.map((step, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-medium text-[#1E3A8A] tabular-nums mt-0.5">
                    {i + 1}.
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-2">
            <h4 className="font-mono text-xs font-medium uppercase tracking-wider text-zinc-500">
              Scénarios alternatifs / d’exception
            </h4>
            <ul className="space-y-1.5 text-sm text-zinc-600">
              {selectedUC.alternativeFlow.map((alt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                  <span>{alt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-[#ECE9E2] pt-3 space-y-1.5">
            <h4 className="font-mono text-xs font-medium uppercase tracking-wider text-zinc-500">
              Postconditions
            </h4>
            <ul className="space-y-1 text-sm text-zinc-700">
              {selectedUC.postconditions.map((post, i) => (
                <li key={i}>{post}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}
