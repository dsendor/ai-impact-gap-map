'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { ComputedTheory } from '@/lib/compute';
import type { MapId } from '@/lib/types';
import { OpportunityScatterWrapper } from '@/components/OpportunityScatter';
import { TocTable } from '@/components/TocTable';
import { Card, StatCard, EvidenceBadge, PageLink } from '@/components/primitives';
import { formatPeople } from '@/lib/aggregation';
import type { MapInstance } from '@/lib/types';

type GeographyFilter = 'All' | 'Global' | 'California' | 'South Africa';

interface MapPageClientProps {
  mapMeta: MapInstance;
  mapId: MapId;
  allItems: ComputedTheory[];
  summary: {
    tocCount: number;
    benefitCount: number;
    harmCount: number;
    mitigationCount: number;
    investmentReady: number;
    totalGaps: number;
    net: { low: number; central: number; high: number };
    netComonotonic?: { low: number; central: number; high: number };
    grossHarm: number;
  };
  baselineCount: number;
}

function rankByExpectedImpact(items: ComputedTheory[]): ComputedTheory[] {
  return [...items].sort((a, b) => Math.abs(b.result.eiCentral) - Math.abs(a.result.eiCentral));
}

function readyToFund(items: ComputedTheory[]): ComputedTheory[] {
  return items.filter((c) => {
    const ev = c.theory.weakestEvidenceLevel;
    const gap = c.theory.primaryGapType ?? '';
    return (
      c.theory.type === 'Benefit' &&
      (ev === 'Strong' || ev === 'Moderate') &&
      gap.includes('Capital')
    );
  });
}

function needsEvidence(items: ComputedTheory[]): ComputedTheory[] {
  return items.filter((c) => {
    const gap = c.theory.primaryGapType ?? '';
    const impact = c.theory.impactScale;
    return (
      c.theory.type === 'Benefit' &&
      gap.includes('Evidence') &&
      (impact === 'Transformational' || impact === 'Large')
    );
  });
}

