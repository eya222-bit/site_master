import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { SEQUENCE_SCENARIOS, type SequenceMessage } from '../data/conceptionData';

export function SequenceDiagram() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const scenario = SEQUENCE_SCENARIOS[scenarioIdx];
  const [visibleSteps, setVisibleSteps] = useState<number>(scenario.messages.length);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    setVisibleSteps(scenario.messages.length);
    setIsPlaying(false);
  }, [scenarioIdx, scenario.messages.length]);

  useEffect(() => {
    if (!isPlaying) return;
    if (visibleSteps >= scenario.messages.length) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setVisibleSteps((prev) => Math.min(prev + 1, scenario.messages.length));
    }, 950);
    return () => window.clearTimeout(timer);
  }, [isPlaying, visibleSteps, scenario.messages.length]);

  const colCount = scenario.participants.length;
  const svgWidth = 960;
  const leftMargin = 95;
  const rightMargin = 95;
  const usableWidth = svgWidth - leftMargin - rightMargin;
  const colSpacing = usableWidth / (colCount - 1);

  const getX = (participantId: string) => {
    const idx = scenario.participants.findIndex((p) => p.id === participantId);
    return leftMargin + idx * colSpacing;
  };

  const headerTop = 28;
  const lifelineStartY = 104;
  const rowHeight = 46;
  const svgHeight = lifelineStartY + scenario.messages.length * rowHeight + 65;

  const activeMessage: SequenceMessage | undefined =
    visibleSteps > 0 ? scenario.messages[visibleSteps - 1] : undefined;

  const handleTogglePlay = () => {
    if (visibleSteps >= scenario.messages.length) {
      setVisibleSteps(1);
      setIsPlaying(true);
    } else {
      setIsPlaying((p) => !p);
    }
  };

  return (
    <section id="sequence" className="scroll-mt-24 space-y-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl space-y-3">
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
            06 · Modélisation dynamique UML 2.5
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
            Diagrammes de séquence
          </h2>
          <p className="text-base leading-relaxed text-zinc-600">
            Représentation chronologique des échanges de messages entre acteurs et
            composants système pour les trois scénarios critiques du cycle d’inscription.
          </p>
        </div>

        {/* Scenario Switcher */}
        <div
          className="no-print inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#E5E2DC] bg-white p-1 self-start"
          role="tablist"
          aria-label="Choisir un diagramme de séquence"
        >
          {SEQUENCE_SCENARIOS.map((sc, idx) => (
            <button
              key={sc.id}
              type="button"
              role="tab"
              aria-selected={scenarioIdx === idx}
              onClick={() => setScenarioIdx(idx)}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                scenarioIdx === idx
                  ? 'bg-[#1E3A8A] text-white'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
              }`}
            >
              {sc.code} · {idx === 0 ? 'Dépôt' : idx === 1 ? 'Délibération' : 'Admission'}
            </button>
          ))}
        </div>
      </div>

      {/* Scenario Title & Playback Bar */}
      <div className="rounded-xl border border-[#E5E2DC] bg-white p-5 sm:p-6 space-y-6">
        <div className="flex flex-col gap-4 border-b border-[#ECE9E2] pb-5 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <div className="font-mono text-xs font-medium text-[#1E3A8A]">
              {scenario.code} · Scénario interactif
            </div>
            <h3 className="font-sans text-xl font-semibold text-zinc-900">
              {scenario.title}
            </h3>
            <p className="text-sm text-zinc-600">{scenario.subtitle}</p>
          </div>

          {/* Playback Controls */}
          <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Animer'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setVisibleSteps((v) => Math.max(1, v - 1));
              }}
              disabled={visibleSteps <= 1}
              aria-label="Étape précédente"
              className="inline-flex items-center justify-center rounded-lg border border-[#E5E2DC] bg-white p-2 text-zinc-700 hover:bg-zinc-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <span className="font-mono text-xs text-zinc-600 px-1.5 tabular-nums">
              {visibleSteps} / {scenario.messages.length}
            </span>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setVisibleSteps((v) => Math.min(scenario.messages.length, v + 1));
              }}
              disabled={visibleSteps >= scenario.messages.length}
              aria-label="Étape suivante"
              className="inline-flex items-center justify-center rounded-lg border border-[#E5E2DC] bg-white p-2 text-zinc-700 hover:bg-zinc-50 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setVisibleSteps(scenario.messages.length);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Tout voir</span>
            </button>
          </div>
        </div>

        {/* SVG Sequence Canvas */}
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 overflow-x-auto rounded-lg border border-[#ECE9E2] bg-[#FAF9F6] p-3 sm:p-4">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full min-w-[760px] h-auto select-none"
              role="img"
              aria-label={`Diagramme de séquence : ${scenario.title}`}
            >
              <defs>
                <marker
                  id="seq-sync-arrow"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="8"
                  markerHeight="8"
                  orient="auto"
                >
                  <path d="M 0 1 L 9 5 L 0 9 z" fill="#18181B" />
                </marker>
                <marker
                  id="seq-sync-arrow-active"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="8"
                  markerHeight="8"
                  orient="auto"
                >
                  <path d="M 0 1 L 9 5 L 0 9 z" fill="#1E3A8A" />
                </marker>
                <marker
                  id="seq-open-arrow"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="8"
                  markerHeight="8"
                  orient="auto"
                >
                  <path d="M 1 1 L 9 5 L 1 9" fill="none" stroke="#52525B" strokeWidth="1.5" />
                </marker>
              </defs>

              {/* Combined Fragments (alt / loop) */}
              {scenario.messages.map((msg, idx) => {
                if (!msg.fragment || idx >= visibleSteps) return null;
                const yStart = lifelineStartY + idx * rowHeight - 20;
                const yEnd =
                  lifelineStartY +
                  (idx + msg.fragment.spanMessages - 1) * rowHeight +
                  20;
                const boxX = 36;
                const boxW = svgWidth - 72;

                return (
                  <g key={`frag-${msg.id}`}>
                    <rect
                      x={boxX}
                      y={yStart}
                      width={boxW}
                      height={yEnd - yStart}
                      rx={4}
                      fill="#FFFFFF"
                      fillOpacity={0.55}
                      stroke="#94A3B8"
                      strokeWidth={1.2}
                    />
                    <polygon
                      points={`${boxX},${yStart} ${boxX + 54},${yStart} ${boxX + 54},${yStart + 14} ${boxX + 46},${yStart + 20} ${boxX},${yStart + 20}`}
                      fill="#E2E8F0"
                      stroke="#94A3B8"
                      strokeWidth={1.1}
                    />
                    <text
                      x={boxX + 24}
                      y={yStart + 14}
                      textAnchor="middle"
                      className="font-mono text-[10px] font-semibold fill-zinc-800"
                    >
                      {msg.fragment.kind}
                    </text>
                    <text
                      x={boxX + 64}
                      y={yStart + 14}
                      className="font-mono text-[10.5px] fill-zinc-700"
                    >
                      {msg.fragment.guard}
                    </text>
                  </g>
                );
              })}

              {/* Lifelines */}
              {scenario.participants.map((p) => {
                const x = getX(p.id);
                return (
                  <g key={p.id}>
                    <line
                      x1={x}
                      y1={lifelineStartY - 12}
                      x2={x}
                      y2={svgHeight - 36}
                      stroke="#CBD5E1"
                      strokeWidth={1.4}
                      strokeDasharray="5 5"
                    />
                    {/* Participant Header */}
                    {p.kind === 'actor' ? (
                      <g>
                        <circle cx={x} cy={headerTop + 10} r={8} fill="#FFFFFF" stroke="#18181B" strokeWidth={1.6} />
                        <line x1={x} y1={headerTop + 18} x2={x} y2={headerTop + 34} stroke="#18181B" strokeWidth={1.6} />
                        <line x1={x - 10} y1={headerTop + 24} x2={x + 10} y2={headerTop + 24} stroke="#18181B" strokeWidth={1.6} />
                        <line x1={x} y1={headerTop + 34} x2={x - 8} y2={headerTop + 46} stroke="#18181B" strokeWidth={1.6} />
                        <line x1={x} y1={headerTop + 34} x2={x + 8} y2={headerTop + 46} stroke="#18181B" strokeWidth={1.6} />
                        <text
                          x={x}
                          y={headerTop + 62}
                          textAnchor="middle"
                          className="text-[11.5px] font-semibold fill-zinc-900"
                        >
                          {p.name}
                        </text>
                      </g>
                    ) : (
                      <g>
                        <rect
                          x={x - 68}
                          y={headerTop + 8}
                          width={136}
                          height={46}
                          rx={5}
                          fill="#FFFFFF"
                          stroke="#334155"
                          strokeWidth={1.4}
                        />
                        {p.stereotype && (
                          <text
                            x={x}
                            y={headerTop + 25}
                            textAnchor="middle"
                            className="font-mono text-[9.5px] fill-zinc-500"
                          >
                            &lt;&lt;{p.stereotype}&gt;&gt;
                          </text>
                        )}
                        <text
                          x={x}
                          y={headerTop + 42}
                          textAnchor="middle"
                          className="text-[11.5px] font-semibold fill-zinc-900"
                        >
                          {p.name}
                        </text>
                      </g>
                    )}

                    {/* Lifeline Footer Box */}
                    <rect
                      x={x - 52}
                      y={svgHeight - 36}
                      width={104}
                      height={22}
                      rx={3}
                      fill="#FFFFFF"
                      stroke="#CBD5E1"
                      strokeWidth={1}
                    />
                    <text
                      x={x}
                      y={svgHeight - 21}
                      textAnchor="middle"
                      className="text-[10px] font-medium fill-zinc-600"
                    >
                      {p.name}
                    </text>
                  </g>
                );
              })}

              {/* Messages */}
              {scenario.messages.slice(0, visibleSteps).map((msg, idx) => {
                const y = lifelineStartY + idx * rowHeight + 16;
                const x1 = getX(msg.from);
                const x2 = getX(msg.to);
                const isCurrent = idx === visibleSteps - 1;
                const strokeColor = isCurrent
                  ? '#1E3A8A'
                  : msg.type === 'return'
                    ? '#52525B'
                    : '#18181B';

                if (msg.type === 'self') {
                  return (
                    <g
                      key={msg.id}
                      onClick={() => {
                        setIsPlaying(false);
                        setVisibleSteps(idx + 1);
                      }}
                      className="cursor-pointer"
                    >
                      <rect
                        x={x1 - 5}
                        y={y - 8}
                        width={10}
                        height={28}
                        fill={isCurrent ? '#DBEAFE' : '#E2E8F0'}
                        stroke="#475569"
                        strokeWidth={1}
                      />
                      <path
                        d={`M ${x1 + 5} ${y - 4} L ${x1 + 48} ${y - 4} L ${x1 + 48} ${y + 14} L ${x1 + 6} ${y + 14}`}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth={isCurrent ? 1.8 : 1.3}
                        markerEnd={isCurrent ? 'url(#seq-sync-arrow-active)' : 'url(#seq-sync-arrow)'}
                      />
                      <text
                        x={x1 + 56}
                        y={y + 8}
                        className={`font-mono text-[10.5px] ${
                          isCurrent ? 'fill-[#1E3A8A] font-medium' : 'fill-zinc-800'
                        }`}
                      >
                        {msg.label}
                      </text>
                    </g>
                  );
                }

                const midX = (x1 + x2) / 2;
                const isReturn = msg.type === 'return';
                const marker = isReturn
                  ? 'url(#seq-open-arrow)'
                  : msg.type === 'async'
                    ? 'url(#seq-open-arrow)'
                    : isCurrent
                      ? 'url(#seq-sync-arrow-active)'
                      : 'url(#seq-sync-arrow)';

                return (
                  <g
                    key={msg.id}
                    onClick={() => {
                      setIsPlaying(false);
                      setVisibleSteps(idx + 1);
                    }}
                    className="cursor-pointer"
                  >
                    {/* Small Activation Bar on Target */}
                    <rect
                      x={x2 - 4}
                      y={y - 6}
                      width={8}
                      height={18}
                      fill={isCurrent ? '#DBEAFE' : '#E2E8F0'}
                      stroke="#64748B"
                      strokeWidth={0.9}
                    />
                    <line
                      x1={x1}
                      y1={y}
                      x2={x2 + (x2 > x1 ? -5 : 5)}
                      y2={y}
                      stroke={strokeColor}
                      strokeWidth={isCurrent ? 1.8 : 1.3}
                      strokeDasharray={isReturn ? '5 4' : undefined}
                      markerEnd={marker}
                    />
                    <rect
                      x={midX - 135}
                      y={y - 17}
                      width={270}
                      height={14}
                      rx={2}
                      fill="#FAF9F6"
                      fillOpacity={0.92}
                    />
                    <text
                      x={midX}
                      y={y - 6}
                      textAnchor="middle"
                      className={`font-mono text-[10.5px] ${
                        isCurrent ? 'fill-[#1E3A8A] font-medium' : 'fill-zinc-800'
                      }`}
                    >
                      {msg.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Step-by-step commentary rail */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-lg border border-[#ECE9E2] bg-[#FAF9F6] p-4 space-y-2">
              <div className="font-mono text-xs uppercase tracking-wider text-zinc-500">
                Déclencheur
              </div>
              <p className="text-sm leading-relaxed text-zinc-700">{scenario.trigger}</p>
            </div>

            {activeMessage && (
              <div className="rounded-lg border border-[#1E3A8A]/25 bg-white p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-medium text-[#1E3A8A] tabular-nums">
                    Message {activeMessage.id} / {scenario.messages.length}
                  </span>
                  <span className="font-mono text-zinc-500">
                    {activeMessage.type === 'return'
                      ? 'Retour'
                      : activeMessage.type === 'async'
                        ? 'Asynchrone'
                        : activeMessage.type === 'self'
                          ? 'Auto-appel'
                          : 'Synchrone'}
                  </span>
                </div>
                <div className="font-mono text-xs font-medium text-zinc-900 break-words">
                  {activeMessage.label}
                </div>
                <p className="text-sm leading-relaxed text-zinc-600">{activeMessage.note}</p>
              </div>
            )}

            <div className="rounded-lg border border-[#ECE9E2] bg-white divide-y divide-[#ECE9E2] max-h-80 overflow-y-auto">
              {scenario.messages.map((m, idx) => {
                const isSelected = idx === visibleSteps - 1;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setVisibleSteps(idx + 1);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 text-xs transition-colors flex items-start gap-2.5 ${
                      isSelected
                        ? 'bg-[#EFF6FF] text-[#1E3A8A]'
                        : idx < visibleSteps
                          ? 'text-zinc-700 hover:bg-zinc-50'
                          : 'text-zinc-400 hover:bg-zinc-50'
                    }`}
                  >
                    <span className="font-mono font-medium tabular-nums shrink-0 mt-0.5">
                      {String(m.id).padStart(2, '0')}.
                    </span>
                    <span className="font-mono truncate">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
