import { notFound } from 'next/navigation';
import Link from 'next/link';
import { data } from '@/lib/data';
import { defaultParams } from '@/lib/compute';
import { aggregateChain, formatPeople, formatPct } from '@/lib/aggregation';
import { CausalChain } from '@/components/CausalChain';
import { Tornado } from '@/components/Tornado';
import {
  Card, EvidenceBadge, TypeBadge, InvestmentDots, StatusPill, RangeBar,
} from '@/components/primitives';
import { stopHereLabel, stopHereValue } from '@/lib/labels';

export function generateStaticParams() {
  return data.theories.map((t) => ({ map: t.map, id: String(t.id) }));
}

export default async function TocPage({
  params,
}: {
  params: Promise<{ map: string; id: string }>;
}) {
  const { map, id } = await params;
  const theory = data.theories.find((t) => t.id === Number(id) && t.map === map);
  if (!theory) notFound();
  const result = aggregateChain(theory, defaultParams);
  const steps = theory.claims.filter((c) => (c.step ?? 0) > 0).sort((a, b) => (a.step ?? 0) - (b.step ?? 0));
  const review = theory.skepticalReview;

  return (
    <main className="mx-auto max-w-6xl space-y-7 px-5 py-8">
      <div className="text-sm">
        <Link href={`/${map}`} className="text-accent hover:underline">
          ← {data.maps.find((m) => m.id === map)?.name}
        </Link>
      </div>

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <TypeBadge type={theory.type} />
          <StatusPill status={theory.status} />
          <span className="text-xs text-muted">{theory.domain}</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">{theory.name}</h1>
        {theory.chainNarrative && <p className="max-w-3xl text-muted">{theory.chainNarrative}</p>}
      </header>

      {/* Aggregate ranges — never a naked number */}
      <section className="grid gap-4 md:grid-cols-3">
        <Card className="p-4">
          <div className="text-xs uppercase tracking-wide text-muted">Chain-success probability</div>
          <div className="mt-3">
            <RangeBar low={result.pLow} central={result.pCentral} high={result.pHigh}
              domainMin={0} domainMax={1} format={formatPct} />
          </div>
          <div className="mt-2 text-xs text-muted">
            Weakest-link bound: {formatPct(result.weakestLinkP)}
            {result.weakestStep ? ` (step ${result.weakestStep})` : ''}
          </div>
        </Card>
        {theory.map === 'ai-for-science' ? (
          <Card className="p-4">
            <div className="text-xs uppercase tracking-wide text-muted">Discovery significance</div>
            <div className="mt-3 text-2xl font-semibold">{theory.discoverySignificance ?? 'Unscored'}</div>
            <div className="mt-2 text-xs text-muted">
              People-equivalent expected impact is intentionally not shown for science chains —
              see the Science Value Framework. The cross-listed view on the AI Impact Gap Map
              still carries the {theory.impactScale ?? '—'} impact scale.
            </div>
          </Card>
        ) : (
          <Card className="p-4">
            <div className="text-xs uppercase tracking-wide text-muted">Expected impact (people-equiv)</div>
            <div className="mt-3">
              <RangeBar low={result.eiLow} central={result.eiCentral} high={result.eiHigh}
                domainMin={Math.min(0, result.eiLow)} domainMax={Math.max(result.eiHigh, 1)}
                format={formatPeople} color={theory.type === 'Harm' ? 'var(--harm)' : 'var(--benefit)'} />
            </div>
            <div className="mt-2 text-xs text-muted">
              {theory.impactScale} full-chain
              {theory.achievableImpactScale ? ` · ${theory.achievableImpactScale} achievable` : ''}
            </div>
          </Card>
        )}
        <Card className="p-4">
          <div className="text-xs uppercase tracking-wide text-muted">Where the uncertainty lives</div>
          <div className="mt-1"><Tornado data={result.sensitivity} /></div>
        </Card>
      </section>

      {/* Ground-up DALY model detail — shown only when all 5 required factors are present */}
      {theory.impactModel && (['addressable_population','baseline_burden_rate','ai_attributable_fraction','adoption_fraction','dalys_per_event'] as const).every((f) => theory.impactModel![f]) && (
        <section>
          <div className="mb-2 flex items-center gap-2">
            <h2 className="text-base font-semibold">How this number is built</h2>
            <span className="rounded bg-[#2d8a4e]/20 px-2 py-0.5 text-xs font-medium text-[#5cc985]">ground-up model</span>
            <span className="text-xs text-muted">
              {theory.type === 'Harm' ? 'DALYs incurred per year' : 'DALYs averted per year'}
            </span>
          </div>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border bg-surface text-left text-xs uppercase tracking-wide text-muted">
                  <th className="px-3 py-2 font-medium">Factor</th>
                  <th className="px-3 py-2 font-medium tabular-nums">Low</th>
                  <th className="px-3 py-2 font-medium tabular-nums">Central</th>
                  <th className="px-3 py-2 font-medium tabular-nums">High</th>
                  <th className="px-3 py-2 font-medium">Unit</th>
                  <th className="px-3 py-2 font-medium">Source</th>
                </tr>
              </thead>
              <tbody>
                {(['addressable_population','baseline_burden_rate','ai_attributable_fraction','adoption_fraction','dalys_per_event','avertable_fraction'] as const)
                  .filter((f) => theory.impactModel![f])
                  .map((f) => {
                    const row = theory.impactModel![f]!;
                    return (
                      <tr key={f} className="border-b border-border/60">
                        <td className="px-3 py-2 font-mono text-xs">{f}</td>
                        <td className="px-3 py-2 tabular-nums text-muted">{row.low?.toLocaleString()}</td>
                        <td className="px-3 py-2 tabular-nums font-medium">{row.central?.toLocaleString()}</td>
                        <td className="px-3 py-2 tabular-nums text-muted">{row.high?.toLocaleString()}</td>
                        <td className="px-3 py-2 text-xs text-muted">{row.unit ?? '—'}</td>
                        <td className="px-3 py-2 text-xs text-muted">{row.source ?? '—'}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {theory.investableInsight && (
        <Card className="border-[#2d8a4e]/40 bg-[#2d8a4e]/10 p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-[#5cc985]">Investable insight</div>
          <p className="mt-1 text-[15px]">{theory.investableInsight}</p>
          {theory.investmentCase && <p className="mt-2 text-sm text-muted">{theory.investmentCase}</p>}
        </Card>
      )}

      {theory.provenance.modelUsed === 'imported-baseline' && (
        <section className="rounded-xl border border-[#c9a227]/40 bg-[#c9a227]/10 p-4 text-sm">
          <span className="font-semibold text-[#e0c460]">Imported baseline.</span> This
          theory of change was imported from the prior Notion gap map — AI-generated there and
          human-reviewed by David, not fresh research from this run. The per-claim evidence
          layer, causal chain, and an independent skeptical review are the divergence work pending
          research capacity. The figures below are a baseline estimate derived from the chain&apos;s
          weakest evidence level only.
        </section>
      )}

      {steps.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Causal chain</h2>
          <CausalChain
            claims={theory.claims}
            weakestStep={result.weakestStep}
            tocType={theory.type}
            investableInsight={theory.investableInsight}
          />
        </section>
      )}

      {steps.length > 0 && (
      <section>
        <h2 className="mb-3 text-lg font-semibold">Chain summary</h2>
        <div className="overflow-x-auto rounded-xl border border-border panel-scroll">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-border bg-surface text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-3 py-2 font-medium">Step</th>
                <th className="px-3 py-2 font-medium">Claim</th>
                <th className="px-3 py-2 font-medium">Evidence</th>
                <th className="px-3 py-2 font-medium">{stopHereLabel(theory.type)}</th>
                <th className="px-3 py-2 font-medium">Investment</th>
                <th className="px-3 py-2 font-medium">AI changes this?</th>
              </tr>
            </thead>
            <tbody>
              {steps.map((c, idx) => {
                const bottleneck = (c.step ?? -1) === result.weakestStep;
                return (
                  <tr key={c.id} className={`border-b border-border/60 ${bottleneck ? 'bg-[#c9a227]/10' : ''}`}>
                    <td className="px-3 py-2 tabular-nums">{c.step}</td>
                    <td className="px-3 py-2">
                      <div>{c.name}</div>
                      {c.keyBottleneck && <div className="text-xs text-muted">Bottleneck: {c.keyBottleneck}</div>}
                    </td>
                    <td className="px-3 py-2"><EvidenceBadge level={c.evidenceLevel} /></td>
                    <td className="px-3 py-2">
                      <span className="font-medium">{stopHereValue(c.valueIfWeStopHere, theory.type)}</span>
                      {idx > 0 && c.valueIfWeStopHere != null &&
                        steps[idx - 1].valueIfWeStopHere === c.valueIfWeStopHere && (
                        <span className="ml-1 text-xs text-muted">· no marginal value</span>
                      )}
                      {c.whoBenefits && <div className="text-xs text-muted">{c.whoBenefits}</div>}
                    </td>
                    <td className="px-3 py-2"><InvestmentDots level={c.investmentLevel} /></td>
                    <td className="px-3 py-2 text-xs">{c.aiChangesThis ?? '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {theory.keyConfounders && (
          <p className="mt-3 text-sm text-muted">
            <span className="font-medium text-foreground">Key confounders: </span>
            {theory.keyConfounders}
          </p>
        )}
      </section>
      )}

      {/* Skeptical review — the gate is part of the product */}
      <section>
        <h2 className="mb-3 text-lg font-semibold">Skeptical review</h2>
        {review ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`rounded px-2.5 py-1 text-sm font-medium ${
                review.verdict === 'pass' ? 'bg-[#2d8a4e]/20 text-[#5cc985]'
                : review.verdict === 'conditional' ? 'bg-[#c9a227]/20 text-[#e0c460]'
                : 'bg-[#c0392b]/20 text-[#e8776a]'}`}>
                Verdict: {review.verdict}
              </span>
              {review.evidenceLevelBefore && review.evidenceLevelAfter && (
                <span className="text-sm text-muted">
                  Weakest evidence {review.evidenceLevelBefore} → {review.evidenceLevelAfter}
                </span>
              )}
              <span className="text-xs text-muted">reviewed by {review.reviewer}</span>
            </div>
            {review.preMortem && (
              <Card className="p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-muted">Pre-mortem</div>
                <p className="mt-1 text-sm">{review.preMortem}</p>
              </Card>
            )}
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="border-[#c0392b]/30 p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-[#e8776a]">What&apos;s broken</div>
                <p className="mt-1 whitespace-pre-line text-sm">{review.whatsBroken ?? '—'}</p>
              </Card>
              <Card className="p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-muted">What&apos;s salvageable</div>
                <p className="mt-1 whitespace-pre-line text-sm">{review.whatsSalvageable ?? '—'}</p>
              </Card>
            </div>
            {review.earlyWarningIndicators && review.earlyWarningIndicators.length > 0 && (
              <Card className="border-[#c0392b]/30 p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-[#e8776a]">
                  Early-warning indicators
                </div>
                <p className="mt-1 text-xs text-muted">
                  Leading signals that this harm is materialising. Thin evidence does not exonerate a harm —
                  these are watched rather than dismissed.
                </p>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border text-xs uppercase tracking-wide text-muted">
                        <th className="py-1.5 pr-3 font-medium">Indicator</th>
                        <th className="py-1.5 pr-3 font-medium">Threshold</th>
                        <th className="py-1.5 pr-3 font-medium">Data source</th>
                        <th className="py-1.5 font-medium">Current status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {review.earlyWarningIndicators.map((e, i) => (
                        <tr key={i} className="border-b border-border/50 align-top">
                          <td className="py-2 pr-3 font-medium">{e.indicator}</td>
                          <td className="py-2 pr-3 text-muted">{e.threshold}</td>
                          <td className="py-2 pr-3 text-muted">{e.dataSource}</td>
                          <td className="py-2 text-muted">{e.currentStatus}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
            <details className="rounded-xl border border-border bg-surface p-4">
              <summary className="cursor-pointer text-sm font-medium">All six checks</summary>
              <dl className="mt-3 space-y-2 text-sm">
                {([
                  ['Pre-mortem', review.preMortem],
                  ['1 · Tiered impact', review.checks.tieredImpact],
                  ['1a · Who benefits', review.checks.whoBenefits],
                  ['2 · Confounder completeness', review.checks.confounderCompleteness],
                  ['3 · Investable-insight stress test', review.checks.investableInsightStressTest],
                  ['3a · Adjacent-investment check', review.checks.adjacentInvestmentCheck],
                  ['4 · Investment-level sanity', review.checks.investmentLevelSanity],
                  ['4a · Investment-level verification', review.checks.investmentLevelVerification],
                  ['4b · Capital-sources annotation', review.checks.capitalSourcesAnnotation],
                  ['5 · End-state feasibility', review.checks.endStateFeasibility],
                ] as const).filter(([, v]) => v).map(([label, v]) => (
                  <div key={label}>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt>
                    <dd className="mt-0.5 whitespace-pre-line">{v}</dd>
                  </div>
                ))}
              </dl>
            </details>
          </div>
        ) : (
          <Card className="p-4 text-sm text-muted">
            Skeptical review pending — this chain is not yet eligible to be marked investment-ready.
          </Card>
        )}
      </section>

      {/* Provenance */}
      <section className="text-xs text-muted">
        <span className="font-medium">Provenance:</span> researched by {theory.provenance.modelUsed ?? '—'}
        {theory.provenance.reviewModelUsed ? `, reviewed by ${theory.provenance.reviewModelUsed}` : ''}
        {theory.provenance.refusalCount > 0 ? ` · ${theory.provenance.refusalCount} refusal(s) logged` : ''}
        {theory.provenance.notes ? ` · ${theory.provenance.notes}` : ''}
      </section>
    </main>
  );
}
