'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { MapInstance, Parameter, Theory, EvidenceLevel } from '@/lib/types';
import {
  aggregateChain,
  applyPreset,
  paramsFromRows,
  PRESETS,
  formatPeople,
  formatPct,
  type WorkbenchParams,
} from '@/lib/aggregation';
import { Card, EvidenceBadge, TypeBadge } from '@/components/primitives';

const EV_LEVELS: EvidenceLevel[] = ['Strong', 'Moderate', 'Speculative', 'None'];

export function Workbench({
  theories,
  parameters,
  maps,
}: {
  theories: Theory[];
  parameters: Parameter[];
  maps: MapInstance[];
}) {
  const base = useMemo(() => paramsFromRows(parameters), [parameters]);
  const [params, setParams] = useState<WorkbenchParams>(base);
  const [preset, setPreset] = useState('global-default');
  const [mapFilter, setMapFilter] = useState<string>(
    maps.find((m) => theories.some((t) => t.map === m.id))?.id ?? 'ai-for-science'
  );

  const shown = theories.filter(
    (t) => t.map === mapFilter && !['EXCLUDED-RISK', 'BLOCKED'].includes(t.status)
  );

  const ranked = useMemo(() => {
    return shown
      .map((t) => ({ t, r: aggregateChain(t, params) }))
      .sort((a, b) => Math.abs(b.r.eiCentral) - Math.abs(a.r.eiCentral));
  }, [shown, params]);

  const net = ranked.reduce(
    (acc, { r }) => ({ low: acc.low + r.eiLow, central: acc.central + r.eiCentral, high: acc.high + r.eiHigh }),
    { low: 0, central: 0, high: 0 }
  );

  function setEvidence(level: EvidenceLevel, field: 'low' | 'central' | 'high', v: number) {
    setParams((p) => ({
      ...p,
      evidenceProb: { ...p.evidenceProb, [level]: { ...p.evidenceProb[level], [field]: v } },
    }));
  }
  function setTypeSign(type: 'Benefit' | 'Harm' | 'Mitigation', v: number) {
    setParams((p) => ({ ...p, typeSign: { ...p.typeSign, [type]: v } }));
  }
  function applyPresetClick(id: string) {
    setPreset(id);
    setParams(applyPreset(base, id));
  }
  function reset() {
    setPreset('global-default');
    setParams(base);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
      {/* Controls */}
      <div className="space-y-5">
        <Card className="p-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Preset</div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(PRESETS).map(([id, p]) => (
              <button
                key={id}
                onClick={() => applyPresetClick(id)}
                className={`rounded-md border px-3 py-1.5 text-sm ${
                  preset === id ? 'border-accent bg-accent/15 text-foreground' : 'border-border text-muted hover:text-foreground'
                }`}
              >
                {p.label}
              </button>
            ))}
            <button onClick={reset} className="rounded-md border border-border px-3 py-1.5 text-sm text-muted hover:text-foreground">
              Reset
            </button>
          </div>
        </Card>

        <Card className="p-4">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
            Evidence-tier → success probability
          </div>
          <div className="space-y-3">
            {EV_LEVELS.map((lvl) => (
              <div key={lvl}>
                <div className="mb-1 flex items-center justify-between">
                  <EvidenceBadge level={lvl} />
                  <span className="text-xs tabular-nums text-muted">
                    {formatPct(params.evidenceProb[lvl].low)}–{formatPct(params.evidenceProb[lvl].central)}–
                    {formatPct(params.evidenceProb[lvl].high)}
                  </span>
                </div>
                <input
                  type="range" min={0} max={1} step={0.01}
                  value={params.evidenceProb[lvl].central}
                  onChange={(e) => {
                    const c = Number(e.target.value);
                    setEvidence(lvl, 'central', c);
                  }}
                  className="w-full accent-[var(--accent)]"
                />
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-muted">
            Central success probability per tier. &quot;None&quot; stays a wide band — never zero.
          </p>
        </Card>

        <Card className="p-4">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">Type sign weights</div>
          {(['Benefit', 'Mitigation', 'Harm'] as const).map((type) => (
            <div key={type} className="mb-3">
              <div className="mb-1 flex items-center justify-between">
                <TypeBadge type={type} />
                <span className="text-xs tabular-nums text-muted">{params.typeSign[type].toFixed(1)}</span>
              </div>
              <input
                type="range" min={-2} max={2} step={0.1}
                value={params.typeSign[type]}
                onChange={(e) => setTypeSign(type, Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </div>
          ))}
        </Card>

        <Card className="p-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
            Chain-negating confounder survival
          </div>
          <div className="flex items-center justify-between">
            <input
              type="range" min={0.2} max={1} step={0.01}
              value={params.chainNegatingConfounderFactor.central}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  chainNegatingConfounderFactor: { ...p.chainNegatingConfounderFactor, central: Number(e.target.value) },
                }))
              }
              className="w-full accent-[var(--accent)]"
            />
            <span className="ml-3 text-xs tabular-nums text-muted">
              {params.chainNegatingConfounderFactor.central.toFixed(2)}
            </span>
          </div>
        </Card>
      </div>

      {/* Live results */}
      <div className="space-y-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-wide text-muted">
                Net expected impact · {maps.find((m) => m.id === mapFilter)?.name}
              </div>
              <div className="mt-1 text-2xl font-semibold tabular-nums">
                {formatPeople(net.central)}{' '}
                <span className="text-base font-normal text-muted">
                  ({formatPeople(net.low)} – {formatPeople(net.high)})
                </span>
              </div>
              <div className="text-xs text-muted">people-equivalent / year · recomputed live</div>
            </div>
            <select
              value={mapFilter}
              onChange={(e) => setMapFilter(e.target.value)}
              className="rounded-md border border-border bg-surface-2 px-3 py-1.5 text-sm"
            >
              {maps
                .filter((m) => theories.some((t) => t.map === m.id))
                .map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
            </select>
          </div>
        </Card>

        <div className="overflow-x-auto rounded-xl border border-border panel-scroll">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-border bg-surface text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-3 py-2 font-medium">#</th>
                <th className="px-3 py-2 font-medium">Theory of change</th>
                <th className="px-3 py-2 font-medium">Chain success</th>
                <th className="px-3 py-2 font-medium">Expected impact</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map(({ t, r }, i) => (
                <tr key={t.id} className="border-b border-border/60 hover:bg-surface/60">
                  <td className="px-3 py-2 tabular-nums text-muted">{i + 1}</td>
                  <td className="px-3 py-2">
                    <Link href={`/${t.map}/toc/${t.id}`} className="font-medium hover:text-accent">
                      {t.name}
                    </Link>
                    <div className="mt-0.5"><TypeBadge type={t.type} /></div>
                  </td>
                  <td className="px-3 py-2 tabular-nums text-xs">
                    {formatPct(r.pCentral)} <span className="text-muted">({formatPct(r.pLow)}–{formatPct(r.pHigh)})</span>
                  </td>
                  <td className="px-3 py-2 tabular-nums text-xs">
                    <span className={r.eiCentral < 0 ? 'text-[#e8776a]' : 'text-[#5cc985]'}>
                      {formatPeople(r.eiCentral)}
                    </span>{' '}
                    <span className="text-muted">({formatPeople(r.eiLow)}–{formatPeople(r.eiHigh)})</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted">
          Rankings reorder live as you move the controls. This is the contract that makes
          autonomous weight-setting safe: nothing here is baked in.
        </p>
      </div>
    </div>
  );
}
