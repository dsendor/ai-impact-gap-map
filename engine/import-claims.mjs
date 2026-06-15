#!/usr/bin/env node
// Import per-claim layer from Notion export (validation/notion-2026-06-13/claims.json)
// into the ai-for-good-global map instance.
//
// Links each claim to its ToC via "Theory of Change" field (direct),
// falling back to "ToC Summary" (stripped of trailing URL) when ToC is blank.
// Rows where BOTH are blank are imported as standalone claims (toc_id NULL, step 0).
//
// Usage: node engine/import-claims.mjs

import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

const DB_PATH = new URL('../db/gap_map.sqlite', import.meta.url).pathname;
const CLAIMS_PATH = new URL('../validation/notion-2026-06-13/claims.json', import.meta.url).pathname;

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON');

const MAP = 'ai-for-good-global';

// Canonical enum sets (mirror import-baseline.mjs)
const DOMAINS = new Set(['Healthcare','Scientific Research','Education','Climate/Energy','Labor/Employment','Cross-Domain','Economy/AI Industry','Agriculture/Water','Entertainment/Creative Industries','Housing/Cost of Living','Government/Public Services','Conservation/Environment']);
const EVID    = new Set(['Strong','Moderate','Speculative','None']);
const IMPACT  = new Set(['Transformational','Large','Moderate','Small']);
const INVEST  = new Set(['Heavy','Moderate','Light','Minimal/None','Unknown']);
const GAP     = new Set(['Needs Evidence','Needs Capital','Needs Time','Needs Evidence + Time','Needs Evidence + Capital','Needs Evidence + Capital + Time','Needs Capital + Time','Not a Gap']);
const HORIZON = new Set(['Established','Near-term','Medium-term','Long-term']);
const TYPE    = new Set(['Benefit','Harm','Mitigation']);
const VSTOP   = new Set(['No Value','Low','Large','Transformational']);

const pick = (v, set) => {
  if (v == null || v === '') return null;
  const trimmed = String(v).trim();
  if (set.has(trimmed)) return trimmed;
  return null;
};

const unmapped = [];
const trackPick = (v, set, fieldName) => {
  const result = pick(v, set);
  if (v && v !== '' && result === null) {
    unmapped.push({ field: fieldName, value: v });
  }
  return result;
};

// Load all ToC rows indexed by name (trimmed)
const tocRows = db.prepare(
  `SELECT id, theory_of_change FROM theories_of_change WHERE map_instance = ?`
).all(MAP);

const tocByName = new Map();
for (const row of tocRows) {
  tocByName.set(row.theory_of_change.trim(), row.id);
}

// Helper: resolve toc_id + resolved name from a claim row
const stripUrl = (s) => s.replace(/\s*\(https?:\/\/[^)]+\)\s*$/, '').trim();

const resolveToc = (row) => {
  const directName = (row['Theory of Change'] || '').trim();
  const summaryRaw  = (row['ToC Summary'] || '').trim();

  if (directName) {
    // Try direct match first
    if (tocByName.has(directName)) return { tocId: tocByName.get(directName), name: directName };
    // Try trimmed — handles trailing space variants like "Diagnostics → Earlier Detection → Lives Saved "
    for (const [key, id] of tocByName) {
      if (key.trim() === directName.trim()) return { tocId: id, name: key };
    }
    // Try with CA: prefix
    const caName = 'CA: ' + directName;
    if (tocByName.has(caName)) return { tocId: tocByName.get(caName), name: caName };
    return { tocId: null, name: directName };
  }

  if (summaryRaw) {
    const summaryClean = stripUrl(summaryRaw);
    if (tocByName.has(summaryClean)) return { tocId: tocByName.get(summaryClean), name: summaryClean };
    // Fuzzy: iterate for partial match after trimming
    for (const [key, id] of tocByName) {
      if (key.trim() === summaryClean.trim()) return { tocId: id, name: key };
    }
    return { tocId: null, name: summaryClean };
  }

  return { tocId: null, name: null };
};

// Idempotent: clear existing claims and matching data_sources
console.log('Clearing existing ai-for-good-global claims...');
// data_sources linked to claims will cascade via ON DELETE SET NULL (not cascade)
// so we delete data_sources manually first where they were imported by this script
const existingClaimIds = db.prepare(
  `SELECT id FROM claims WHERE map_instance = ?`
).all(MAP).map(r => r.id);

