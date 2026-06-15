'use client';

import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { Group } from '@visx/group';
import { scaleLinear } from '@visx/scale';
import { LinePath } from '@visx/shape';
import { AxisBottom, AxisLeft } from '@visx/axis';
import { GridRows, GridColumns } from '@visx/grid';
import { useTooltip } from '@visx/tooltip';
import { curveCatmullRom } from 'd3-shape';
import Link from 'next/link';
import type { ComputedTheory } from '@/lib/compute';
import type { InvestmentLevel, ImpactScale } from '@/lib/types';
import {
  DOMAIN_COLORS,
  TYPE_COLORS,
  EVIDENCE_SIZE,
  INVESTMENT_VALUES,
  IMPACT_VALUES,
} from '@/lib/constants';

// ── Constants ──────────────────────────────────────────
const MARGIN = { top: 40, right: 40, bottom: 80, left: 130 };

const INVESTMENT_LABELS: InvestmentLevel[] = [
  'Minimal/None',
  'Light',
  'Moderate',
  'Heavy',
];
const IMPACT_LABELS: ImpactScale[] = ['Small', 'Moderate', 'Large', 'Transformational'];

// Ordinal → position (1-indexed)
const INV_POS: Record<string, number> = {
  'Minimal/None': 1,
  Light: 2,
  Moderate: 3,
  Heavy: 4,
  Unknown: 0.5,
};

const IMP_POS: Record<string, number> = {
  Small: 1,
  Moderate: 2,
  Large: 3,
  Transformational: 4,
};

// Responsive container hook
function useContainerWidth(ref: React.RefObject<HTMLDivElement | null>): number {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const obs = new ResizeObserver(([entry]) => {
      setWidth(Math.floor(entry.contentRect.width));
    });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [ref]);
  return width;
}

