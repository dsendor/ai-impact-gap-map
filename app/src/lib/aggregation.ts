// Aggregation engine (Design A — see decision ledger #6).
//
// Per-step success probability is sampled from IPCC-anchored evidence-tier ranges.
// Chain probability = serial product of step probabilities. Uncontrolled
// chain-negating confounders apply one shared survival factor. Transferability
// discounts multiply the affected step. A Monte Carlo (default 10k draws)
// produces P10/P50/P90. Weakest-link probability is computed alongside as a
// transparency bound. Expected-impact index = chain success probability ×
// impact-scale people-weight × type sign.
//
// This module is PURE and runs both at build time (server components) and live
// in the browser (Weights Workbench recompute). It never reads the DB.

import type {
  Claim,
  EvidenceLevel,
  ImpactScale,
  Parameter,
  Theory,
  TocType,
} from './types';

export interface Range {
  low: number;
  central: number;
  high: number;
}

export interface WorkbenchParams {
  evidenceProb: Record<EvidenceLevel, Range>;
  chainNegatingConfounderFactor: Range;
  monteCarloDraws: number;
  impactWeight: Record<ImpactScale, Range>;
  typeSign: Record<TocType, number>;
  transferability: Record<string, number>;
  domainWeight: Record<string, number>;
  // Q6 conservative-harm preset. When true, Harm chains use wider precautionary
  // probability bands for thin-evidence steps (None/Speculative) and never take a
  // downward transferability discount. OFF by default.
  harmPrecaution: boolean;
  harmPrecautionBands: { None: Range; Speculative: Range };
  harmTransferabilityFloor: number;
}

export const DEFAULT_PARAMS: WorkbenchParams = {
  evidenceProb: {
    Strong: { low: 0.75, central: 0.86, high: 0.94 },
    Moderate: { low: 0.55, central: 0.7, high: 0.83 },
    Speculative: { low: 0.25, central: 0.45, high: 0.66 },
    None: { low: 0.02, central: 0.2, high: 0.7 },
  },
  chainNegatingConfounderFactor: { low: 0.55, central: 0.72, high: 0.88 },
  monteCarloDraws: 10000,
  impactWeight: {
    Transformational: { low: 1e8, central: 3e8, high: 1e9 },
    Large: { low: 1e7, central: 3e7, high: 1e8 },
    Moderate: { low: 1e6, central: 3e6, high: 1e7 },
    Small: { low: 1e5, central: 3e5, high: 1e6 },
  },
  typeSign: { Benefit: 1, Mitigation: 0.5, Harm: -1 },
  transferability: { direct: 1.0, adjacent: 0.8, distant: 0.55 },
  domainWeight: {},
  harmPrecaution: false,
  harmPrecautionBands: {
    None: { low: 0.2, central: 0.45, high: 0.8 },
    Speculative: { low: 0.35, central: 0.55, high: 0.85 },
  },
  harmTransferabilityFloor: 1.0,
};

export const PRESETS: Record<string, Partial<WorkbenchParams> & { label: string }> = {
  'global-default': { label: 'Global default' },
  'harm-weighted': {
    label: 'Harm-weighted',
    typeSign: { Benefit: 1, Mitigation: 0.5, Harm: -2 },
  },
  'sa-local-priorities': {
    label: 'SA local priorities',
    domainWeight: {
      Healthcare: 1.5,
      'Agriculture/Water': 1.5,
      'Government/Public Services': 1.5,
    },
  },
  // Q6 (David 2026-06-13): conservative-harm preset. Default OFF. When ON, Harm
  // chains use wider precautionary bands for thin-evidence steps and take no
  // downward transferability discount. Surfaced as a Weights-Workbench toggle.
  'harm-precaution': {
    label: 'Harm precaution',
    harmPrecaution: true,
  },
};

