import { data } from '@/lib/data';
import { Card } from '@/components/primitives';

export const metadata = { title: 'Trajectory · Gap Map Platform' };

// "Is AI on a good trajectory?" — the progress dashboard for humanity's AI bet.
// With one time point at launch, this ships as the frame the living map fills
// monthly (Tier 3 moonshot; fallback = a time-series schema + wired chart).
export default function TrajectoryPage() {
  const series = data.timeseries;
  const byMetric = new Map<string, typeof series>();
  for (const p of series) {
    const arr = byMetric.get(p.metric) ?? [];
    arr.push(p);
    byMetric.set(p.metric, arr);
  }

  const LABELS: Record<string, { title: string; fmt: (n: number) => string }> = {
    'pct-investment-ready': { title: 'Share of chains investment-ready', fmt: (n) => `${Math.round(n * 100)}%` },
    'mean-weakest-evidence': { title: 'Mean weakest-link evidence (0–3)', fmt: (n) => n.toFixed(2) },
    'net-expected-impact': { title: 'Net expected impact (people-equiv)', fmt: (n) => `${(n / 1e6).toFixed(1)}M` },
  };

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-5 py-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Is AI on a good trajectory?</h1>
        <p className="mt-2 max-w-3xl text-muted">
          A progress dashboard for humanity&apos;s AI bet: gap-closure metrics over time. The map
          launches with a single time point — this is the frame the living map fills monthly as
          evidence strengthens, investment shifts, and gaps close or widen.
        </p>
      </header>

      {[...byMetric.entries()].length === 0 ? (
        <Card className="p-5 text-sm text-muted">No trajectory snapshots yet.</Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {[...byMetric.entries()].map(([metric, pts]) => {
            const label = LABELS[metric] ?? { title: metric, fmt: (n: number) => n.toFixed(2) };
            const byMap = new Map<string, (typeof pts)[number]>();
            for (const p of pts) if (!byMap.has(p.map)) byMap.set(p.map, p);
            return (
              <Card key={metric} className="p-4">
                <div className="text-xs uppercase tracking-wide text-muted">{label.title}</div>
                <div className="mt-3 space-y-2">
                  {[...byMap.values()].map((p) => (
                    <div key={p.map} className="flex items-center justify-between text-sm">
                      <span className="text-muted">{data.maps.find((m) => m.id === p.map)?.name ?? p.map}</span>
                      <span className="tabular-nums">
                        {label.fmt(p.central ?? 0)}
                        <span className="ml-1 text-xs text-muted">@ {p.date}</span>
                      </span>
                    </div>
                  ))}
                </div>
                {/* Wired sparkline frame: one point now, monthly points later. */}
                <div className="mt-3 flex h-10 items-end gap-1">
                  {[...byMap.values()].map((p) => (
                    <div
                      key={p.map}
                      className="flex-1 rounded-t bg-accent/40"
                      style={{ height: '70%' }}
                      title={`${p.date}: ${label.fmt(p.central ?? 0)}`}
                    />
                  ))}
                </div>
                <div className="mt-1 text-[11px] text-muted">launch baseline — the series grows monthly</div>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="p-4 text-sm text-muted">
        <span className="font-medium text-foreground">How this fills in: </span>
        the living-map job (documented re-run recipe in CLAUDE.md) re-researches drift, refreshes
        investment estimates, recomputes aggregates, and appends a new snapshot per metric per map
        each month — turning these single points into trend lines and a changelog of what moved and
        why.
      </Card>
    </main>
  );
}
