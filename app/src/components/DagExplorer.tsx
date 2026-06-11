'use client';

import { useCallback, useMemo, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
  type Node,
  type Edge,
  type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { Claim, EvidenceLevel } from '@/lib/types';

const EV_FILL: Record<EvidenceLevel, string> = {
  Strong: '#2d8a4e',
  Moderate: '#c9a227',
  Speculative: '#d4652a',
  None: '#c0392b',
};
const EV_EMOJI: Record<EvidenceLevel, string> = {
  Strong: '✅',
  Moderate: '⚠️',
  Speculative: '❓',
  None: '❌',
};

type StepData = {
  label: string;
  step: number;
  evidence: EvidenceLevel | null;
  investment: string | null;
  valueIfStop: string | null;
  isBottleneck: boolean;
  onSelect: () => void;
};

function StepNode({ data }: NodeProps) {
  const d = data as unknown as StepData;
  const fill = d.evidence ? EV_FILL[d.evidence] : '#6b7484';
  return (
    <div
      onClick={d.onSelect}
      className={`w-52 cursor-pointer rounded-lg border p-3 text-left shadow-lg transition ${
        d.isBottleneck ? 'border-yellow-400 ring-2 ring-yellow-400/40' : 'border-black/30'
      }`}
      style={{ background: fill, color: '#fff' }}
    >
      <Handle type="target" position={Position.Left} className="!bg-white/60" />
      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide opacity-90">
        <span>Step {d.step}</span>
        <span>
          {d.evidence ? `${d.evidence} ${EV_EMOJI[d.evidence]}` : '—'}
        </span>
      </div>
      <div className="mt-1 text-[13px] leading-snug">{d.label}</div>
      <div className="mt-1.5 text-[11px] opacity-90">
        Invest: {d.investment ?? '—'} · Stop-here: {d.valueIfStop ?? '—'}
      </div>
      <Handle type="source" position={Position.Right} className="!bg-white/60" />
    </div>
  );
}

const nodeTypes = { step: StepNode };

export function DagExplorer({
  claims,
  weakestStep,
}: {
  claims: Claim[];
  weakestStep: number | null;
}) {
  const steps = useMemo(
    () => claims.filter((c) => (c.step ?? 0) > 0).sort((a, b) => (a.step ?? 0) - (b.step ?? 0)),
    [claims]
  );
  const [selected, setSelected] = useState<Claim | null>(steps[0] ?? null);

  const nodes: Node[] = useMemo(
    () =>
      steps.map((c, i) => ({
        id: String(c.step),
        type: 'step',
        position: { x: i * 250, y: (i % 2) * 26 },
        data: {
          label: c.name,
          step: c.step ?? i + 1,
          evidence: c.evidenceLevel,
          investment: c.investmentLevel,
          valueIfStop: c.valueIfWeStopHere,
          isBottleneck: (c.step ?? -1) === weakestStep,
          onSelect: () => setSelected(c),
        } satisfies StepData,
      })),
    [steps, weakestStep]
  );

  const edges: Edge[] = useMemo(
    () =>
      steps.slice(1).map((c, i) => {
        const from = steps[i];
        const ev = from.evidenceLevel;
        return {
          id: `${from.step}-${c.step}`,
          source: String(from.step),
          target: String(c.step),
          animated: ev === 'Speculative' || ev === 'None',
          label: ev ? `${ev} ${EV_EMOJI[ev]}` : undefined,
          labelStyle: { fill: '#9aa3b2', fontSize: 11 },
          labelBgStyle: { fill: '#131722' },
          style: { stroke: ev ? EV_FILL[ev] : '#6b7484', strokeWidth: 2.5 },
        };
      }),
    [steps]
  );

  const onInit = useCallback(() => {}, []);

  return (
    <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
      <div className="h-[360px] rounded-xl border border-border bg-surface">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onInit={onInit}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          proOptions={{ hideAttribution: true }}
          nodesDraggable={false}
          nodesConnectable={false}
        >
          <Background color="#262d3d" gap={18} />
          <Controls showInteractive={false} className="!bg-surface-2 !border-border" />
        </ReactFlow>
      </div>
      <div className="rounded-xl border border-border bg-surface p-4">
        {selected ? (
          <div className="space-y-2 text-sm">
            <div className="text-xs uppercase tracking-wide text-muted">
              Step {selected.step} detail
            </div>
            <div className="font-medium">{selected.name}</div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[13px]">
              <dt className="text-muted">Evidence</dt>
              <dd>{selected.evidenceLevel ?? '—'}</dd>
              <dt className="text-muted">Investment</dt>
              <dd>{selected.investmentLevel ?? '—'}</dd>
              <dt className="text-muted">Stop here</dt>
              <dd>{selected.valueIfWeStopHere ?? '—'}</dd>
              <dt className="text-muted">Who benefits</dt>
              <dd>{selected.whoBenefits ?? '—'}</dd>
              <dt className="text-muted">Bottleneck</dt>
              <dd>{selected.keyBottleneck ?? '—'}</dd>
              <dt className="text-muted">AI changes this?</dt>
              <dd>{selected.aiChangesThis ?? '—'}</dd>
            </dl>
            {selected.keyEvidence && (
              <p className="border-t border-border pt-2 text-[13px] text-muted">
                {selected.keyEvidence}
              </p>
            )}
            {selected.sources.length > 0 && (
              <div className="border-t border-border pt-2">
                <div className="text-xs text-muted">Sources</div>
                <ul className="mt-1 space-y-1">
                  {selected.sources.map((s) => (
                    <li key={s.id} className="text-[12px]">
                      <a href={s.url} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                        {s.title ?? s.url}
                      </a>{' '}
                      {s.citationVerified === true && <span title="citation verified">✓</span>}
                      {s.citationVerified === false && <span title="citation unverified">⚠</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted">Select a step.</p>
        )}
      </div>
    </div>
  );
}