export function applyPreset(base: WorkbenchParams, presetId: string): WorkbenchParams {
  const preset = PRESETS[presetId];
  if (!preset) return base;
  return {
    ...base,
    ...preset,
    evidenceProb: { ...base.evidenceProb, ...(preset.evidenceProb ?? {}) },
    impactWeight: { ...base.impactWeight, ...(preset.impactWeight ?? {}) },
    typeSign: { ...base.typeSign, ...(preset.typeSign ?? {}) },
    transferability: { ...base.transferability, ...(preset.transferability ?? {}) },
    domainWeight: { ...base.domainWeight, ...(preset.domainWeight ?? {}) },
    harmPrecautionBands: { ...base.harmPrecautionBands, ...(preset.harmPrecautionBands ?? {}) },
  };
}

// Build a params object from the exported parameters[] rows (DB-backed defaults).
export function paramsFromRows(rows: Parameter[]): WorkbenchParams {
  const p: WorkbenchParams = structuredClone(DEFAULT_PARAMS);
  for (const row of rows) {
    const v = row.value as Range & { value?: number };
    if (row.category === 'evidence-probability' && row.key in p.evidenceProb) {
      p.evidenceProb[row.key as EvidenceLevel] = v;
    } else if (row.category === 'simulation' && row.key === 'chain_negating_confounder_factor') {
      p.chainNegatingConfounderFactor = v;
    } else if (row.category === 'simulation' && row.key === 'monte_carlo_draws') {
      p.monteCarloDraws = v.value ?? 10000;
    } else if (row.category === 'normative-weight' && row.key.startsWith('impact.')) {
      p.impactWeight[row.key.slice(7) as ImpactScale] = v;
    } else if (row.category === 'normative-weight' && row.key.startsWith('type.')) {
      p.typeSign[row.key.slice(5) as TocType] = v.value ?? 0;
    } else if (row.category === 'transferability-discount') {
      p.transferability[row.key] = v.value ?? 1;
    } else if (row.category === 'other' && row.key === 'harm-precaution.None') {
      p.harmPrecautionBands.None = v;
    } else if (row.category === 'other' && row.key === 'harm-precaution.Speculative') {
      p.harmPrecautionBands.Speculative = v;
    } else if (row.category === 'other' && row.key === 'harm-precaution.discount_floor') {
      p.harmTransferabilityFloor = v.value ?? 1;
    }
  }
  return p;
}

// --- sampling -------------------------------------------------------------

// Triangular sample from a {low, central, high} range. Cheap, bounded, and the
// standard choice when only three points are known (GiveWell-style subjective
// quantiles). Mode = central; support = [low, high].
function sampleTriangular(r: Range, u: number): number {
  const { low: a, central: c, high: b } = r;
  if (b <= a) return c;
  const fc = (c - a) / (b - a);
  if (u < fc) return a + Math.sqrt(u * (b - a) * (c - a));
  return b - Math.sqrt((1 - u) * (b - a) * (b - c));
}

// Deterministic PRNG (mulberry32) so build-time and client recompute agree and
// runs are reproducible.
function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  const idx = (sorted.length - 1) * q;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

export type ImpactModelFactor = { low: number; central: number; high: number };

export interface ChainResult {
  // chain success probability
  pLow: number;
  pCentral: number;
  pHigh: number;
  // expected-impact index (signed people-equivalent)
  eiLow: number;
  eiCentral: number;
  eiHigh: number;
  // weakest-link probability bound (transparency, Design B)
  weakestLinkP: number;
  weakestStep: number | null;
  // per-step mean contribution to chain-probability variance (tornado input)
  sensitivity: { step: number; name: string; varianceShare: number }[];
  // raw draw array — only populated when aggregateChain is called with returnSamples:true
  eiSamples?: number[];
  // which impact estimation method was used for this chain
  impactMethod: 'ground-up' | 'categorical';
}

function stepEvidence(c: Claim): EvidenceLevel {
  return (c.evidenceLevel ?? 'None') as EvidenceLevel;
}

