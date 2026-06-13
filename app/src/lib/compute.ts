// Build-time enrichment: load Workbench params from the export, run the
// aggregation engine over every theory, and expose ranked, computed views.
// Server components import this; client components recompute live from the same
// pure aggregation module with user-adjusted params.

import { data } from './data';
import {
  aggregateChain,
  paramsFromRows,
  type ChainResult,
  type WorkbenchParams,
} from './aggregation';
import type { MapId, Theory } from './types';

export const defaultParams: WorkbenchParams = paramsFromRows(data.parameters);

export interface ComputedTheory {
  theory: Theory;
  result: ChainResult;
}

// David review 2026-06-12: AI for Science ToCs are cross-listed into the
// AI Impact Gap Map (global) so the impact picture includes science chains.
// Canonical detail pages stay under /ai-for-science.
const CROSS_LIST: Partial<Record<MapId, MapId[]>> = {
  'ai-for-good-global': ['ai-for-science'],
};

export function computeForMap(map: MapId, params: WorkbenchParams = defaultParams): ComputedTheory[] {
  const sources = [map, ...(CROSS_LIST[map] ?? [])];
  return data.theories
    .filter((t) => sources.includes(t.map as MapId))
    .map((theory) => ({ theory, result: aggregateChain(theory, params) }));
}

// Expected-impact magnitude for ranking (absolute central value).
export function rankByExpectedImpact(items: ComputedTheory[]): ComputedTheory[] {
  return [...items].sort((a, b) => Math.abs(b.result.eiCentral) - Math.abs(a.result.eiCentral));
}

export function mapSummary(map: MapId, params: WorkbenchParams = defaultParams) {
  const items = computeForMap(map, params).filter(
    (c) => !['EXCLUDED-RISK', 'BLOCKED'].includes(c.theory.status)
  );
  const benefits = items.filter((c) => c.theory.type === 'Benefit');
  const investmentReady = items.filter((c) => c.theory.status === 'investment-ready').length;
  const gaps = items.reduce((n, c) => n + (c.theory.numberOfGaps ?? 0), 0);
  // Net expected-impact index range (sum of signed eiLow/eiCentral/eiHigh).
  const net = items.reduce(
    (acc, c) => ({
      low: acc.low + c.result.eiLow,
      central: acc.central + c.result.eiCentral,
      high: acc.high + c.result.eiHigh,
    }),
    { low: 0, central: 0, high: 0 }
  );
  return {
    tocCount: items.length,
    benefitCount: benefits.length,
    harmCount: items.filter((c) => c.theory.type === 'Harm').length,
    mitigationCount: items.filter((c) => c.theory.type === 'Mitigation').length,
    investmentReady,
    totalGaps: gaps,
    net,
  };
}

// "Ready to fund": strong/moderate weakest evidence + a capital gap.
export function readyToFund(items: ComputedTheory[]): ComputedTheory[] {
  return items.filter((c) => {
    const ev = c.theory.weakestEvidenceLevel;
    const gap = c.theory.primaryGapType ?? '';
    return (
      c.theory.type === 'Benefit' &&
      (ev === 'Strong' || ev === 'Moderate') &&
      gap.includes('Capital')
    );
  });
}

// "Needs evidence first": high impact but evidence is the gap.
export function needsEvidence(items: ComputedTheory[]): ComputedTheory[] {
  return items.filter((c) => {
    const gap = c.theory.primaryGapType ?? '';
    const impact = c.theory.impactScale;
    return (
      c.theory.type === 'Benefit' &&
      gap.includes('Evidence') &&
      (impact === 'Transformational' || impact === 'Large')
    );
  });
}
