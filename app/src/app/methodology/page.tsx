import { Card } from '@/components/primitives';
import { data } from '@/lib/data';

export const metadata = { title: 'Methodology · Gap Map Platform' };

export default function MethodologyPage() {
  const params = data.parameters;
  const ev = params.filter((p) => p.category === 'evidence-probability');
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-5 py-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Methodology</h1>
        <p className="mt-2 text-muted">
          How chains are rated, reviewed, and aggregated. The full protocol lives as markdown in
          the repository&apos;s <code className="text-foreground">methodology/</code> folder, ported
          from the source-of-truth Notion pages.
        </p>
      </header>

      <Section title="Evidence levels (named, never numeric)">
        <p>
          Each causal claim is rated <Badge>Strong</Badge> <Badge>Moderate</Badge>{' '}
          <Badge>Speculative</Badge> <Badge>None</Badge>, anchored to GiveWell, Cochrane GRADE, and
          Social Programs That Work. A chain is only as strong as its weakest link. When unsure, we
          rate down.
        </p>
      </Section>

      <Section title="Gap types (the canonical eight)">
        <p className="text-sm text-muted">
          Needs Evidence · Needs Capital · Needs Time · Needs Evidence + Time · Needs Evidence +
          Capital · Needs Evidence + Capital + Time · Needs Capital + Time · Not a Gap. The gap type
          tells a funder exactly what action a chain needs.
        </p>
      </Section>

      <Section title="Skeptical review — the load-bearing gate">
        <p>
          No chain is marked <span className="text-foreground">investment-ready</span> without a
          passing skeptical review, run by an independent agent that assumes the chain delivers no
          value until each step earns its way in with external evidence. The six checks (pre-mortem,
          tiered impact, confounder completeness, investable-insight stress test, adjacent-investment
          reality check, end-state feasibility) plus a causal DAG are recorded on every chain and
          enforced by a database trigger.
        </p>
      </Section>

      <Section title="Exclusion screen">
        <p>
          Every candidate is screened before research. Chains whose research would require engaging
          with offensive-cyber or bio/chem-weapons capability are tagged{' '}
          <span className="text-foreground">EXCLUDED-RISK</span> with a reason and never silently
          deleted. Defensive and beneficial chains near those areas stay in scope; every boundary
          call is logged to the decision ledger.
        </p>
      </Section>

      <Section title="Aggregation — ranges, never a naked number">
        <p>
          Per-step evidence tiers map to success-probability ranges anchored to the IPCC calibrated
          likelihood scale. Chain probability is the serial product of its steps, with a survival
          factor for uncontrolled chain-negating confounders. A 10,000-draw Monte Carlo produces
          P10/P50/P90; the weakest-link probability is shown alongside as a transparency bound.
          Every normative input is a live control in the Weights Workbench.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-4">
          {ev.map((p) => {
            const v = p.value as { low: number; central: number; high: number };
            return (
              <Card key={p.id} className="p-3 text-center">
                <div className="text-xs text-muted">{p.key}</div>
                <div className="mt-1 text-sm tabular-nums">
                  {Math.round(v.low * 100)}–{Math.round(v.central * 100)}–{Math.round(v.high * 100)}%
                </div>
              </Card>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-muted">
          Note: &quot;None&quot; is a wide diffuse band, never zero — collapsing it would zero out
          whole chains.
        </p>
      </Section>

      <Section title="Provenance & citations">
        <p>
          Every row records the model that produced it and any safety-classifier refusals. Every
          cited source is checked against arXiv, Crossref, and Semantic Scholar; unverified
          citations are flagged in the chain view, not hidden.
        </p>
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-lg font-semibold">{title}</h2>
      <div className="text-[15px] leading-relaxed text-foreground/90">{children}</div>
    </section>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="mr-1 rounded bg-surface-2 px-1.5 py-0.5 text-xs">{children}</span>;
}
