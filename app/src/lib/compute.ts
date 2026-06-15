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

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  const idx = (sorted.length - 1) * q;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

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

// mapNet sums draw arrays elementwise across all non-excluded ToCs for a map,
// then takes quantiles of the sum. This is statistically correct under the
// independence assumption (each ToC is seeded differently). The comonotonic
// variant sums sorted draws — a worst-case upper bound assuming all ToCs succeed
// or fail together (maximum correlation).
export function mapNet(
  map: MapId,
  params: WorkbenchParams = defaultParams
): {
  indep: { low: number; central: number; high: number };
  comonotonic: { low: number; central: number; high: number };
} {
  const items = computeForMap(map, params).filter(
    (c) => !['EXCLUDED-RISK', 'BLOCKED'].includes(c.theory.status)
  );
  const draws = Math.max(200, params.monteCarloDraws);
  const netIndep: number[] = new Array(draws).fill(0);
  const netComon: number[] = new Array(draws).fill(0);

  for (const { theory } of items) {
    const res = aggregateChain(theory, params, { returnSamples: true });
    const samples = res.eiSamples!;
    const sorted = [...samples].sort((a, b) => a - b);
    for (let i = 0; i < draws; i++) {
      netIndep[i] += samples[i];
      netComon[i] += sorted[i];
    }
  }

  netIndep.sort((a, b) => a - b);
  netComon.sort((a, b) => a - b);

  return {
    indep: {
      low: quantile(netIndep, 0.1),
      central: quantile(netIndep, 0.5),
      high: quantile(netIndep, 0.9),
    },
    comonotonic: {
      low: quantile(netComon, 0.1),
      central: quantile(netComon, 0.5),
      high: quantile(netComon, 0.9),
    },
  };
}

export function mapSummary(map: MapId, params: WorkbenchParams = defaultParams) {
  const items = computeForMap(map, params).filter(
    (c) => !['EXCLUDED-RISK', 'BLOCKED'].includes(c.theory.status)
  );
  const benefits = items.filter((c) => c.theory.type === 'Benefit');
  const investmentReady = items.filter((c) => c.theory.status === 'investment-ready').length;
  const gaps = items.reduce((n, c) => n + (c.theory.numberOfGaps ?? 0), 0);
  // Net expected-impact index: computed via draw-array elementwise sum (correct
  // under independence) rather than summing per-ToC quantiles (invalid in general).
  const { indep: net, comonotonic: netComonotonic } = mapNet(map, params);
  // Gross harm exposure at the conservative P90 tail (Q6): sum the worst-case
  // magnitude of every active Harm chain, kept separate from the net figure so a
  // sea of benefits cannot net a large tail-risk harm down to invisibility. Harm
  // ei draws are negative (sign = -1), so the conservative tail (largest harm) is
  // the most-negative quantile, eiLow; we take its magnitude.
  const grossHarm = items
    .filter((c) => c.theory.type === 'Harm')
    .reduce((sum, c) => {
      const result = aggregateChain(c.theory, params);
      return sum + Math.abs(result.eiLow);
    }, 0);
  return {
    tocCount: items.length,
    benefitCount: benefits.length,
    harmCount: items.filter((c) => c.theory.type === 'Harm').length,
    mitigationCount: items.filter((c) => c.theory.type === 'Mitigation').length,
    investmentReady,
    totalGaps: gaps,
    net,
    netComonotonic,
    grossHarm,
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
