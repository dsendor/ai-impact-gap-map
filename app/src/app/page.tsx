import { data } from '@/lib/data';

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 px-6 py-16">
      <h1 className="text-4xl font-bold tracking-tight">Gap Map Platform</h1>
      <p className="text-lg text-neutral-600 dark:text-neutral-300">
        Where would resources — capital, talent, attention — create the most good
        through AI? A multi-map, evidence-rated atlas of theories of change.
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        {data.maps.map((m) => (
          <div
            key={m.id}
            className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800"
          >
            <div className="font-semibold">{m.name}</div>
            <div className="text-sm text-neutral-500">{m.geography}</div>
            <div className="mt-2 text-xs uppercase tracking-wide text-neutral-400">
              {m.status}
            </div>
          </div>
        ))}
      </div>
      <p className="text-sm text-neutral-400">
        {data.meta.tocCount} theories of change · {data.meta.claimCount} causal claims ·{' '}
        {data.meta.sourceCount} sources · exported {data.meta.exportedAt.slice(0, 10)}
      </p>
    </main>
  );
}
