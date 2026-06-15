import Link from 'next/link';
import type { EvidenceLevel, InvestmentLevel, TocType } from '@/lib/types';

const EV_BG: Record<EvidenceLevel, string> = {
  Strong: 'bg-[#2d8a4e]',
  Moderate: 'bg-[#c9a227]',
  Speculative: 'bg-[#d4652a]',
  None: 'bg-[#c0392b]',
};

export function EvidenceBadge({ level }: { level: EvidenceLevel | null }) {
  if (!level) return <span className="text-muted">—</span>;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium text-white ${EV_BG[level]}`}
    >
      {level}
    </span>
  );
}

const TYPE_STYLE: Record<TocType, string> = {
  Benefit: 'bg-[#2d8a4e]/15 text-[#5cc985] border-[#2d8a4e]/40',
  Harm: 'bg-[#c0392b]/15 text-[#e8776a] border-[#c0392b]/40',
  Mitigation: 'bg-[#4f8cff]/15 text-[#84b0ff] border-[#4f8cff]/40',
};

export function TypeBadge({ type }: { type: TocType }) {
  return (
    <span className={`rounded border px-2 py-0.5 text-xs font-medium ${TYPE_STYLE[type]}`}>
      {type}
    </span>
  );
}

const INVEST_DOTS: Record<InvestmentLevel, number> = {
  Heavy: 4,
  Moderate: 3,
  Light: 2,
  'Minimal/None': 1,
  Unknown: 0,
};

export function InvestmentDots({ level }: { level: InvestmentLevel | null }) {
  const n = level ? INVEST_DOTS[level] : 0;
  return (
    <span className="inline-flex items-center gap-1" title={level ?? 'Unknown'}>
      {[1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className={`h-1.5 w-1.5 rounded-full ${i <= n ? 'bg-accent' : 'bg-border'}`}
        />
      ))}
      <span className="ml-1 text-xs text-muted">{level ?? 'Unknown'}</span>
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    'investment-ready': 'bg-[#2d8a4e]/20 text-[#5cc985]',
    'research-complete': 'bg-[#c9a227]/20 text-[#e0c460]',
    'skeptical-review-pending': 'bg-[#d4652a]/20 text-[#e89a6a]',
    BLOCKED: 'bg-[#c0392b]/20 text-[#e8776a]',
    'EXCLUDED-RISK': 'bg-[#6b7484]/25 text-[#aab2c0]',
    'not-viable': 'bg-[#6b7484]/25 text-[#aab2c0]',
  };
  return (
    <span className={`rounded px-2 py-0.5 text-xs font-medium ${map[status] ?? 'bg-surface-2 text-muted'}`}>
      {status}
    </span>
  );
}

export function Card({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-xl border border-border bg-surface ${className}`}>{children}</div>
  );
}

export function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
}) {
  return (
    <Card className="p-4">
      <div className="text-xs uppercase tracking-wide text-muted">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
      {sub && <div className="mt-0.5 text-xs text-muted">{sub}</div>}
    </Card>
  );
}

// Horizontal range bar: low–high band with a central marker. The product never
// shows a naked number — this is the default way a quantity is displayed.
export function RangeBar({
  low,
  central,
  high,
  domainMin,
  domainMax,
  format,
  color = 'var(--accent)',
}: {
  low: number;
  central: number;
  high: number;
  domainMin: number;
  domainMax: number;
  format: (n: number) => string;
  color?: string;
}) {
  const span = domainMax - domainMin || 1;
  const pct = (v: number) => `${Math.max(0, Math.min(100, ((v - domainMin) / span) * 100))}%`;
  return (
    <div className="w-full">
      <div className="relative h-2 w-full rounded-full bg-surface-2">
        <div
          className="absolute h-2 rounded-full opacity-40"
          style={{ left: pct(low), width: `calc(${pct(high)} - ${pct(low)})`, background: color }}
        />
        <div
          className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background"
          style={{ left: pct(central), background: color }}
        />
      </div>
      <div className="mt-1 flex justify-between text-[11px] tabular-nums text-muted">
        <span>{format(low)}</span>
        <span className="font-medium text-foreground">{format(central)}</span>
        <span>{format(high)}</span>
      </div>
    </div>
  );
}

export function PageLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-accent hover:underline">
      {children}
    </Link>
  );
}