if (existingClaimIds.length > 0) {
  // Delete data_sources that reference these claims
  db.exec(`DELETE FROM data_sources WHERE claim_id IN (SELECT id FROM claims WHERE map_instance = '${MAP}')`);
}
db.exec(`DELETE FROM claims WHERE map_instance = '${MAP}'`);

// Read claims.json
const rows = JSON.parse(readFileSync(CLAIMS_PATH, 'utf8'));
console.log(`Loaded ${rows.length} rows from claims.json`);

// Prepared statements
const insertClaim = db.prepare(`
  INSERT INTO claims
    (map_instance, toc_id, causal_claim, theory_of_change, step, domain, type,
     evidence_level, gap, gap_type, impact_scale, impact_estimate, time_horizon,
     key_evidence, source, notes, value_if_we_stop_here, investment_level,
     investment_notes, model_used)
  VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
`);

const insertSource = db.prepare(`
  INSERT INTO data_sources (toc_id, claim_id, url)
  VALUES (?,?,?)
`);

let totalInserted = 0;
let linkedToToc = 0;
let standaloneCount = 0;
let unresolved = 0;
let sourcesInserted = 0;

for (const row of rows) {
  const { tocId, name: tocName } = resolveToc(row);
  const directName = (row['Theory of Change'] || '').trim();
  const summaryRaw  = (row['ToC Summary'] || '').trim();

  const isStandalone = !directName && !summaryRaw;
  const step = isStandalone ? 0 : (parseInt(row['Step'], 10) || null);

  const domain = trackPick(row['Domain'], DOMAINS, 'Domain') ?? 'Cross-Domain';
  const type   = trackPick(row['Type'],   TYPE,    'Type')   ?? 'Benefit';

  const gapVal   = (row['Gap?'] || '').trim() === 'Yes' ? 1 : 0;
  const gapType  = trackPick(row['Gap Type'],         GAP,     'Gap Type');
  const evLevel  = trackPick(row['Evidence Level'],   EVID,    'Evidence Level');
  const impScale = trackPick(row['Impact Scale'],     IMPACT,  'Impact Scale');
  const horizon  = trackPick(row['Time Horizon'],     HORIZON, 'Time Horizon');
  const invest   = trackPick(row['Investment Level'], INVEST,  'Investment Level');
  const vstop    = trackPick(row['Value if we stop here'], VSTOP, 'Value if we stop here');

  const causalClaim    = (row['Causal Claim'] || '').trim();
  const impactEstimate = (row['Impact Estimate'] || null);
  const keyEvidence    = (row['Key Evidence'] || null);
  const sourceUrl      = (row['Source'] || '').trim() || null;
  const notes          = (row['Notes'] || null);
  const investNotes    = (row['Investment Notes'] || null);

  if (!causalClaim) continue; // skip empty rows

  try {
    insertClaim.run(
      MAP, tocId, causalClaim, tocName, step,
      domain, type, evLevel, gapVal, gapType,
      impScale, impactEstimate, horizon,
      keyEvidence, sourceUrl, notes, vstop,
      invest, investNotes, 'imported-baseline'
    );
    const claimId = db.prepare('SELECT last_insert_rowid() AS id').get().id;
    totalInserted++;

    if (isStandalone) {
      standaloneCount++;
    } else if (tocId !== null) {
      linkedToToc++;
    } else {
      unresolved++;
    }

    // Insert data_sources row if there's a source URL
    if (sourceUrl) {
      try {
        insertSource.run(tocId, claimId, sourceUrl);
        sourcesInserted++;
      } catch (e) {
        console.warn(`  source insert failed for claim ${claimId}: ${e.message}`);
      }
    }
  } catch (e) {
    console.error(`  claim insert failed: "${causalClaim.slice(0, 60)}": ${e.message}`);
  }
}

// Summary
console.log(`\nImport complete:`);
console.log(`  Total claims inserted:    ${totalInserted}`);
console.log(`  Linked to a ToC:          ${linkedToToc}`);
console.log(`  Standalone (step 0):      ${standaloneCount}`);
console.log(`  Unresolved (no toc_id):   ${unresolved}`);
console.log(`  data_sources inserted:    ${sourcesInserted}`);

if (unmapped.length > 0) {
  console.log(`\nUnmapped values (set to NULL):`);
  const seen = new Set();
  for (const u of unmapped) {
    const key = `${u.field}:${u.value}`;
    if (!seen.has(key)) {
      console.log(`  [${u.field}] "${u.value}"`);
      seen.add(key);
    }
  }
}
