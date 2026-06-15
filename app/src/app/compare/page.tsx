import Link from 'next/link';
import { data } from '@/lib/data';
import { computeForMap, mapSummary } from '@/lib/compute';
import { Card, EvidenceBadge, TypeBadge } from '@/components/primitives';
import { formatPeople, formatPct } from '@/lib/aggregation';
import type { MapId } from '@/lib/types';

export const metadata = { title: 'Cross-map comparison · Gap Map Platform' };

export default function ComparePage() {
  const activeMaps = data.maps.filter((m) => data.theories.some((t) => t.map === m.id));

  // Top opportunities across all maps, ranked by absolute expected impact.
  // Dedupe by theory.id: computeForMap('ai-for-good-global') cross-lists science
  // ToCs, so they would appear twice without this guard.
  const all = [
    ...new Map(
      activeMaps
        .flatMap((m) =>
          computeForMap(m.id as MapId).filter(
            (c) => !['EXCLUDED-RISK', 'BLOCKED'].includes(c.theory.status)
          )
        )
        .map((c) => [c.theory.id, c])
    ).values(),
  ];
  const ranked = [...all].sort((a, b) => Math.abs(b.result.eiCentral) - Math.abs(a.result.eiCentral)).slice(0, 12);

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-5 py-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Cross-map comparison</h1>
        <p className="mt-2 max-w-3xl text-muted">
          The same framework across every map. Where should the next dollar go — and does the
          method generalize from a global domain to a single country?
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        {activeMaps.map((m) => {
          const s = mapSummary(m.id as MapId);
          return (
            <Card key={m.id} className="p-4">
              <Link href={`/${m.id}`} className="font-semibold hover:text-accent">{m.name}</Link>
              <div className="mt-2 space-y-1 text-sm">
                <Row label="Theories of change" value={s.tocCount} />
                <Row label="Investment-ready" value={s.investmentReady} />
                <Row label="Evidence gaps" value={s.totalGaps} />
                <Row label="Net expected impact" value={formatPeople(s.net.central)} />
              </div>
            </Card>
          );
        })}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Top opportunities across all maps</h2>
        <div className="overflow-x-auto rounded-xl border border-border panel-scroll">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-border bg-surface text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-3 py-2 font-medium">#</th>
                <th className="px-3 py-2 font-medium">Theory of change</th>
                <th className="px-3 py-2 font-medium">Map</th>
                <th className="px-3 py-2 font-medium">Type</th>
                <th className="px-3 py-2 font-medium">Weakest evidence</th>
                <th className="px-3 py-2 font-medium">Chain success</th>
                <th className="px-3 py-2 font-medium">Expected impact</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map(({ theory: t, result: r }, i) => (
                <tr key={`${t.map}-${t.id}`} className="border-b border-border/60 hover:bg-surface/60">
                  <td className="px-3 py-2 tabular-nums text-muted">{i + 1}</td>
                  <td className="px-3 py-2">
                    <Link href={`/${t.map}/toc/${t.id}`} className="font-medium hover:text-accent">{t.name}</Link>
                  </td>
                  <td className="px-3 py-2 text-xs text-muted">{data.maps.find((m) => m.id === t.map)?.name}</td>
                  <td className="px-3 py-2"><TypeBadge type={t.type} /></td>
                  <td className="px-3 py-2"><EvidenceBadge level={t.weakestEvidenceLevel} /></td>
                  <td className="px-3 py-2 tabular-nums text-xs">{formatPct(r.pCentral)}</td>
                  <td className="px-3 py-2 tabular-nums text-xs">{formatPeople(r.eiCentral)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted">
          Expected impact uses people-equivalent weights under the global-default preset. The
          South Africa figures already carry transferability discounts on non-local evidence.
        </p>
      </section>
    </main>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted">{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