// Responsive wrapper for use in server-component pages
export function OpportunityScatterWrapper({ items }: { items: ComputedTheory[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const width = useContainerWidth(containerRef);
  return (
    <div ref={containerRef} className="w-full overflow-hidden">
      {width > 0 && (
        <OpportunityScatter
          items={items}
          width={width}
          height={Math.min(600, Math.max(400, width * 0.5))}
        />
      )}
    </div>
  );
}

// Deterministic jitter from numeric seed
function jitter(seed: number, range = 0.3): number {
  const h = Math.abs((seed * 2654435761) % 1000) / 1000;
  return h * range - range / 2;
}

interface TooltipData {
  name: string;
  domain: string;
  investmentLevel: string;
  impactScale: string;
  evidenceLevel: string | null;
  mapId: string;
  tocId: number;
}

interface Props {
  items: ComputedTheory[];
  width: number;
  height: number;
}

export function OpportunityScatter({ items, width, height }: Props) {
  const [highlightedId, setHighlightedId] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const {
    tooltipData,
    tooltipLeft,
    tooltipTop,
    tooltipOpen,
    showTooltip,
    hideTooltip,
  } = useTooltip<TooltipData>();

  // Inner dimensions
  const innerWidth = Math.max(width - MARGIN.left - MARGIN.right, 100);
  const innerHeight = Math.max(height - MARGIN.top - MARGIN.bottom, 100);

  // Scales
  const xScale = useMemo(
    () => scaleLinear({ domain: [0, 5], range: [0, innerWidth] }),
    [innerWidth]
  );
  const yScale = useMemo(
    () => scaleLinear({ domain: [0, 5], range: [innerHeight, 0] }),
    [innerHeight]
  );

  // Position getters
  const getX = useCallback(
    (t: ComputedTheory) => {
      const base = INV_POS[t.theory.investmentLevel ?? 'Unknown'] ?? 0.5;
      return xScale(base + jitter(t.theory.id, 0.3));
    },
    [xScale]
  );

  const getY = useCallback(
    (t: ComputedTheory) => {
      const base = IMP_POS[t.theory.impactScale ?? 'Moderate'] ?? 2;
      return yScale(base + jitter(t.theory.id * 7 + 1, 0.3));
    },
    [yScale]
  );

  // Opportunity zone (top-left quadrant: low investment [0,2.5], high impact [2.5,5])
  const opportunityX = xScale(0);
  const opportunityY = yScale(5);
  const opportunityW = xScale(2.5) - xScale(0);
  const opportunityH = yScale(2.5) - yScale(5);

  if (width < 200) return null;

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        width={width}
        height={height}
        role="img"
        aria-label="Scatter plot showing AI theories of change by investment level versus impact scale"
      >
        <Group left={MARGIN.left} top={MARGIN.top}>
          {/* Opportunity zone */}
          <rect
            x={opportunityX}
            y={opportunityY}
            width={opportunityW}
            height={opportunityH}
            fill="rgba(199, 64, 45, 0.08)"
            stroke="rgba(199, 64, 45, 0.35)"
            strokeDasharray="6,4"
            strokeWidth={1.5}
            rx={8}
          />
          <text
            x={opportunityX + 12}
            y={opportunityY + 20}
            fill="rgba(199, 64, 45, 0.7)"
            fontSize={11}
            fontWeight={500}
            fontFamily="var(--font-mono)"
            style={{ textTransform: 'uppercase', letterSpacing: '0.1em' } as React.CSSProperties}
          >
            OPPORTUNITY ZONE
          </text>

          {/* Grid */}
          <GridRows
            scale={yScale}
            width={innerWidth}
            tickValues={[1, 2, 3, 4]}
            stroke="#2E2B27"
            strokeOpacity={0.4}
          />
          <GridColumns
            scale={xScale}
            height={innerHeight}
            tickValues={[1, 2, 3, 4]}
            stroke="#2E2B27"
            strokeOpacity={0.4}
          />

          {/* Dots — one per ToC */}
          {items.map((item) => {
            const cx = getX(item);
            const cy = getY(item);
            const r = EVIDENCE_SIZE[item.theory.weakestEvidenceLevel ?? 'None'] ?? 10;
            const domainColor = DOMAIN_COLORS[item.theory.domain] ?? '#8E8578';
            const typeColor = TYPE_COLORS[item.theory.type] ?? '#8E8578';
            const isHighlighted = highlightedId === null || highlightedId === item.theory.id;

            return (
              <circle
                key={item.theory.id}
                cx={cx}
                cy={cy}
                r={r}
                fill={domainColor}
                stroke={typeColor}
                strokeWidth={3}
                fillOpacity={isHighlighted ? 0.35 : 0.1}
                strokeOpacity={isHighlighted ? 1 : 0.15}
                style={{
                  cursor: 'pointer',
                  transition: 'fill-opacity 0.3s, stroke-opacity 0.3s',
                }}
                onMouseEnter={(e) => {
                  setHighlightedId(item.theory.id);
                  showTooltip({
                    tooltipData: {
                      name: item.theory.name,
                      domain: item.theory.domain,
                      investmentLevel: item.theory.investmentLevel ?? 'Unknown',
                      impactScale: item.theory.impactScale ?? '—',
                      evidenceLevel: item.theory.weakestEvidenceLevel,
                      mapId: item.theory.map,
                      tocId: item.theory.id,
                    },
                    tooltipLeft: e.clientX,
                    tooltipTop: e.clientY,
                  });
                }}
                onMouseLeave={() => {
                  setHighlightedId(null);
                  hideTooltip();
                }}
              />
            );
          })}

          {/* Axes */}
          <AxisBottom
            scale={xScale}
            top={innerHeight}
            tickValues={[1, 2, 3, 4]}
            tickFormat={(v) => INVESTMENT_LABELS[(v as number) - 1] ?? ''}
            stroke="#2E2B27"
            tickStroke="#2E2B27"
            tickLabelProps={() => ({
              fill: '#8E8578',
              fontSize: 10,
              fontFamily: 'var(--font-mono)',
              textAnchor: 'middle' as const,
              dy: 4,
            })}
            label="Investment Level →"
            labelOffset={35}
            labelProps={{
              fill: '#8E8578',
              fontSize: 11,
              fontWeight: 500,
              textAnchor: 'middle' as const,
            }}
          />
          <AxisLeft
            scale={yScale}
            tickValues={[1, 2, 3, 4]}
            tickFormat={(v) => IMPACT_LABELS[(v as number) - 1] ?? ''}
            stroke="#2E2B27"
            tickStroke="#2E2B27"
            tickLabelProps={() => ({
              fill: '#8E8578',
              fontSize: 10,
              fontFamily: 'var(--font-mono)',
              textAnchor: 'end' as const,
              dx: -8,
            })}
            label="↑ Impact Scale"
            labelOffset={100}
            labelProps={{
              fill: '#8E8578',
              fontSize: 11,
              fontWeight: 500,
              textAnchor: 'middle' as const,
            }}
          />
        </Group>
      </svg>

      {/* Tooltip — fixed position, uses clientX/Y to escape overflow:hidden */}
      {tooltipOpen && tooltipData && (
        <div
          style={{
            position: 'fixed',
            left: (tooltipLeft ?? 0) + 14,
            top: (tooltipTop ?? 0) - 10,
            transform: 'translateY(-100%)',
            background: '#1C1A17',
            border: '1px solid #3E3A35',
            borderRadius: 6,
            padding: '8px 12px',
            color: 'var(--foreground)',
            fontSize: 12,
            maxWidth: 260,
            pointerEvents: 'none',
            zIndex: 9999,
          }}
        >
          <div
            style={{
              fontSize: 10,
              marginBottom: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontFamily: 'var(--font-mono)',
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                backgroundColor: DOMAIN_COLORS[tooltipData.domain] ?? '#8E8578',
                display: 'inline-block',
                flexShrink: 0,
              }}
            />
            <span style={{ color: DOMAIN_COLORS[tooltipData.domain] ?? '#8E8578' }}>
              {tooltipData.domain}
            </span>
          </div>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              lineHeight: 1.3,
              marginBottom: 4,
            }}
          >
            {tooltipData.name}
          </div>
          <div style={{ fontSize: 10, color: '#8E8578', fontFamily: 'var(--font-mono)' }}>
            {tooltipData.impactScale} impact · {tooltipData.investmentLevel} investment
          </div>
          <div style={{ fontSize: 10, color: 'var(--accent)', fontFamily: 'var(--font-mono)', marginTop: 4 }}>
            Click to open chain →
          </div>
        </div>
      )}

      {/* Legend */}
      <div
        className="flex flex-wrap items-center justify-center gap-2 pt-4 mt-2"
        style={{
          borderTop: '1px solid var(--border)',
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}
      >
        {/* DOMAIN */}
        <span style={{ color: 'var(--accent)' }}>DOMAIN:</span>
        {Object.entries(DOMAIN_COLORS).slice(0, 6).map(([d, color]) => (
          <span key={d} className="flex items-center gap-1" style={{ color: '#8E8578' }}>
            <span
              className="w-2 h-2 rounded-full inline-block"
              style={{ backgroundColor: color }}
            />
            {d}
          </span>
        ))}

        <span style={{ color: '#8E8578' }}>|</span>

        {/* TYPE */}
        <span style={{ color: 'var(--accent)' }}>TYPE:</span>
        {Object.entries(TYPE_COLORS).map(([t, color]) => (
          <span key={t} className="flex items-center gap-1" style={{ color: '#8E8578' }}>
            <span
              className="rounded-full inline-block"
              style={{
                width: '10px',
                height: '10px',
                border: `2.5px solid ${color}`,
                backgroundColor: 'rgba(142, 133, 120, 0.2)',
              }}
            />
            {t}
          </span>
        ))}

        <span style={{ color: '#8E8578' }}>|</span>

        {/* EVIDENCE (size) */}
        <span style={{ color: 'var(--accent)' }}>EVIDENCE:</span>
        {(['Strong', 'Moderate', 'Speculative', 'None'] as const).map((e) => (
          <span key={e} className="flex items-center gap-1" style={{ color: '#8E8578' }}>
            <span
              className="rounded-full inline-block"
              style={{
                width: EVIDENCE_SIZE[e],
                height: EVIDENCE_SIZE[e],
                backgroundColor: '#8E8578',
              }}
            />
            {e}
          </span>
        ))}
      </div>
    </div>
  );
}
