'use client';

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export function Tornado({
  data,
}: {
  data: { step: number; name: string; varianceShare: number }[];
}) {
  const rows = [...data]
    .sort((a, b) => b.varianceShare - a.varianceShare)
    .map((d) => ({ ...d, label: `S${d.step}`, pct: Math.round(d.varianceShare * 100) }));
  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 28, top: 4, bottom: 4 }}>
          <XAxis type="number" hide domain={[0, 100]} />
          <YAxis
            type="category"
            dataKey="label"
            width={36}
            tick={{ fill: '#9aa3b2', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: '#ffffff08' }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as { name: string; pct: number };
              return (
                <div className="max-w-xs rounded-lg border border-border bg-surface-2 p-2 text-xs">
                  <div className="font-medium">{p.name}</div>
                  <div className="text-muted">{p.pct}% of chain-probability variance</div>
                </div>
              );
            }}
          />
          <Bar dataKey="pct" radius={[0, 4, 4, 0]} label={{ position: 'right', fill: '#9aa3b2', fontSize: 11, formatter: (v: unknown) => `${v ?? 0}%` }}>
            {rows.map((_, i) => (
              <Cell key={i} fill={i === 0 ? '#d4652a' : '#4f8cff'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
