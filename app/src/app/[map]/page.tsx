import { notFound } from 'next/navigation';
import { data } from '@/lib/data';
import {
  computeForMap,
  mapSummary,
  rankByExpectedImpact,
  readyToFund,
  needsEvidence,
} from '@/lib/compute';
import type { MapId } from '@/lib/types';
import { OpportunityScatter, type ScatterPoint } from '@/components/OpportunityScatter';
import { TocTable } from '@/components/TocTable';
import { Card, StatCard, EvidenceBadge, PageLink } from '@/components/primitives';
import { formatPeople } from '@/lib/aggregation';
import Link from 'next/link';

export function generateStaticParams() {
  return data.maps.map((m) => ({ map: m.id }));
}

const INVEST_X: Record<string, number> = {
  'Minimal/None': 1, Light: 2, Moderate: 3, Heavy: 4, Unknown: 1,
};
const IMPACT_Y: Record<string, number> = {
  Small: 1, Moderate: 2, Large: 3, Transformational: 4,
};

export default async function MapPage({ params }: { params: Promise<{ map: string }> }) {
  const { map } = await params;
  const mapMeta = data.maps.find((m) => m.id === map);
  if (!mapMeta) notFound();
  const mapId = map as MapId;

  const items = computeForMap(mapId).filter(
    (c) => !['EXCLUDED-RISK'].includes(c.theory.status)
  );
  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-10">
        <h1 className="text-2xl font-semibold">{mapMeta.name}</h1>
        <p className="mt-3 text-muted">
          No theories of change have been researched for this map yet.
        </p>
      </main>
    );
  }

  const summary = mapSummary(mapId);
  const ranked = rankByExpectedImpact(items);
  const ready = readyToFund(items);
  const needsEv = needsEvidence(items);

  // Deterministic jitter so chains sharing the same discrete (investment, impact)
  // cell don't render on top of each other.
  const jitter = (seed: number, i: number) => (((seed * 2654435761) % 1000) / 1000 - 0.5 + i * 0.013) * 0.34;
  const cellCount: Record<string, number> = {};
  const points: ScatterPoint[] = items.map(({ theory: t, result: r }) => {
    const bx = INVEST_X[t.investmentLevel ?? 'Unknown'] ?? 1;
    const by = IMPACT_Y[t.impactScale ?? 'Moderate'] ?? 2;
    const key = `${bx}-${by}`;
    const idx = (cellCount[key] = (cellCount[key] ?? 0) + 1);
    return {
      id: t.id,
      name: t.name,
      x: bx + jitter(t.id, idx),
      y: by + jitter(t.id * 7 + 1, idx),
      z: Math.max(1, Math.abs(r.eiCentral)),
      type: t.type,
      investment: t.investmentLevel ?? 'Unknown',
      impact: t.impactScale ?? '—',
      evidence: t.weakestEvidenceLevel,
    };
  });

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-5 py-8">
      <header>
        <div className="text-xs uppercase tracking-wide text-muted">{mapMeta.geography} · map</div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">{mapMeta.name}</h1>
        <p className="mt-2 max-w-3xl text-muted">{mapMeta.description}</p>
      </header>

      {(() => {
        const baseline = items.filter((c) => c.theory.provenance.modelUsed === 'imported-baseline').length;
        if (baseline === 0) return null;
        return (
          <div className="rounded-xl border border-[#c9a227]/40 bg-[#c9a227]/10 p-4 text-sm">
            <span className="font-semibold text-[#e0c460]">Imported baseline.</span> {baseline} of
            these {items.length} theories of change were imported from the prior Notion gap map —
            AI-generated there and human-reviewed by David, not re-researched in this run. Their
            chain-success and expected-impact figures are baseline estimates from each chain&apos;s
            weakest evidence level. Refreshing the per-claim layer and producing the divergence diff
            is the next research pass.
          </div>
        );
      })()}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Theories of change" value={summary.tocCount}
          sub={`${summary.benefitCount} benefit · ${summary.harmCount} harm · ${summary.mitigationCount} mitigation`} />
        <StatCard label="Investment-ready" value={summary.investmentReady}
          sub="passed skeptical review" />
        <StatCard label="Evidence gaps" value={summary.totalGaps} sub="across all chains" />
        <StatCard
          label="Net expected impact"
          value={<span className="text-xl">{formatPeople(summary.net.central)}</span>}
          sub={`range ${formatPeople(summary.net.low)} – ${formatPeople(summary.net.high)} · people-equiv/yr`}
        />
      </section>

      <section>
        <h2 className="mb-1 text-lg font-semibold">Opportunity map</h2>
        <p className="mb-3 text-sm text-muted">
          Impact scale vs. investment flowing today. Each chain&apos;s probability is a range — the
          numbers below the table are never single points.
        </p>
        <Card className="p-4">
          <OpportunityScatter points={points} />
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-1 text-lg font-semibold text-[#5cc985]">Ready to fund</h2>
          <p className="mb-3 text-sm text-muted">
            Strong/Moderate evidence with a capital gap — proven, waiting for money.
          </p>
          <BoardList items={ready} basePath={`/${map}`} empty="No chains currently clear the evidence bar with a capital gap — that itself is the finding." />
        </div>
        <div>
          <h2 className="mb-1 text-lg font-semibold text-[#e0c460]">Needs evidence first</h2>
          <p className="mb-3 text-sm text-muted">
            High-impact chains where a study would unlock investment.
          </p>
          <BoardList items={needsEv} basePath={`/${map}`} empty="No high-impact chains are evidence-gated right now." />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">All theories of change</h2>
        <TocTable items={ranked} basePath={`/${map}`} />
      </section>

      <p className="text-sm text-muted">
        Adjust the normative weights behind these figures in the{' '}
        <PageLink href="/workbench">Weights Workbench</PageLink>, or audit every autonomous
        call in <PageLink href="/review">Decision Review</PageLink>.
      </p>
    </main>
  );
}

function BoardList({
  items,
  basePath,
  empty,
}: {
  items: ReturnType<typeof computeForMap>;
  basePath: string;
  empty: string;
}) {
  if (items.length === 0)
    return <Card className="p-4 text-sm text-muted">{empty}</Card>;
  return (
    <div className="space-y-2">
      {items.map(({ theory: t }) => (
        <Link key={t.id} href={`${basePath}/toc/${t.id}`}>
          <Card className="p-3 transition hover:border-accent/50">
            <div className="flex items-start justify-between gap-2">
              <span className="font-medium">{t.name}</span>
              <EvidenceBadge level={t.weakestEvidenceLevel} />
            </div>
            <div className="mt-1 text-xs text-muted">
              {t.impactScale} impact · {t.primaryGapType} · {t.investmentLevel} investment
            </div>
            {t.investableInsight && (
              <p className="mt-2 text-[13px] text-foreground/80">{t.investableInsight}</p>
            )}
          </Card>
        </Link>
      ))}
    </div>
  );
}
