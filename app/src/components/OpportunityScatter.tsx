'use client';

import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
  Cell,
} from 'recharts';
import { useRouter } from 'next/navigation';

export interface ScatterPoint {
  id: number;
  name: string;
  x: number; // investment 1..4
  y: number; // impact 1..4
  z: number; // |expected impact| for bubble size
  type: 'Benefit' | 'Harm' | 'Mitigation';
  investment: string;
  impact: string;
  evidence: string | null;
}

const TYPE_COLOR: Record<string, string> = {
  Benefit: '#2d8a4e',
  Harm: '#c0392b',
  Mitigation: '#4f8cff',
};
const INVEST_LABELS = ['', 'Minimal', 'Light', 'Moderate', 'Heavy'];
const IMPACT_LABELS = ['', 'Small', 'Moderate', 'Large', 'Transf.'];

export function OpportunityScatter({ points }: { points: ScatterPoint[] }) {
  const router = useRouter();
  return (
    <div className="h-[420px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 16, right: 24, bottom: 36, left: 8 }}>
          {/* opportunity quadrant: high impact (y>=3) + low investment (x<=2) */}
          <ReferenceArea x1={0.5} x2={2.5} y1={2.5} y2={4.5} fill="#2d8a4e" fillOpacity={0.07} />
          <CartesianGrid strokeOpacity={0.12} />
          <XAxis
            type="number"
            dataKey="x"
            name="Investment"
            domain={[0.5, 4.5]}
            ticks={[1, 2, 3, 4]}
            tickFormatter={(v) => INVEST_LABELS[v] ?? ''}
            tick={{ fill: '#9aa3b2', fontSize: 12 }}
            label={{ value: 'Investment flowing today →', position: 'bottom', offset: 18, fill: '#6b7484', fontSize: 12 }}
          />
          <YAxis
            type="number"
            dataKey="y"
            name="Impact"
            domain={[0.5, 4.5]}
            ticks={[1, 2, 3, 4]}
            tickFormatter={(v) => IMPACT_LABELS[v] ?? ''}
            tick={{ fill: '#9aa3b2', fontSize: 12 }}
            label={{ value: '↑ Impact scale', angle: -90, position: 'left', offset: -8, fill: '#6b7484', fontSize: 12 }}
          />
          <ZAxis type="number" dataKey="z" range={[60, 520]} />
          <Tooltip
            cursor={{ strokeOpacity: 0.2 }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as ScatterPoint;
              return (
                <div className="max-w-xs rounded-lg border border-border bg-surface-2 p-3 text-xs shadow-xl">
                  <div className="font-medium text-foreground">{p.name}</div>
                  <div className="mt-1 text-muted">
                    {p.impact} impact · {p.investment} investment · {p.evidence ?? '—'} evidence
                  </div>
                  <div className="mt-1 text-accent">Click to open chain →</div>
                </div>
              );
            }}
          />
          <Scatter
            data={points}
            onClick={(p) => p && router.push(`./toc/${(p as unknown as ScatterPoint).id}`)}
            cursor="pointer"
          >
            {points.map((p) => (
              <Cell key={p.id} fill={TYPE_COLOR[p.type]} fillOpacity={0.78} />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
      <div className="-mt-2 text-center text-[11px] text-muted">
        Top-left quadrant = high impact, low investment ={' '}
        <span className="text-[#5cc985]">opportunity</span>. Bubble size = expected-impact magnitude.
      </div>
    </div>
  );
}
