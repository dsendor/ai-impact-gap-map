'use client';

import { useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import type { Claim, TocType } from '@/lib/types';
import { INVESTMENT_COLORS, EVIDENCE_COLORS, INVESTMENT_NUMERIC } from '@/lib/constants';
import { stopHereShort, stopHereValue } from '@/lib/labels';

interface Props {
  claims: Claim[];
  weakestStep: number | null;
  tocType: TocType;
  investableInsight?: string | null;
}

function labelInvestment(level: string): string {
  switch (level) {
    case 'Heavy': return 'Heavy Investment';
    case 'Moderate': return 'Moderate Investment';
    case 'Light': return 'Light Investment';
    case 'Minimal/None': return 'Minimal Investment';
    case 'Unknown': return 'Unknown Investment';
    default: return level;
  }
}

function labelEvidence(level: string): string {
  switch (level) {
    case 'Strong': return 'Strong Evidence';
    case 'Moderate': return 'Moderate Evidence';
    case 'Speculative': return 'Speculative Evidence';
    case 'None': return 'No Evidence';
    default: return level;
  }
}

export function CausalChain({ claims, weakestStep, tocType, investableInsight }: Props) {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, margin: '-100px' });

  const sorted = [...claims]
    .filter((c) => (c.step ?? 0) > 0)
    .sort((a, b) => (a.step ?? 0) - (b.step ?? 0));

  // Find the break point: biggest investment drop between consecutive steps
  let breakIndex = -1;
  let maxDrop = 0;
  for (let i = 1; i < sorted.length; i++) {
    const prev = INVESTMENT_NUMERIC[(sorted[i - 1].investmentLevel ?? 'Unknown')] ?? 0;
    const curr = INVESTMENT_NUMERIC[(sorted[i].investmentLevel ?? 'Unknown')] ?? 0;
    const drop = prev - curr;
    if (drop > maxDrop) {
      maxDrop = drop;
      breakIndex = i;
    }
  }

  if (sorted.length === 0) return null;

  return (
    <div ref={containerRef}>
      {/* Horizontal on md+, vertical on mobile */}
      <div className="overflow-x-auto pb-4">
        <div className="flex flex-col md:flex-row items-stretch gap-0 min-w-0">
          {sorted.map((claim, i) => {
            const investColor =
              INVESTMENT_COLORS[(claim.investmentLevel ?? 'Unknown')] ?? '#6b7280';
            const evidenceColor =
              EVIDENCE_COLORS[(claim.evidenceLevel ?? 'None')] ?? '#6b7280';
            const isBreakPoint = i === breakIndex;
            const isPastBreak = breakIndex > -1 && i >= breakIndex;
            const isWeakest = (claim.step ?? -1) === weakestStep;
            const isGap = claim.isGap;
            const isExpanded = expandedId === claim.id;

            return (
              <div
                key={claim.id}
                className="flex flex-col md:flex-row items-stretch flex-1 min-w-0"
              >
                {/* Connector */}
                {i > 0 && (
                  <div className="flex items-center justify-center shrink-0">
                    {isBreakPoint ? (
                      <div className="flex flex-col md:flex-row items-center gap-1 px-2 py-3 md:py-0">
                        {/* Desktop: horizontal break */}
                        <div className="hidden md:block relative">
                          <svg
                            width="48"
                            height="24"
                            viewBox="0 0 48 24"
                            className="text-[var(--accent)]"
                          >
                            <line
                              x1="0" y1="12" x2="16" y2="12"
                              stroke="currentColor" strokeWidth="2" strokeDasharray="4 3"
                            />
                            <line
                              x1="32" y1="12" x2="48" y2="12"
                              stroke="currentColor" strokeWidth="2" strokeDasharray="4 3"
                            />
                            {/* Lightning bolt */}
                            <path
                              d="M18 6 L22 18 M26 6 L30 18"
                              stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                            />
                          </svg>
                        </div>
                        {/* Mobile: vertical break */}
                        <div
                          className="md:hidden w-px h-8"
                          style={{
                            background: `repeating-linear-gradient(180deg, var(--accent) 0px, var(--accent) 3px, transparent 3px, transparent 6px)`,
                          }}
                        />
                      </div>
                    ) : (
                      <>
                        {/* Desktop: arrow */}
                        <div className="hidden md:flex items-center px-1">
                          <svg width="20" height="12" viewBox="0 0 20 12">
                            <line
                              x1="0" y1="6" x2="14" y2="6"
                              stroke={isPastBreak ? 'var(--accent)' : investColor}
                              strokeWidth="1.5"
                              opacity={isPastBreak ? 0.4 : 0.5}
                              strokeDasharray={isPastBreak ? '3 3' : undefined}
                            />
                            <path
                              d="M13 2 L18 6 L13 10"
                              stroke={isPastBreak ? 'var(--accent)' : investColor}
                              strokeWidth="1.5"
                              fill="none"
                              opacity={isPastBreak ? 0.4 : 0.5}
                            />
                          </svg>
                        </div>
                        {/* Mobile: line */}
                        <div className="md:hidden flex justify-center">
                          <div
                            className="w-px h-5"
                            style={{
                              background: isPastBreak
                                ? `repeating-linear-gradient(180deg, var(--accent) 0px, var(--accent) 3px, transparent 3px, transparent 6px)`
                                : investColor,
                              opacity: isPastBreak ? 0.4 : 0.3,
                            }}
                          />
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Step card */}
                <div className="flex-1 min-w-0">
                  <motion.div
                    className={`rounded-lg p-4 cursor-pointer transition-all h-full ${
                      isWeakest ? 'ring-2 ring-yellow-400/40' : ''
                    }`}
                    style={{
                      background: isExpanded ? 'var(--surface-hover, var(--surface))' : 'var(--surface)',
                      border: `1px solid ${
                        isPastBreak && isGap
                          ? 'var(--accent)'
                          : isExpanded
                          ? 'var(--border-bright, var(--border))'
                          : 'var(--border)'
                      }`,
                      borderLeftWidth: isPastBreak && isGap ? '2px' : undefined,
                      borderLeftColor: isPastBreak && isGap ? 'var(--accent)' : undefined,
                      opacity: isInView ? 1 : 0,
                      transform: isInView ? 'none' : 'translateY(20px)',
                      transition: `opacity 0.5s ease ${i * 0.15}s, transform 0.5s ease ${i * 0.15}s, border-color 0.15s`,
                    }}
                    onClick={() => setExpandedId(isExpanded ? null : claim.id)}
                  >
                    {/* Header row */}
                    <div className="flex items-start gap-2 mb-2">
                      {/* Step badge */}
                      <div
                        className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs"
                        style={{
                          color: investColor,
                          fontFamily: 'var(--font-mono)',
                          backgroundColor: 'transparent',
                          border: `1.5px ${isGap ? 'dashed' : 'solid'} ${investColor}`,
                        }}
                      >
                        {claim.step ?? '?'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span
                          className="text-[10px] tracking-wider uppercase block mb-1"
                          style={{ fontFamily: 'var(--font-mono)', color: investColor }}
                        >
                          {labelInvestment(claim.investmentLevel ?? 'Unknown')}
                        </span>
                        {/* Claim text (causalClaim preferred, fall back to name) */}
                        <p
                          className="text-sm font-medium leading-tight"
                          style={{ color: 'var(--foreground)' }}
                        >
                          {claim.name}
                        </p>
                      </div>
                    </div>

                    {/* Evidence + value badges */}
                    <div
                      className="flex flex-wrap gap-x-2 text-[10px]"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      <span style={{ color: evidenceColor }}>
                        {labelEvidence(claim.evidenceLevel ?? 'None')}
                      </span>
                      {claim.valueIfWeStopHere && (
                        <>
                          <span style={{ color: 'var(--muted)' }}>&middot;</span>
                          <span style={{ color: 'var(--muted)' }}>
                            {stopHereShort(tocType)}: {stopHereValue(claim.valueIfWeStopHere, tocType)}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Expandable details */}
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        className="mt-3 pt-3 space-y-2 text-xs"
                        style={{ borderTop: '1px solid var(--border)' }}
                      >
                        {claim.keyEvidence && (
                          <div>
                            <span
                              className="text-[10px] uppercase"
                              style={{
                                fontFamily: 'var(--font-mono)',
                                letterSpacing: '0.15em',
                                color: 'var(--accent)',
                              }}
                            >
                              Key Evidence:{' '}
                            </span>
                            <span style={{ color: 'var(--foreground)', opacity: 0.8 }}>
                              {claim.keyEvidence}
                            </span>
                          </div>
                        )}
                        {claim.investmentNotes && (
                          <div>
                            <span
                              className="text-[10px] uppercase"
                              style={{
                                fontFamily: 'var(--font-mono)',
                                letterSpacing: '0.15em',
                                color: 'var(--accent)',
                              }}
                            >
                              Investment Notes:{' '}
                            </span>
                            <span style={{ color: 'var(--foreground)', opacity: 0.8 }}>
                              {claim.investmentNotes}
                            </span>
                          </div>
                        )}
                        {claim.notes && (
                          <div>
                            <span
                              className="text-[10px] uppercase"
                              style={{
                                fontFamily: 'var(--font-mono)',
                                letterSpacing: '0.15em',
                                color: 'var(--accent)',
                              }}
                            >
                              Notes:{' '}
                            </span>
                            <span style={{ color: 'var(--foreground)', opacity: 0.8 }}>
                              {claim.notes}
                            </span>
                          </div>
                        )}
                        {claim.source && (
                          <a
                            href={claim.source}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block hover:underline text-[10px] uppercase"
                            style={{
                              fontFamily: 'var(--font-mono)',
                              letterSpacing: '0.05em',
                              color: 'var(--accent)',
                            }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            Source &rarr;
                          </a>
                        )}
                      </motion.div>
                    )}
                  </motion.div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Break annotation */}
      {breakIndex > -1 && (
        <motion.div
          className="mt-4 p-4 rounded-lg text-center"
          style={{
            background: 'rgba(199, 64, 45, 0.08)',
            border: '1px solid rgba(199, 64, 45, 0.2)',
          }}
          initial={{ opacity: 0, y: 10 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: sorted.length * 0.15 + 0.2 }}
        >
          <p
            className="text-sm mb-1"
            style={{
              fontFamily: 'var(--font-display, serif)',
              color: 'var(--foreground)',
            }}
          >
            Investment drops significantly at step {sorted[breakIndex]?.step} — this is the chain
            break point.
          </p>
          <p className="text-xs" style={{ color: 'var(--muted)' }}>
            Steps past this point are under-invested relative to earlier steps in the chain.
          </p>
        </motion.div>
      )}

      {/* Investable Insight callout */}
      {investableInsight && (
        <motion.div
          className="mt-4 p-4 rounded-lg"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ delay: sorted.length * 0.15 + 0.4 }}
        >
          <span
            className="text-[10px] tracking-[0.15em] uppercase block mb-2"
            style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}
          >
            Investable Insight
          </span>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--foreground)', opacity: 0.85 }}>
            {investableInsight}
          </p>
        </motion.div>
      )}
    </div>
  );
}
