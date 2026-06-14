#!/usr/bin/env node
// SQLite → typed JSON for the Next.js app. Extends the "Data Export Schema —
// Dashboard JSON" Notion page to the multi-map platform: adds map instances,
// skeptical-review records, citation validation rollups, the decision ledger,
// Weights Workbench parameters, aggregates, and the time series.
//
// Usage: node engine/export.mjs   →  app/src/data/gapmap.json

import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, writeFileSync } from 'node:fs';

const DB_PATH = new URL('../db/gap_map.sqlite', import.meta.url).pathname;
const OUT_PATH = new URL('../app/src/data/gapmap.json', import.meta.url).pathname;
const db = new DatabaseSync(DB_PATH);

const all = (sql, ...params) => db.prepare(sql).all(...params);

// Build ground-up impact model lookup by toc_id
const impactModelRows = all('SELECT toc_id, factor, value_low, value_central, value_high, unit, source FROM impact_models');
const impactModels = {};
for (const r of impactModelRows) {
  if (!impactModels[r.toc_id]) impactModels[r.toc_id] = {};
  impactModels[r.toc_id][r.factor] = { low: r.value_low, central: r.value_central, high: r.value_high, unit: r.unit ?? null, source: r.source ?? null };
}

const maps = all('SELECT * FROM map_instances ORDER BY priority');
const theories = all('SELECT * FROM theories_of_change ORDER BY map_instance, domain, theory_of_change');
const claims = all('SELECT * FROM claims ORDER BY toc_id, step');
const sources = all('SELECT * FROM data_sources');
const validations = all(
  `SELECT source_id,
          MAX(CASE WHEN status = 'verified' THEN 1 ELSE 0 END) AS verified,
          GROUP_CONCAT(method || ':' || status, '; ') AS detail
   FROM citation_validations GROUP BY source_id`
);
const qc = all('SELECT * FROM claims_qc ORDER BY created_at DESC');
const decisions = all('SELECT * FROM decisions ORDER BY created_at');
const parameters = all('SELECT * FROM parameters');
const aggregates = all('SELECT * FROM aggregates');
const timeseries = all('SELECT * FROM timeseries ORDER BY snapshot_date');

const validationBySource = new Map(validations.map((v) => [v.source_id, v]));
const sourcesByClaim = new Map();
const sourcesByToc = new Map();
for (const s of sources) {
  const v = validationBySource.get(s.id);
  const entry = {
    id: s.id,
    url: s.url,
    doi: s.doi,
    arxivId: s.arxiv_id,
    title: s.title,
    authors: s.authors,
    year: s.year,
    sourceType: s.source_type,
    keyFinding: s.key_finding,
    studyType: s.study_type,
    datePublished: s.date_published,
    limitations: s.limitations,
    citationVerified: v ? Boolean(v.verified) : null,
    citationDetail: v?.detail ?? null,
  };
  if (s.claim_id) (sourcesByClaim.get(s.claim_id) ?? sourcesByClaim.set(s.claim_id, []).get(s.claim_id)).push(entry);
  else if (s.toc_id) (sourcesByToc.get(s.toc_id) ?? sourcesByToc.set(s.toc_id, []).get(s.toc_id)).push(entry);
}

const claimsByToc = new Map();
for (const c of claims) {
  const entry = {
    id: c.id,
    step: c.step,
    name: c.causal_claim,
    evidenceLevel: c.evidence_level,
    investmentLevel: c.investment_level,
    impactScale: c.impact_scale,
    valueIfWeStopHere: c.value_if_we_stop_here,
    whoBenefits: c.who_benefits,
    gapType: c.gap_type,
    isGap: Boolean(c.gap) || (c.gap_type != null && c.gap_type !== 'Not a Gap'),
    timeHorizon: c.time_horizon,
    keyEvidence: c.key_evidence,
    investmentNotes: c.investment_notes,
    keyBottleneck: c.key_bottleneck,
    aiChangesThis: c.ai_changes_this,
    evidenceGeography: c.evidence_geography,
    transferabilityDiscount: c.transferability_discount,
    source: c.source,
    notes: c.notes,
    refusalFlag: Boolean(c.refusal_flag),
    modelUsed: c.model_used,
    sources: sourcesByClaim.get(c.id) ?? [],
  };
  if (c.toc_id) (claimsByToc.get(c.toc_id) ?? claimsByToc.set(c.toc_id, []).get(c.toc_id)).push(entry);
}

const qcByToc = new Map();
for (const r of qc) if (!qcByToc.has(r.toc_id)) qcByToc.set(r.toc_id, r); // latest per ToC