function BoardList({
  items,
  empty,
}: {
  items: ComputedTheory[];
  empty: string;
}) {
  if (items.length === 0)
    return <Card className="p-4 text-sm text-muted">{empty}</Card>;
  return (
    <div className="space-y-2">
      {items.map(({ theory: t }) => (
        <Link key={t.id} href={`/${t.map}/toc/${t.id}`}>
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

export function MapPageClient({
  mapMeta,
  mapId,
  allItems,
  summary,
  baselineCount,
}: MapPageClientProps) {
  const [geographyFilter, setGeographyFilter] = useState<GeographyFilter>('All');

  const items =
    mapId === 'ai-for-good-global' && geographyFilter !== 'All'
      ? allItems.filter((c) => c.theory.geographyTags?.includes(geographyFilter))
      : allItems;

  const ranked = rankByExpectedImpact(items);
  const ready = readyToFund(items);
  const needsEv = needsEvidence(items);

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-5 py-8">
      <header>
        <div className="text-xs uppercase tracking-wide text-muted">{mapMeta.geography} · map</div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">{mapMeta.name}</h1>
        <p className="mt-2 max-w-3xl text-muted">{mapMeta.description}</p>
      </header>

      {baselineCount > 0 && (
        <div className="rounded-xl border border-[#c9a227]/40 bg-[#c9a227]/10 p-4 text-sm">
          <span className="font-semibold text-[#e0c460]">Imported baseline.</span> {baselineCount} of
          these {allItems.length} theories of change were imported from the prior Notion gap map —
          AI-generated there and human-reviewed by David, not re-researched in this run. Their
          chain-success and expected-impact figures are baseline estimates from each chain&apos;s
          weakest evidence level. Refreshing the per-claim layer and producing the divergence diff
          is the next research pass.
        </div>
      )}

      {mapId === 'ai-for-good-global' && (
        <div className="flex gap-2">
          {(['All', 'Global', 'California', 'South Africa'] as const).map((g) => (
            <button
              key={g}
              onClick={() => setGeographyFilter(g)}
              className={`rounded-md border px-3 py-1 text-sm transition-colors ${
                geographyFilter === g
                  ? 'border-accent/60 bg-accent/10 text-foreground'
                  : 'border-border text-muted hover:text-foreground'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      )}

      {mapId === 'ai-for-good-global' && geographyFilter === 'California' && (
        <div className="rounded-xl border border-[#D4900A]/40 bg-[#D4900A]/10 p-4 text-sm">
          <span className="font-semibold text-[#D4900A]">California lens.</span>{' '}
          Showing the {allItems.filter((c) => c.theory.geographyTags?.includes('California')).length} theories of change
          most relevant to California — from the original curated CA portfolio. The full CA policy analysis
          and dual-chain examples are at{' '}
          <Link href="/california" className="text-accent underline">the California gap map</Link>.
        </div>
      )}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Theories of change" value={summary.tocCount}
          sub={`${summary.benefitCount} benefit · ${summary.harmCount} harm · ${summary.mitigationCount} mitigation`} />
        <StatCard label="Investment-ready" value={summary.investmentReady}
          sub="passed skeptical review" />
        <StatCard label="Evidence gaps" value={summary.totalGaps} sub="across all chains" />
        {mapId === 'ai-for-science' ? (
          <StatCard
            label="Discovery profile"
            value={
              <span className="text-xl">
                {items.filter((c) => c.theory.discoverySignificance === 'Foundational' || c.theory.discoverySignificance === 'Major').length}
                {' '}Foundational/Major
              </span>
            }
            sub="scored on discovery significance — people-equiv impact intentionally not shown"
          />
        ) : (
          <StatCard
            label="Net expected impact"
            value={<span className="text-xl">{formatPeople(summary.net.central)}</span>}
            sub={
              <>
                <span>range {formatPeople(summary.net.low)} – {formatPeople(summary.net.high)} · people-equiv/yr</span>
                {summary.netComonotonic && (
                  <span className="block mt-1 text-xs text-muted opacity-70">
                    Comonotonic upper bound: {formatPeople(summary.netComonotonic.high)} (assumes all ToCs succeed together)
                  </span>
                )}
              </>
            }
          />
        )}
        {summary.grossHarm > 0 && (
          <StatCard
            label="Total harm exposure (P90)"
            value={
              <span className="text-xl text-[#e8776a]">
                −{formatPeople(summary.grossHarm)}
              </span>
            }
            sub={
              <span className="text-[#e8776a]/80">
                conservative tail · sum of worst-case harm magnitudes · people-equiv/yr · not netted
              </span>
            }
          />
        )}
      </section>

      <section>
        <h2 className="mb-1 text-lg font-semibold">Opportunity map</h2>
        <p className="mb-3 text-sm text-muted">
          Impact scale vs. investment flowing today. Each chain&apos;s probability is a range — the
          numbers below the table are never single points.
        </p>
        <Card className="p-4">
          <OpportunityScatterWrapper items={items} />
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-1 text-lg font-semibold text-[#5cc985]">Ready to fund</h2>
          <p className="mb-3 text-sm text-muted">
            Strong/Moderate evidence with a capital gap — proven, waiting for money.
          </p>
          <BoardList items={ready} empty="No chains currently clear the evidence bar with a capital gap — that itself is the finding." />
        </div>
        <div>
          <h2 className="mb-1 text-lg font-semibold text-[#e0c460]">Needs evidence first</h2>
          <p className="mb-3 text-sm text-muted">
            High-impact chains where a study would unlock investment.
          </p>
          <BoardList items={needsEv} empty="No high-impact chains are evidence-gated right now." />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">All theories of change</h2>
        <TocTable items={ranked} peopleEquiv={mapId !== 'ai-for-science'} />
      </section>

      <p className="text-sm text-muted">
        Adjust the normative weights behind these figures in the{' '}
        <PageLink href="/workbench">Weights Workbench</PageLink>, or audit every autonomous
        call in <PageLink href="/review">Decision Review</PageLink>.
      </p>
    </main>
  );
}
