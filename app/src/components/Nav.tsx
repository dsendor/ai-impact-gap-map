'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { MapInstance } from '@/lib/types';
import { MAP_GROUPS } from '@/lib/mapGroups';

export function Nav({ maps }: { maps: MapInstance[] }) {
  const pathname = usePathname();
  const links = [
    { href: '/explore', label: 'Overview' },
    { href: '/compare', label: 'Compare' },
    { href: '/trajectory', label: 'Trajectory' },
    { href: '/workbench', label: 'Weights Workbench' },
    { href: '/review', label: 'Decision Review' },
    { href: '/methodology', label: 'Methodology' },
  ];
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
        <Link href="/explore" className="font-semibold tracking-tight">
          Gap Map<span className="text-accent"> Platform</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          {links.map((l) => {
            const active = l.href === '/explore' ? pathname === '/explore' : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-md px-3 py-1.5 ${
                  active ? 'bg-surface-2 text-foreground' : 'text-muted hover:text-foreground'
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-3 text-sm">
          {MAP_GROUPS.map((g) => (
            <div key={g.id} className="flex items-center gap-1">
              <span className="hidden text-[11px] uppercase tracking-wide text-muted xl:inline">
                {g.id === 'impact' ? 'Impact' : 'Science'}
              </span>
              {g.maps.map((id) => {
                const m = maps.find((x) => x.id === id);
                if (!m) return null;
                const active = pathname.startsWith(`/${m.id}`);
                return (
                  <Link
                    key={m.id}
                    href={`/${m.id}`}
                    className={`rounded-md border px-3 py-1.5 ${
                      active
                        ? 'border-accent/60 bg-accent/10 text-foreground'
                        : 'border-border text-muted hover:text-foreground'
                    }`}
                    title={m.description ?? ''}
                  >
                    {m.id === 'ai-for-good-global' ? 'Global' : m.name}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}
