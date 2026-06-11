'use client';

import { useState } from 'react';
import type { Decision, MapInstance } from '@/lib/types';
import { Card } from '@/components/primitives';

type ReviewAction = 'pending' | 'approved' | 'flagged' | 'reversed';

const CONFIDENCE_COLOR: Record<string, string> = {
  high: 'text-[#5cc985]',
  medium: 'text-[#e0c460]',
  low: 'text-[#e8776a]',
};
const AGG_ORDER: Record<string, number> = { high: 0, medium: 1, low: 2 };

export function ReviewClient({ decisions, maps }: { decisions: Decision[]; maps: MapInstance[] }) {
  const [actions, setActions] = useState<Record<number, ReviewAction>>(
    Object.fromEntries(decisions.map((d) => [d.id, d.reviewStatus]))
  );
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [typeFilter, setTypeFilter] = useState<string>('all');

  // Divergence queue sort: highest aggregate-impact decisions first.
  const sorted = [...decisions]
    .filter((d) => typeFilter === 'all' || d.type === typeFilter)
    .sort(
      (a, b) =>
        (AGG_ORDER[a.aggregateImpact ?? 'low'] ?? 3) - (AGG_ORDER[b.aggregateImpact ?? 'low'] ?? 3)
    );

  const types = Array.from(new Set(decisions.map((d) => d.type)));

  function setAction(id: number, a: ReviewAction) {
    setActions((s) => ({ ...s, [id]: a }));
  }

  function exportJson() {
    const payload = decisions.map((d) => ({
      id: d.id,
      decision: d.decision,
      reviewStatus: actions[d.id] ?? 'pending',
      note: notes[d.id] ?? '',
    }));
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'decision-review.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  const counts = {
    approved: Object.values(actions).filter((a) => a === 'approved').length,
    flagged: Object.values(actions).filter((a) => a === 'flagged').length,
    pending: Object.values(actions).filter((a) => a === 'pending').length,
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="text-sm text-muted">
          {decisions.length} decisions · {counts.approved} approved · {counts.flagged} flagged ·{' '}
          {counts.pending} pending
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-md border border-border bg-surface-2 px-3 py-1.5 text-sm"
        >
          <option value="all">All decision types</option>
          {types.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <button
          onClick={exportJson}
          className="ml-auto rounded-md border border-accent/60 bg-accent/15 px-3 py-1.5 text-sm hover:bg-accent/25"
        >
          Export review JSON
        </button>
      </div>

      <div className="space-y-3">
        {sorted.map((d) => {
          const action = actions[d.id] ?? 'pending';
          return (
            <Card key={d.id} className="p-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded bg-surface-2 px-2 py-0.5 text-muted">{d.type}</span>
                {d.map && <span className="rounded bg-surface-2 px-2 py-0.5 text-muted">{maps.find((m) => m.id === d.map)?.name ?? d.map}</span>}
                {d.confidence && (
                  <span className={CONFIDENCE_COLOR[d.confidence]}>{d.confidence} confidence</span>
                )}
                {d.aggregateImpact && (
                  <span className="text-muted">· {d.aggregateImpact} aggregate impact</span>
                )}
              </div>
              <p className="mt-2 font-medium">{d.decision}</p>
              {d.rationale && <p className="mt-1 text-sm text-muted">{d.rationale}</p>}
              <dl className="mt-2 grid gap-x-4 gap-y-1 text-[13px] sm:grid-cols-2">
                {d.runnerUp && (
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-muted">Strongest alternative</dt>
                    <dd>{d.runnerUp}</dd>
                  </div>
                )}
                {d.reversalCondition && (
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-muted">Reversal condition</dt>
                    <dd>{d.reversalCondition}</dd>
                  </div>
                )}
              </dl>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {(['approved', 'flagged', 'reversed'] as const).map((a) => (
                  <button
                    key={a}
                    onClick={() => setAction(d.id, action === a ? 'pending' : a)}
                    className={`rounded-md border px-3 py-1 text-sm capitalize ${
                      action === a
                        ? a === 'approved'
                          ? 'border-[#2d8a4e] bg-[#2d8a4e]/15 text-[#5cc985]'
                          : a === 'flagged'
                            ? 'border-[#c9a227] bg-[#c9a227]/15 text-[#e0c460]'
                            : 'border-[#c0392b] bg-[#c0392b]/15 text-[#e8776a]'
                        : 'border-border text-muted hover:text-foreground'
                    }`}
                  >
                    {a}
                  </button>
                ))}
                <input
                  value={notes[d.id] ?? ''}
                  onChange={(e) => setNotes((s) => ({ ...s, [d.id]: e.target.value }))}
                  placeholder="note…"
                  className="ml-auto w-48 rounded-md border border-border bg-surface-2 px-2 py-1 text-sm"
                />
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
