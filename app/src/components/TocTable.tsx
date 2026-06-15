import Link from 'next/link';
import type { ComputedTheory } from '@/lib/compute';
import { EvidenceBadge, TypeBadge, InvestmentDots, StatusPill } from './primitives';
import { formatPeople, formatPct } from '@/lib/aggregation';

export function TocTable({ items, peopleEquiv = true }: { items: ComputedTheory[]; peopleEquiv?: boolean }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border panel-scroll">
      <table className="w-full min-w-[880px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-border bg-surface text-left text-xs uppercase tracking-wide text-muted">
            <th className="px-3 py-2 font-medium">Theory of Change</th>
            <th className="px-3 py-2 font-medium">Type</th>
            <th className="px-3 py-2 font-medium">Impact</th>
            <th className="px-3 py-2 font-medium">Weakest evidence</th>
            <th className="px-3 py-2 font-medium">Investment</th>
            <th className="px-3 py-2 font-medium">Primary gap</th>
            <th className="px-3 py-2 font-medium" title="Monte Carlo chain-success probability (P10–P90)">
              Chain success
            </th>
            <th className="px-3 py-2 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {items.map(({ theory: t, result: r }) => (
            <tr key={t.id} className="border-b border-border/60 hover:bg-surface/60">
              <td className="px-3 py-2">
                <Link href={`/${t.map}/toc/${t.id}`} className="font-medium text-foreground hover:text-accent">
                  {t.name}
                </Link>
                <div className="text-xs text-muted">{t.domain}</div>
              </td>
              <td className="px-3 py-2"><TypeBadge type={t.type} /></td>
              <td className="px-3 py-2">
                {t.impactScale ?? '—'}
                {t.achievableImpactScale && t.achievableImpactScale !== t.impactScale && (
                  <div className="text-xs text-muted">achievable: {t.achievableImpactScale}</div>
                )}
              </td>
              <td className="px-3 py-2"><EvidenceBadge level={t.weakestEvidenceLevel} /></td>
              <td className="px-3 py-2"><InvestmentDots level={t.investmentLevel} /></td>
              <td className="px-3 py-2 text-xs">{t.primaryGapType ?? '—'}</td>
              <td className="px-3 py-2 tabular-nums text-xs">
                <span className="text-foreground">{formatPct(r.pCentral)}</span>
                <span className="text-muted"> ({formatPct(r.pLow)}–{formatPct(r.pHigh)})</span>
                {peopleEquiv && (
                  <div className="text-[11px] text-muted">
                    EI {formatPeople(r.eiCentral)} ({formatPeople(r.eiLow)}–{formatPeople(r.eiHigh)})
                  </div>
                )}
              </td>
              <td className="px-3 py-2"><StatusPill status={t.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
