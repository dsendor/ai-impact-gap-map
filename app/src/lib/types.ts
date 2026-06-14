// Typed mirror of engine/export.mjs output (app/src/data/gapmap.json).
// Enum values are the canonical taxonomies from the Methodology & Scoring Guide —
// named values only, no numeric scales.

export type DiscoverySignificance = 'Foundational' | 'Major' | 'Incremental' | 'Instrumental';
export type EvidenceLevel = 'Strong' | 'Moderate' | 'Speculative' | 'None';
export type ImpactScale = 'Transformational' | 'Large' | 'Moderate' | 'Small';
export type ValueIfWeStopHere = 'No Value' | 'Low' | 'Large' | 'Transformational';
export type InvestmentLevel = 'Heavy' | 'Moderate' | 'Light' | 'Minimal/None' | 'Unknown';
export type TimeHorizon = 'Established' | 'Near-term' | 'Medium-term' | 'Long-term';
export type TocType = 'Benefit' | 'Harm' | 'Mitigation';
export type GapType =
  | 'Needs Evidence'
  | 'Needs Capital'
  | 'Needs Time'
  | 'Needs Evidence + Time'
  | 'Needs Evidence + Capital'
  | 'Needs Evidence + Capital + Time'
  | 'Needs Capital + Time'
  | 'Not a Gap';
export type TocStatus =
  | 'research-pending'
  | 'in-progress'
  | 'research-complete'
  | 'skeptical-review-pending'
  | 'investment-ready'
  | 'not-viable'
  | 'BLOCKED'
  | 'EXCLUDED-RISK';
export type MapId = 'ai-for-science' | 'south-africa' | 'ai-for-good-global';

export interface SourceRef {
  id: number;
  url: string;
  doi: string | null;
  arxivId: string | null;
  title: string | null;
  authors: string | null;
  year: number | null;
  sourceType: string | null;
  keyFinding: string | null;
  studyType: string | null;
  datePublished: string | null;
  limitations: string | null;
  citationVerified: boolean | null;
  citationDetail: string | null;
}

export interface Claim {
  id: number;
  step: number | null;
  name: string;
  evidenceLevel: EvidenceLevel | null;
  investmentLevel: InvestmentLevel | null;
  impactScale: ImpactScale | null;
  valueIfWeStopHere: ValueIfWeStopHere | null;
  whoBenefits: string | null;
  gapType: GapType | null;
  isGap: boolean;
  timeHorizon: TimeHorizon | null;
  keyEvidence: string | null;
  investmentNotes: string | null;
  keyBottleneck: string | null;
  aiChangesThis: 'Yes' | 'Partially' | 'Unknown' | 'No' | null;
  evidenceGeography: string | null;
  transferabilityDiscount: string | null;
  source: string | null;
  notes: string | null;
  refusalFlag: boolean;
  modelUsed: string | null;
  sources: SourceRef[];
}

export interface SkepticalReview {
  verdict: 'pass' | 'conditional' | 'fail';
  reviewer: string;
  preMortem: string | null;
  whatsBroken: string | null;
  // Harm ToCs: leading indicators that the harm is materialising (Q6). null for non-Harm.
  earlyWarningIndicators:
    | { indicator: string; threshold: string; dataSource: string; currentStatus: string }[]
    | null;
  whatsSalvageable: string | null;
  evidenceLevelBefore: EvidenceLevel | null;
  evidenceLevelAfter: EvidenceLevel | null;
  checks: {
    tieredImpact: string | null;
    whoBenefits: string | null;
    confounderCompleteness: string | null;
    investableInsightStressTest: string | null;
    adjacentInvestmentCheck: string | null;
    investmentLevelSanity: string | null;
    investmentLevelVerification: string | null;
    capitalSourcesAnnotation: string | null;
    endStateFeasibility: string | null;
    dagBuilt: boolean;
  };
  createdAt: string;
}

export interface AggregateRange {
  metric: string;
  low: number | null;
  central: number | null;
  high: number | null;
  unit: string | null;
  method: string | null;
  paramsHash?: string | null;
  sensitivity: Record<string, unknown> | null;
}

export type ImpactModelFactorValue = {
  low: number;
  central: number;
  high: number;
  unit: string | null;
  source: string | null;
};

export interface Theory {
  id: number;
  map: MapId;
  name: string;
  domain: string;
  type: TocType;
  status: TocStatus;
  exclusionReason: string | null;
  impactScale: ImpactScale | null;
  achievableImpactScale: ImpactScale | null;
  impactEstimate: string | null;
  discoverySignificance: DiscoverySignificance | null;
  weakestEvidenceLevel: EvidenceLevel | null;
  investmentLevel: InvestmentLevel | null;
  investmentCase: string | null;
  primaryGapType: GapType | null;
  investableInsight: string | null;
  chainNarrative: string | null;
  keyConfounders: string | null;
  timeHorizon: TimeHorizon | null;
  numberOfSteps: number | null;
  numberOfGaps: number | null;
  dagPage: string | null;
  geographyTags: string[];
  provenance: {
    modelUsed: string | null;
    reviewModelUsed: string | null;
    refusalCount: number;
    notes: string | null;
    lastReviewed: string | null;
    reviewer: string | null;
  };
  skepticalReview: SkepticalReview | null;
  claims: Claim[];
  tocSources: SourceRef[];
  aggregates: AggregateRange[];
  impactModel: Record<string, ImpactModelFactorValue> | null;
}

export interface Decision {
  id: number;
  map: MapId | null;
  type: string;
  decision: string;
  rationale: string | null;
  runnerUp: string | null;
  confidence: 'high' | 'medium' | 'low' | null;
  reversalCondition: string | null;
  reviewStatus: 'pending' | 'approved' | 'flagged' | 'reversed';
  aggregateImpact: 'high' | 'medium' | 'low' | null;
  madeBy: string | null;
  tocId: number | null;
  createdAt: string;
}

export interface Parameter {
  id: number;
  map: MapId | null;
  category: string;
  key: string;
  value: unknown;
  label: string;
  description: string | null;
  rationale: string | null;
}

export interface TimeseriesPoint {
  map: MapId;
  metric: string;
  date: string;
  low: number | null;
  central: number | null;
  high: number | null;
  unit: string | null;
}

export interface MapInstance {
  id: MapId;
  name: string;
  description: string | null;
  geography: string;
  priority: number;
  status: 'pending' | 'in-progress' | 'shipped' | 'skipped';
}

export interface GapMapData {
  meta: {
    exportedAt: string;
    tocCount: number;
    claimCount: number;
    sourceCount: number;
    decisionCount: number;
  };
  maps: MapInstance[];
  domains: string[];
  theories: Theory[];
  decisions: Decision[];
  parameters: Parameter[];
  mapAggregates: (AggregateRange & { map: MapId })[];
  timeseries: TimeseriesPoint[];
}