// A chain has uncontrolled chain-negating confounders if the ToC names confounders
// AND no skeptical review recorded them as controlled. We approximate from the
// presence of keyConfounders text plus the review verdict; callers may override.
export function aggregateChain(
  theory: Theory,
  params: WorkbenchParams,
  opts: { hasUncontrolledConfounder?: boolean; returnSamples?: boolean } = {}
): ChainResult {
  const steps = theory.claims
    .filter((c) => (c.step ?? 0) > 0)
    .sort((a, b) => (a.step ?? 0) - (b.step ?? 0));

  // Tier-1 standalone (no steps): treat the single claim as a one-step chain.
  // Summary-only baseline ToCs (imported, no claim layer): synthesize a single
  // pseudo-step from the chain's weakest evidence level so the map renders an
  // honest baseline estimate rather than zero — flagged in the UI as baseline.
  let effective = steps.length > 0 ? steps : theory.claims;
  if (effective.length === 0 && theory.weakestEvidenceLevel) {
    effective = [
      {
        id: -theory.id,
        step: 1,
        name: `${theory.name} (baseline, weakest-link only)`,
        evidenceLevel: theory.weakestEvidenceLevel,
        investmentLevel: theory.investmentLevel,
        impactScale: theory.impactScale,
        valueIfWeStopHere: null,
        whoBenefits: null,
        gapType: theory.primaryGapType,
        isGap: (theory.numberOfGaps ?? 0) > 0,
        timeHorizon: theory.timeHorizon,
        keyEvidence: null,
        investmentNotes: null,
        keyBottleneck: null,
        aiChangesThis: null,
        evidenceGeography: null,
        transferabilityDiscount: null,
        source: null,
        notes: null,
        refusalFlag: false,
        modelUsed: theory.provenance.modelUsed,
        sources: [],
      },
    ];
  }
  if (effective.length === 0) {
    return {
      pLow: 0, pCentral: 0, pHigh: 0, eiLow: 0, eiCentral: 0, eiHigh: 0,
      weakestLinkP: 0, weakestStep: null, sensitivity: [], impactMethod: 'categorical',
    };
  }

  const hasConfounder =
    opts.hasUncontrolledConfounder ??
    Boolean(theory.keyConfounders && theory.keyConfounders.trim().length > 0);

  // Q6 conservative-harm: for Harm chains under the precaution preset, thin-evidence
  // steps (None/Speculative) use wider precautionary bands and harms take no
  // downward transferability discount (multiplier clamped to >= floor, default 1.0).
  const precaution = params.harmPrecaution && theory.type === 'Harm';
  const evidenceBand = (tier: EvidenceLevel): Range => {
    if (precaution && (tier === 'None' || tier === 'Speculative')) {
      return params.harmPrecautionBands[tier];
    }
    return params.evidenceProb[tier];
  };
  const transferMult = (disc: string | null | undefined): number => {
    if (!disc || params.transferability[disc] == null) return 1;
    const m = params.transferability[disc];
    return precaution ? Math.max(m, params.harmTransferabilityFloor) : m;
  };

  const draws = Math.max(200, params.monteCarloDraws);
  const rand = mulberry32(0x9e3779b1 ^ theory.id);

  const chainSamples: number[] = new Array(draws);
  // rawEiSamples preserves draw order for elementwise summation in mapNet()
  const rawEiSamples: number[] = new Array(draws);
  const eiSamples: number[] = new Array(draws);
  // accumulate per-step samples for variance attribution
  const stepSamples: number[][] = effective.map(() => new Array(draws));

  const impact = theory.impactScale
    ? params.impactWeight[theory.impactScale]
    : { low: 0, central: 0, high: 0 };
  const sign = params.typeSign[theory.type] ?? 1;
  const domainW = params.domainWeight[theory.domain] ?? 1;

  const GROUND_UP_FACTORS = ['addressable_population', 'baseline_burden_rate', 'ai_attributable_fraction', 'adoption_fraction', 'dalys_per_event'] as const;
  const tocModel = theory.impactModel ?? null;
  const hasGroundUp = tocModel !== null && GROUND_UP_FACTORS.every((f) => tocModel[f] != null);
  const impactMethod: 'ground-up' | 'categorical' = hasGroundUp ? 'ground-up' : 'categorical';

  for (let i = 0; i < draws; i++) {
    let p = 1;
    for (let s = 0; s < effective.length; s++) {
      const claim = effective[s];
      const tier = stepEvidence(claim);
      let ps = sampleTriangular(evidenceBand(tier), rand());
      ps *= transferMult(claim.transferabilityDiscount);
      stepSamples[s][i] = ps;
      p *= ps;
    }
    if (hasConfounder) p *= sampleTriangular(params.chainNegatingConfounderFactor, rand());
    chainSamples[i] = p;
    let impactDraw: number;
    if (hasGroundUp && tocModel) {
      impactDraw = sampleTriangular(tocModel.addressable_population as ImpactModelFactor, rand())
        * sampleTriangular(tocModel.baseline_burden_rate as ImpactModelFactor, rand())
        * sampleTriangular(tocModel.ai_attributable_fraction as ImpactModelFactor, rand())
        * sampleTriangular(tocModel.adoption_fraction as ImpactModelFactor, rand())
        * sampleTriangular(tocModel.dalys_per_event as ImpactModelFactor, rand());
      if (theory.type === 'Mitigation') {
        const af = tocModel.avertable_fraction as ImpactModelFactor | undefined;
        impactDraw *= af ? sampleTriangular(af, rand()) : (params.typeSign['Mitigation'] ?? 0.5);
      } else {
        impactDraw *= (params.typeSign[theory.type] ?? 1);
      }
    } else {
      impactDraw = sign * sampleTriangular(impact, rand());
    }
    rawEiSamples[i] = domainW * p * impactDraw;
    eiSamples[i] = rawEiSamples[i];
  }

  chainSamples.sort((a, b) => a - b);
  eiSamples.sort((a, b) => a - b);

  // weakest link: step with the lowest central tier probability (post-discount)
  let weakestStep: number | null = null;
  let weakestLinkP = 1;
  effective.forEach((claim, s) => {
    let pc = evidenceBand(stepEvidence(claim)).central;
    pc *= transferMult(claim.transferabilityDiscount);
    if (pc < weakestLinkP) {
      weakestLinkP = pc;
      weakestStep = claim.step ?? s + 1;
    }
  });

  // variance share per step: variance of that step's samples normalised
  const variances = stepSamples.map((arr) => {
    const m = arr.reduce((a, b) => a + b, 0) / arr.length;
    return arr.reduce((a, b) => a + (b - m) * (b - m), 0) / arr.length;
  });
  const totalVar = variances.reduce((a, b) => a + b, 0) || 1;
  const sensitivity = effective.map((claim, s) => ({
    step: claim.step ?? s + 1,
    name: claim.name,
    varianceShare: variances[s] / totalVar,
  }));

  return {
    pLow: quantile(chainSamples, 0.1),
    pCentral: quantile(chainSamples, 0.5),
    pHigh: quantile(chainSamples, 0.9),
    eiLow: quantile(eiSamples, 0.1),
    eiCentral: quantile(eiSamples, 0.5),
    eiHigh: quantile(eiSamples, 0.9),
    weakestLinkP,
    weakestStep,
    sensitivity,
    impactMethod,
    ...(opts.returnSamples ? { eiSamples: rawEiSamples } : {}),
  };
}

export function formatPeople(n: number): string {
  const a = Math.abs(n);
  const sign = n < 0 ? '−' : '';
  if (a >= 1e9) return `${sign}${(a / 1e9).toFixed(1)}B`;
  if (a >= 1e6) return `${sign}${(a / 1e6).toFixed(1)}M`;
  if (a >= 1e3) return `${sign}${(a / 1e3).toFixed(0)}K`;
  return `${sign}${a.toFixed(0)}`;
}

export function formatPct(p: number): string {
  return `${Math.round(p * 100)}%`;
}
