import { Workbench } from './Workbench';
import { data } from '@/lib/data';

export const metadata = { title: 'Weights Workbench · Gap Map Platform' };

export default function WorkbenchPage() {
  return (
    <main className="mx-auto max-w-7xl space-y-6 px-5 py-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Weights Workbench</h1>
        <p className="mt-2 max-w-3xl text-muted">
          Every normative input below is <span className="text-foreground">AI-set, pending review</span>.
          Adjust any of them and the rankings, probabilities, and net expected-impact recompute
          live in your browser — no re-run, no server. The map ships with three presets so review
          is a comparison, not a yes/no.
        </p>
      </header>
      <Workbench theories={data.theories} parameters={data.parameters} maps={data.maps} />
    </main>
  );
}
