#!/usr/bin/env node
// Automated citation validation: every data_sources row gets checked against
// arXiv / Crossref / Semantic Scholar (and a plain URL reachability fallback).
// Writes citation_validations rows. A source "passes" if any method returns
// 'verified'; metadata-mismatch and not-found are flags for the review UI.
//
// Usage:
//   node engine/validate-citations.mjs              # validate all unvalidated sources
//   node engine/validate-citations.mjs --toc 12     # only sources for ToC id 12
//   node engine/validate-citations.mjs --all        # re-validate everything

import { DatabaseSync } from 'node:sqlite';

const DB_PATH = new URL('../db/gap_map.sqlite', import.meta.url).pathname;
const db = new DatabaseSync(DB_PATH);

const args = process.argv.slice(2);
const tocFilter = args.includes('--toc') ? Number(args[args.indexOf('--toc') + 1]) : null;
const revalidateAll = args.includes('--all');

const normalize = (s) =>
  (s || '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// Token-overlap match: tolerant of subtitle truncation and punctuation drift.
function titlesMatch(a, b) {
  const ta = new Set(normalize(a).split(' ').filter((w) => w.length > 3));
  const tb = new Set(normalize(b).split(' ').filter((w) => w.length > 3));
  if (ta.size === 0 || tb.size === 0) return false;
  const overlap = [...ta].filter((w) => tb.has(w)).length;
  return overlap / Math.min(ta.size, tb.size) >= 0.6;
}

async function fetchJson(url, headers = {}) {
  const res = await fetch(url, { headers: { 'User-Agent': 'gap-map-citation-validator', ...headers } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function extractArxivId(source) {
  if (source.arxiv_id) return source.arxiv_id.replace(/^arxiv:/i, '');
  const m = (source.url || '').match(/arxiv\.org\/(?:abs|pdf)\/([\d.]+v?\d*)/i);
  return m ? m[1].replace(/v\d+$/, '') : null;
}

function extractDoi(source) {
  if (source.doi) return source.doi;
  const m = (source.url || '').match(/doi\.org\/(10\.\S+)/i);
  return m ? decodeURIComponent(m[1]) : null;
}

async function checkArxiv(id, source) {
  const res = await fetch(`https://export.arxiv.org/api/query?id_list=${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const xml = await res.text();
  const titleMatch = xml.match(/<entry>[\s\S]*?<title>([\s\S]*?)<\/title>/);
  if (!titleMatch) return { status: 'not-found', detail: `arXiv ${id}: no entry` };
  const title = titleMatch[1].replace(/\s+/g, ' ').trim();
  if (!source.title || titlesMatch(source.title, title)) {
    return { status: 'verified', detail: `arXiv ${id}: "${title}"` };
  }
  return { status: 'metadata-mismatch', detail: `arXiv ${id} title is "${title}", cited as "${source.title}"` };
}

async function checkCrossref(doi, source) {
  const data = await fetchJson(`https://api.crossref.org/works/${encodeURIComponent(doi)}`);
  const title = data?.message?.title?.[0];
  const year =
    data?.message?.issued?.['date-parts']?.[0]?.[0] ??
    data?.message?.published?.['date-parts']?.[0]?.[0];
  if (!title) return { status: 'not-found', detail: `Crossref ${doi}: no title` };
  const titleOk = !source.title || titlesMatch(source.title, title);
  const yearOk = !source.year || !year || Math.abs(source.year - year) <= 1;
  if (titleOk && yearOk) return { status: 'verified', detail: `Crossref ${doi}: "${title}" (${year})` };
  return {
    status: 'metadata-mismatch',
    detail: `Crossref ${doi}: actual "${title}" (${year}) vs cited "${source.title}" (${source.year})`,
  };
}

async function checkSemanticScholar(source) {
  const doi = extractDoi(source);
  const arxiv = extractArxivId(source);
  const key = doi ? `DOI:${doi}` : arxiv ? `ARXIV:${arxiv}` : `URL:${source.url}`;
  const data = await fetchJson(
    `https://api.semanticscholar.org/graph/v1/paper/${encodeURIComponent(key)}?fields=title,year`
  );
  if (!data?.title) return { status: 'not-found', detail: `S2 ${key}: no record` };
  if (!source.title || titlesMatch(source.title, data.title)) {
    return { status: 'verified', detail: `S2 ${key}: "${data.title}" (${data.year})` };
  }
  return { status: 'metadata-mismatch', detail: `S2 ${key}: actual "${data.title}" vs cited "${source.title}"` };
}

async function checkUrl(source) {
  try {
    const res = await fetch(source.url, {
      method: 'GET',
      redirect: 'follow',
      headers: { 'User-Agent': 'Mozilla/5.0 (gap-map-citation-validator)' },
      signal: AbortSignal.timeout(15000),
    });
    if (res.ok) return { status: 'verified', detail: `URL reachable (HTTP ${res.status})` };
    return { status: 'unreachable', detail: `HTTP ${res.status}` };
  } catch (e) {
    return { status: 'unreachable', detail: String(e.message || e) };
  }
}

const insertValidation = db.prepare(
  'INSERT INTO citation_validations (source_id, method, status, detail) VALUES (?, ?, ?, ?)'
);

async function validateSource(source) {
  const arxivId = extractArxivId(source);
  const doi = extractDoi(source);
  const attempts = [];

  if (arxivId) attempts.push(['arxiv', () => checkArxiv(arxivId, source)]);
  if (doi) attempts.push(['crossref', () => checkCrossref(doi, source)]);
  if (doi || arxivId || source.source_type === 'paper' || source.source_type === 'preprint')
    attempts.push(['semantic-scholar', () => checkSemanticScholar(source)]);
  attempts.push(['url-check', () => checkUrl(source)]);

  for (const [method, fn] of attempts) {
    try {
      const { status, detail } = await fn();
      insertValidation.run(source.id, method, status, detail);
      // A scholarly verification ends the chain; a bare URL check only counts
      // for non-scholarly sources (reports, org pages, news).
      if (status === 'verified') return { method, status, detail };
      if (status === 'metadata-mismatch') return { method, status, detail };
    } catch (e) {
      insertValidation.run(source.id, method, 'unreachable', String(e.message || e));
    }
    await new Promise((r) => setTimeout(r, 350)); // be polite to free APIs
  }
  return { method: 'all', status: 'not-found', detail: 'no method verified this source' };
}

const where = [];
if (tocFilter) where.push(`s.toc_id = ${tocFilter}`);
if (!revalidateAll)
  where.push(
    `NOT EXISTS (SELECT 1 FROM citation_validations v WHERE v.source_id = s.id AND v.status = 'verified')`
  );
const sources = db
  .prepare(`SELECT s.* FROM data_sources s ${where.length ? 'WHERE ' + where.join(' AND ') : ''}`)
  .all();

console.log(`Validating ${sources.length} source(s)...`);
let pass = 0, flag = 0;
for (const source of sources) {
  const result = await validateSource(source);
  const ok = result.status === 'verified';
  ok ? pass++ : flag++;
  console.log(`  [${ok ? 'PASS' : 'FLAG'}] #${source.id} ${result.method}/${result.status} — ${(source.title || source.url).slice(0, 80)}`);
}
console.log(`Done: ${pass} verified, ${flag} flagged.`);
process.exit(0);