const theoriesJson = theories.map((t) => {
  const review = qcByToc.get(t.id);
  return {
    id: t.id,
    map: t.map_instance,
    name: t.theory_of_change,
    domain: t.domain,
    type: t.type,
    status: t.status,
    exclusionReason: t.exclusion_reason,
    impactScale: t.impact_scale,
    achievableImpactScale: t.achievable_impact_scale,
    impactEstimate: t.impact_estimate,
    discoverySignificance: t.discovery_significance,
    weakestEvidenceLevel: t.weakest_evidence_level,
    investmentLevel: t.investment_level,
    investmentCase: t.investment_case,
    primaryGapType: t.primary_gap_type,
    investableInsight: t.investable_insight,
    chainNarrative: t.chain_narrative,
    keyConfounders: t.key_confounders,
    timeHorizon: t.time_horizon,
    numberOfSteps: t.num_steps,
    numberOfGaps: t.num_gaps,
    dagPage: t.dag_page,
    provenance: {
      modelUsed: t.model_used,
      reviewModelUsed: t.review_model_used,
      refusalCount: t.refusal_count,
      notes: t.provenance_notes,
      lastReviewed: t.last_reviewed,
      reviewer: t.reviewer,
    },
    geographyTags: t.geography_tags ? JSON.parse(t.geography_tags) : ['Global'],
    skepticalReview: review
      ? {
          verdict: review.verdict,
          reviewer: review.reviewer,
          preMortem: review.pre_mortem,
          whatsBroken: review.whats_broken,
          earlyWarningIndicators: review.early_warning_indicators
            ? JSON.parse(review.early_warning_indicators).map((e) => ({
                indicator: e.indicator,
                threshold: e.threshold,
                dataSource: e.data_source,
                currentStatus: e.current_status,
              }))
            : null,
          whatsSalvageable: review.whats_salvageable,
          evidenceLevelBefore: review.evidence_level_before,
          evidenceLevelAfter: review.evidence_level_after,
          checks: {
            tieredImpact: review.tiered_impact,
            whoBenefits: review.who_benefits,
            confounderCompleteness: review.confounder_completeness,
            investableInsightStressTest: review.investable_insight_stress_test,
            adjacentInvestmentCheck: review.adjacent_investment_check,
            investmentLevelSanity: review.investment_level_sanity,
            investmentLevelVerification: review.investment_level_verification,
            capitalSourcesAnnotation: review.capital_sources_annotation,
            endStateFeasibility: review.end_state_feasibility,
            dagBuilt: Boolean(review.dag_built),
          },
          createdAt: review.created_at,
        }
      : null,
    impactModel: impactModels[t.id] ?? null,
    claims: claimsByToc.get(t.id) ?? [],
    tocSources: sourcesByToc.get(t.id) ?? [],
    aggregates: aggregates
      .filter((a) => a.toc_id === t.id)
      .map((a) => ({
        metric: a.metric,
        low: a.value_low,
        central: a.value_central,
        high: a.value_high,
        unit: a.unit,
        method: a.method,
        paramsHash: a.params_hash,
        sensitivity: a.sensitivity ? JSON.parse(a.sensitivity) : null,
      })),
  };
});

const out = {
  meta: {
    exportedAt: new Date().toISOString(),
    tocCount: theories.length,
    claimCount: claims.length,
    sourceCount: sources.length,
    decisionCount: decisions.length,
  },
  maps: maps.map((m) => ({
    id: m.id,
    name: m.name,
    description: m.description,
    geography: m.geography,
    priority: m.priority,
    status: m.status,
  })),
  domains: [...new Set(theories.map((t) => t.domain))],
  theories: theoriesJson,
  decisions: decisions.map((d) => ({
    id: d.id,
    map: d.map_instance,
    type: d.decision_type,
    decision: d.decision,
    rationale: d.rationale,
    runnerUp: d.runner_up,
    confidence: d.confidence,
    reversalCondition: d.reversal_condition,
    reviewStatus: d.review_status,
    aggregateImpact: d.aggregate_impact,
    madeBy: d.made_by,
    tocId: d.toc_id,
    createdAt: d.created_at,
  })),
  parameters: parameters.map((p) => ({
    id: p.id,
    map: p.map_instance,
    category: p.category,
    key: p.key,
    value: JSON.parse(p.value),
    label: p.label,
    description: p.description,
    rationale: p.rationale,
  })),
  mapAggregates: aggregates
    .filter((a) => a.toc_id == null)
    .map((a) => ({
      map: a.map_instance,
      metric: a.metric,
      low: a.value_low,
      central: a.value_central,
      high: a.value_high,
      unit: a.unit,
      method: a.method,
      sensitivity: a.sensitivity ? JSON.parse(a.sensitivity) : null,
    })),
  timeseries: timeseries.map((t) => ({
    map: t.map_instance,
    metric: t.metric,
    date: t.snapshot_date,
    low: t.value_low,
    central: t.value_central,
    high: t.value_high,
    unit: t.unit,
  })),
};

mkdirSync(new URL('../app/src/data/', import.meta.url).pathname, { recursive: true });
writeFileSync(OUT_PATH, JSON.stringify(out, null, 2));
console.log(
  `Exported ${out.meta.tocCount} ToCs, ${out.meta.claimCount} claims, ${out.meta.sourceCount} sources → app/src/data/gapmap.json`
);
