import { data } from '@/lib/data';
import { Card } from '@/components/primitives';
import { ReviewClient } from './ReviewClient';

export const metadata = { title: 'Decision Review · Gap Map Platform' };

export default function ReviewPage() {
  const excluded = data.theories.filter((t) => t.status === 'EXCLUDED-RISK');
  const refusals = data.theories.filter((t) => t.provenance.refusalCount > 0);

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-5 py-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Decision Review</h1>
        <p className="mt-2 max-w-3xl text-muted">
          Every autonomous decision is logged with its rationale, the strongest alternative,
          a confidence level, and the condition that would reverse it. Approve, flag, or note
          each one — your choices export as JSON for write-back on the next run.
        </p>
      </header>

      <ReviewClient decisions={data.decisions} maps={data.maps} />

      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-2 text-lg font-semibold">Exclusions &amp; refusals</h2>
          <Card className="p-4">
            {excluded.length === 0 && refusals.length === 0 ? (
              <p className="text-sm text-muted">
                No ToCs were excluded as <span className="text-foreground">EXCLUDED-RISK</span> and
                no safety-classifier refusals were logged during this run. The exclusion screen ran
                on every candidate before research (see Methodology).
              </p>
            ) : (
              <ul className="space-y-2 text-sm">
                {excluded.map((t) => (
                  <li key={t.id} className="rounded-lg border border-border p-2">
                    <span className="font-medium">{t.name}</span> — EXCLUDED-RISK
                    <div className="text-xs text-muted">{t.exclusionReason}</div>
                  </li>
                ))}
                {refusals.map((t) => (
                  <li key={`r-${t.id}`} className="rounded-lg border border-border p-2">
                    <span className="font-medium">{t.name}</span> — {t.provenance.refusalCount} refusal(s) logged
                    <div className="text-xs text-muted">{t.provenance.notes}</div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
        <div>
          <h2 className="mb-2 text-lg font-semibold">Provenance audit</h2>
          <Card className="p-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-muted">
                  <th className="pb-2 font-medium">Theory of change</th>
                  <th className="pb-2 font-medium">Researched</th>
                  <th className="pb-2 font-medium">Reviewed</th>
                </tr>
              </thead>
              <tbody>
                {data.theories.map((t) => (
                  <tr key={t.id} className="border-t border-border/60">
                    <td className="py-1.5 pr-2">{t.name}</td>
                    <td className="py-1.5 pr-2 text-xs text-muted">{t.provenance.modelUsed ?? '—'}</td>
                    <td className="py-1.5 text-xs text-muted">{t.provenance.reviewModelUsed ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      </section>
    </main>
  );
}
