import Link from 'next/link';
import { data } from '@/lib/data';
import { mapSummary } from '@/lib/compute';
import { Card, StatCard, PageLink } from '@/components/primitives';
import { formatPeople } from '@/lib/aggregation';
import type { MapId } from '@/lib/types';
import { MAP_GROUPS } from '@/lib/mapGroups';

export default function Home() {
  const activeMaps = data.maps.filter((m) => data.theories.some((t) => t.map === m.id));
  return (
    <main className="mx-auto max-w-6xl space-y-10 px-5 py-12">
      <header className="space-y-4">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Where would AI do the most good?
        </h1>
        <p className="max-w-3xl text-lg text-muted">
          A multi-map, evidence-rated atlas of AI theories of change. Each chain is researched,
          adversarially reviewed, and aggregated into expected-impact ranges — so a funder can see
          where impact is real, where it is hype, and what a dollar would actually unlock.
        </p>
        <div className="flex flex-wrap gap-3 text-sm">
          <span className="rounded-full border border-border px-3 py-1 text-muted">
            {data.meta.tocCount} theories of change
          </span>
          <span className="rounded-full border border-border px-3 py-1 text-muted">
            {data.meta.claimCount} causal claims
          </span>
          <span className="rounded-full border border-border px-3 py-1 text-muted">
            {data.meta.sourceCount} cited sources
          </span>
          <span className="rounded-full border border-border px-3 py-1 text-muted">
            {data.meta.decisionCount} logged decisions
          </span>
        </div>
      </header>

      {MAP_GROUPS.map((g) => (
        <section key={g.id} className="space-y-3">
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="text-xl font-semibold">{g.title}</h2>
            {g.publish && (
              <span className="rounded-full border border-accent/50 bg-accent/10 px-2.5 py-0.5 text-xs text-accent">
                publishing surface
              </span>
            )}
          </div>
          <p className="max-w-3xl text-sm text-muted">{g.blurb}</p>
          <div className="grid gap-4 md:grid-cols-2">
            {g.maps.map((id) => {
              const m = data.maps.find((x) => x.id === id);
              if (!m) return null;
              const isActive = activeMaps.some((a) => a.id === m.id);
              const summary = isActive ? mapSummary(m.id as MapId) : null;
              return (
                <Card key={m.id} className="flex flex-col p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">{m.name}</h3>
                    <span className="text-xs uppercase tracking-wide text-muted">{m.status}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{m.geography}</p>
                  <p className="mt-2 flex-1 text-sm text-foreground/80">{m.description}</p>
                  {summary ? (
                    <div className="mt-4 space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted">Theories of change</span>
                        <span className="tabular-nums">{summary.tocCount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Investment-ready</span>
                        <span className="tabular-nums">{summary.investmentReady}</span>
                      </div>
                      {m.id !== 'ai-for-science' && (
                        <div className="flex justify-between">
                          <span className="text-muted">Net expected impact</span>
                          <span className="tabular-nums">{formatPeople(summary.net.central)}</span>
                        </div>
                      )}
                      <Link
                        href={`/${m.id}`}
                        className="mt-3 inline-block rounded-md border border-accent/60 bg-accent/10 px-3 py-1.5 text-sm hover:bg-accent/20"
                      >
                        Open map →
                      </Link>
                    </div>
                  ) : (
                    <div className="mt-4 text-sm text-muted">Not yet researched in this run.</div>
                  )}
                </Card>
              );
            })}
          </div>
        </section>
      ))}

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Maps shipped" value={activeMaps.length} sub={`of ${data.maps.length} planned`} />
        <StatCard
          label="Investment-ready chains"
          value={data.theories.filter((t) => t.status === 'investment-ready').length}
          sub="passed independent skeptical review"
        />
        <StatCard
          label="Chains held back"
          value={data.theories.filter((t) => t.status === 'research-complete').length}
          sub="reviewed, not yet fundable — the honest majority"
        />
      </section>

      <section className="rounded-xl border border-border bg-surface p-6">
        <h2 className="text-lg font-semibold">How to read this</h2>
        <p className="mt-2 max-w-3xl text-sm text-muted">
          Start with a map&apos;s opportunity scatter — high-impact, low-investment chains sit in the
          top-left. Open any chain to see its causal DAG, the per-step evidence, and the full
          skeptical review (including what&apos;s broken). Adjust the normative weights behind every
          number in the <PageLink href="/workbench">Weights Workbench</PageLink>, and audit every
          autonomous call in <PageLink href="/review">Decision Review</PageLink>. Every aggregate is
          a range under AI-set weights pending your review — never a single naked number.
        </p>
      </section>
    </main>
  );
}
