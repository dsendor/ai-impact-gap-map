# Phase 1 — Research Pipeline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the automated, headless research pipeline (`./run.sh`) that researches each pending Theory of Change and writes validated rows into SQLite, then prove it end-to-end on a single ToC.

**Architecture:** A thin bash orchestrator (`run.sh`) reads pending ToCs from SQLite and launches one headless `claude -p` process per ToC (parallel). Each Claude run does the research loop, follows the methodology prompt files concatenated into its prompt, and writes its findings as a JSON file. A pure-stdlib Python module (`lib/db.py`) validates that JSON, enforces the skeptical-review gate, and persists it to SQLite. Conflicts flag in the DB and surface in an end-of-run report. No skills, no Agent SDK.

**Tech Stack:** Python 3 (stdlib only: `sqlite3`, `json`, `argparse`, `unittest`), Bash, SQLite, Claude Code headless mode (`claude -p`).

---

## Design decisions locked by the spec

See `docs/2026-05-26-execution-approach-proposal.md`. Key ones this plan implements:

- **Separation of concerns:** Claude *researches and emits JSON*; Python *validates and writes the DB*. Claude never runs SQL. This makes persistence deterministic and unit-testable, and keeps Claude from malforming SQL or doing partial writes.
- **The gate is code, not vibes:** no ToC reaches `investment-ready` unless its skeptical review passed (`causal_chain_valid=1` and `conflict_flagged=0`). Enforced in `lib/db.py`, covered by a test.
- **Parallelism = OS processes**, not in-session sub-agents (headless sub-agent support is uncertain).
- **Methodology = prompt files** concatenated into each run's prompt (deterministic), sourced faithfully from the existing Notion pages.

## File structure (what this plan creates)

```
ai-science-gap-map/
  lib/
    db.py                     # NEW: read pending ToCs, validate result, gate, write, report
  tests/
    test_db.py                # NEW: unittest for lib/db.py (temp DB, seeded)
    mock-claude.sh            # NEW: stub `claude` for testing run.sh without tokens
    test_run_sh.sh            # NEW: integration test for run.sh using the mock
  methodology/
    research-loop.md          # NEW: the loop steps (distilled from Notion)
    scoring-rubric.md         # NEW: evidence_strength / gap / signal definitions (from Notion)
    skeptical-review.md       # NEW: adversarial review protocol (from Notion)
    causal-dag.md             # NEW: causal-chain mapping protocol (from Notion)
  prompts/
    research-one-toc.md       # NEW: master prompt + JSON output contract
  run.sh                      # NEW: the one command
  db/
    seeds/
      test-toc.sql            # NEW: a single seed ToC for the end-to-end smoke test
```

## The JSON result contract (the interface between Claude and the DB)

Every per-ToC Claude run writes a file matching this exactly. `lib/db.py` and `prompts/research-one-toc.md` both reference it; they MUST stay in sync.

```json
{
  "toc_id": "string (must already exist in theories_of_change)",
  "claim": "string — the causal claim being evaluated",
  "mechanism": "string — how the causal chain works",
  "evidence_strength": 3,
  "gap_classification": "one of: unproven|promising|validated|overhyped|harmful|insufficient-data",
  "investment_signal": "one of: strong|moderate|weak|negative|unclear",
  "summary_md": "string — markdown summary for the site",
  "key_claims": ["string", "string"],
  "key_gaps": ["string", "string"],
  "sources": [
    {
      "url": "https://...",
      "title": "string",
      "authors": "string",
      "year": 2024,
      "source_type": "one of: paper|report|news|blog|preprint|dataset|other",
      "supports_claim": 1,
      "excerpt": "string — the relevant quote/finding"
    }
  ],
  "skeptical_review": {
    "causal_chain_valid": true,
    "counter_evidence": "string — what could break the chain",
    "original_strength": 4,
    "reviewed_strength": 3,
    "conflict_flagged": false,
    "conflict_notes": "string — only when conflict_flagged is true"
  }
}
```

Status is **derived by `lib/db.py`, never sent by Claude**: `conflict_flagged → review-conflict`; else `causal_chain_valid → investment-ready`; else `skeptical-review`.

---

## Task 1: Python DB layer — read pending ToCs

**Files:**
- Create: `lib/db.py`
- Test: `tests/test_db.py`

- [ ] **Step 1: Write the failing test**

```python
# tests/test_db.py
import json, os, sqlite3, tempfile, unittest
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import lib.db as db

SCHEMA = Path(__file__).resolve().parents[1] / "db" / "schema.sql"

def make_db():
    fd, path = tempfile.mkstemp(suffix=".sqlite")
    os.close(fd)
    conn = sqlite3.connect(path)
    conn.executescript(SCHEMA.read_text())
    conn.commit()
    conn.close()
    return path

class TestPending(unittest.TestCase):
    def setUp(self):
        self.db = make_db()
        conn = sqlite3.connect(self.db)
        conn.execute(
            "INSERT INTO theories_of_change (id, title, claim, status) VALUES (?,?,?,?)",
            ("test-toc", "Test ToC", "AI does X", "research-pending"),
        )
        conn.execute(
            "INSERT INTO theories_of_change (id, title, claim, status) VALUES (?,?,?,?)",
            ("done-toc", "Done ToC", "AI does Y", "investment-ready"),
        )
        conn.commit(); conn.close()

    def tearDown(self):
        os.remove(self.db)

    def test_get_pending_tocs_only_returns_pending(self):
        self.assertEqual(db.get_pending_tocs(self.db), ["test-toc"])

if __name__ == "__main__":
    unittest.main()
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/dsendor/Coding/ai-science-gap-map && python3 -m unittest tests.test_db -v`
Expected: FAIL — `ModuleNotFoundError: No module named 'lib.db'` (or `AttributeError`).

- [ ] **Step 3: Write minimal implementation**

```python
# lib/db.py
#!/usr/bin/env python3
"""DB layer for the AI for Science gap map research pipeline (stdlib only)."""
import argparse, json, sqlite3, sys
from datetime import datetime, timezone

def _conn(db_path):
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn

def _now():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")

def get_pending_tocs(db_path):
    with _conn(db_path) as c:
        rows = c.execute(
            "SELECT id FROM theories_of_change WHERE status='research-pending' ORDER BY id"
        ).fetchall()
    return [r["id"] for r in rows]
```

- [ ] **Step 4: Run test to verify it passes**

Run: `python3 -m unittest tests.test_db -v`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/db.py tests/test_db.py
git commit -m "feat: db.get_pending_tocs reads pending ToCs"
```

---

## Task 2: Validation + the skeptical-review gate

**Files:**
- Modify: `lib/db.py`
- Test: `tests/test_db.py`

- [ ] **Step 1: Write the failing tests**

Add to `tests/test_db.py`:

```python
GOOD_RESULT = {
    "toc_id": "test-toc",
    "claim": "AI accelerates X",
    "mechanism": "by doing Y",
    "evidence_strength": 4,
    "gap_classification": "promising",
    "investment_signal": "moderate",
    "summary_md": "summary",
    "key_claims": ["c1"],
    "key_gaps": ["g1"],
    "sources": [{"url": "https://ex.com", "title": "T", "year": 2024,
                 "source_type": "paper", "supports_claim": 1, "excerpt": "e"}],
    "skeptical_review": {"causal_chain_valid": True, "conflict_flagged": False,
                          "original_strength": 4, "reviewed_strength": 4,
                          "counter_evidence": "none material"},
}

class TestValidateAndGate(unittest.TestCase):
    def test_validate_accepts_good_result(self):
        self.assertEqual(db.validate_result(GOOD_RESULT), [])

    def test_validate_rejects_bad_gap_classification(self):
        bad = dict(GOOD_RESULT, gap_classification="hype")
        self.assertTrue(any("gap_classification" in e for e in db.validate_result(bad)))

    def test_validate_rejects_out_of_range_strength(self):
        bad = dict(GOOD_RESULT, evidence_strength=9)
        self.assertTrue(any("evidence_strength" in e for e in db.validate_result(bad)))

    def test_status_passing_review_is_investment_ready(self):
        self.assertEqual(db._derive_status(GOOD_RESULT), "investment-ready")

    def test_status_conflict_is_review_conflict(self):
        r = dict(GOOD_RESULT, skeptical_review=dict(GOOD_RESULT["skeptical_review"],
                                                     conflict_flagged=True,
                                                     conflict_notes="disputed"))
        self.assertEqual(db._derive_status(r), "review-conflict")

    def test_status_failed_chain_is_skeptical_review(self):
        r = dict(GOOD_RESULT, skeptical_review=dict(GOOD_RESULT["skeptical_review"],
                                                     causal_chain_valid=False))
        self.assertEqual(db._derive_status(r), "skeptical-review")
```

- [ ] **Step 2: Run to verify failure**

Run: `python3 -m unittest tests.test_db -v`
Expected: FAIL — `AttributeError: module 'lib.db' has no attribute 'validate_result'`.

- [ ] **Step 3: Implement validation + status derivation**

Add to `lib/db.py`:

```python
VALID_GAP = {"unproven","promising","validated","overhyped","harmful","insufficient-data"}
VALID_SIGNAL = {"strong","moderate","weak","negative","unclear"}
VALID_SOURCE = {"paper","report","news","blog","preprint","dataset","other"}

def validate_result(result):
    """Return a list of error strings; empty list means valid."""
    errs = []
    for f in ("toc_id","claim","evidence_strength","gap_classification",
              "investment_signal","skeptical_review"):
        if result.get(f) in (None, ""):
            errs.append(f"missing field: {f}")
    es = result.get("evidence_strength")
    if not (isinstance(es, int) and 1 <= es <= 5):
        errs.append("evidence_strength must be an int 1-5")
    if result.get("gap_classification") not in VALID_GAP:
        errs.append(f"gap_classification must be one of {sorted(VALID_GAP)}")
    if result.get("investment_signal") not in VALID_SIGNAL:
        errs.append(f"investment_signal must be one of {sorted(VALID_SIGNAL)}")
    sr = result.get("skeptical_review") or {}
    if "causal_chain_valid" not in sr:
        errs.append("skeptical_review.causal_chain_valid is required")
    for i, s in enumerate(result.get("sources", [])):
        if not s.get("url"):
            errs.append(f"sources[{i}].url is required")
        if s.get("source_type") and s["source_type"] not in VALID_SOURCE:
            errs.append(f"sources[{i}].source_type invalid")
    return errs

def _derive_status(result):
    sr = result["skeptical_review"]
    if sr.get("conflict_flagged"):
        return "review-conflict"
    if sr.get("causal_chain_valid"):
        return "investment-ready"
    return "skeptical-review"
```

- [ ] **Step 4: Run to verify pass**

Run: `python3 -m unittest tests.test_db -v`
Expected: PASS (all Task 1 + Task 2 tests).

- [ ] **Step 5: Commit**

```bash
git add lib/db.py tests/test_db.py
git commit -m "feat: result validation + skeptical-review status derivation"
```

---

## Task 3: Run lifecycle + write result to DB

**Files:**
- Modify: `lib/db.py`
- Test: `tests/test_db.py`

- [ ] **Step 1: Write the failing tests**

Add to `tests/test_db.py`:

```python
class TestWrite(unittest.TestCase):
    def setUp(self):
        self.db = make_db()
        conn = sqlite3.connect(self.db)
        conn.execute("INSERT INTO theories_of_change (id, title, claim, status) "
                     "VALUES ('test-toc','Test','AI does X','research-pending')")
        conn.commit(); conn.close()
        self.run_id = db.start_run(self.db, "20260526-000000-abc123", "all", ["test-toc"])

    def tearDown(self):
        os.remove(self.db)

    def test_start_run_creates_running_row(self):
        conn = sqlite3.connect(self.db)
        row = conn.execute("SELECT status FROM research_runs WHERE id=?", (self.run_id,)).fetchone()
        conn.close()
        self.assertEqual(row[0], "running")

    def test_write_result_persists_all_tables_and_sets_status(self):
        status = db.write_toc_result(self.db, self.run_id, GOOD_RESULT)
        self.assertEqual(status, "investment-ready")
        conn = sqlite3.connect(self.db); conn.row_factory = sqlite3.Row
        toc = conn.execute("SELECT * FROM theories_of_change WHERE id='test-toc'").fetchone()
        srcs = conn.execute("SELECT * FROM data_sources WHERE toc_id='test-toc'").fetchall()
        qc = conn.execute("SELECT * FROM claims_qc WHERE toc_id='test-toc'").fetchone()
        summ = conn.execute("SELECT * FROM toc_summary WHERE toc_id='test-toc'").fetchone()
        conn.close()
        self.assertEqual(toc["status"], "investment-ready")
        self.assertEqual(toc["evidence_strength"], 4)
        self.assertEqual(len(srcs), 1)
        self.assertEqual(qc["causal_chain_valid"], 1)
        self.assertEqual(json.loads(summ["key_claims"]), ["c1"])

    def test_write_result_unknown_toc_raises(self):
        bad = dict(GOOD_RESULT, toc_id="nope")
        with self.assertRaises(ValueError):
            db.write_toc_result(self.db, self.run_id, bad)

    def test_conflict_flag_sets_review_conflict_and_is_listed(self):
        r = dict(GOOD_RESULT, skeptical_review=dict(GOOD_RESULT["skeptical_review"],
                 conflict_flagged=True, conflict_notes="counter-study contradicts"))
        status = db.write_toc_result(self.db, self.run_id, r)
        self.assertEqual(status, "review-conflict")
        conflicts = db.get_conflicts(self.db, self.run_id)
        self.assertEqual(len(conflicts), 1)
        self.assertIn("counter-study", conflicts[0]["conflict_notes"])
```

- [ ] **Step 2: Run to verify failure**

Run: `python3 -m unittest tests.test_db -v`
Expected: FAIL — `AttributeError: ... has no attribute 'start_run'`.

- [ ] **Step 3: Implement run lifecycle + write**

Add to `lib/db.py`:

```python
def start_run(db_path, run_id, scope, toc_ids):
    with _conn(db_path) as c:
        c.execute(
            "INSERT INTO research_runs (id, scope, tocs_targeted, status, started_at) "
            "VALUES (?,?,?,?,?)",
            (run_id, scope, json.dumps(toc_ids), "running", _now()),
        )
    return run_id

def write_toc_result(db_path, run_id, result):
    errs = validate_result(result)
    if errs:
        raise ValueError("invalid result: " + "; ".join(errs))
    toc_id = result["toc_id"]
    status = _derive_status(result)
    sr = result["skeptical_review"]
    if status == "investment-ready" and not (
        sr.get("causal_chain_valid") and not sr.get("conflict_flagged")):
        raise ValueError("gate violation: investment-ready without passing skeptical review")
    with _conn(db_path) as c:
        if c.execute("SELECT 1 FROM theories_of_change WHERE id=?", (toc_id,)).fetchone() is None:
            raise ValueError(f"unknown toc_id: {toc_id}")
        c.execute(
            "UPDATE theories_of_change SET claim=?, mechanism=?, status=?, evidence_strength=?, "
            "gap_classification=?, investment_signal=?, last_reviewed=?, reviewer=? WHERE id=?",
            (result["claim"], result.get("mechanism"), status, result["evidence_strength"],
             result["gap_classification"], result["investment_signal"], _now(),
             f"agent:{run_id}", toc_id),
        )
        c.execute("DELETE FROM toc_summary WHERE toc_id=?", (toc_id,))
        c.execute(
            "INSERT INTO toc_summary (id, toc_id, summary_md, key_claims, key_gaps) VALUES (?,?,?,?,?)",
            (f"{toc_id}-sum", toc_id, result.get("summary_md"),
             json.dumps(result.get("key_claims", [])), json.dumps(result.get("key_gaps", []))),
        )
        c.execute("DELETE FROM data_sources WHERE toc_id=?", (toc_id,))
        for i, s in enumerate(result.get("sources", [])):
            c.execute(
                "INSERT INTO data_sources (id, toc_id, url, title, authors, year, source_type, "
                "supports_claim, excerpt) VALUES (?,?,?,?,?,?,?,?,?)",
                (f"{toc_id}-src-{i}", toc_id, s["url"], s.get("title"), s.get("authors"),
                 s.get("year"), s.get("source_type", "other"),
                 int(s.get("supports_claim", 1)), s.get("excerpt")),
            )
        c.execute(
            "INSERT INTO claims_qc (id, toc_id, run_id, causal_chain_valid, counter_evidence, "
            "original_strength, reviewed_strength, conflict_flagged, conflict_notes) "
            "VALUES (?,?,?,?,?,?,?,?,?)",
            (f"{toc_id}-qc-{run_id}", toc_id, run_id, int(bool(sr.get("causal_chain_valid"))),
             sr.get("counter_evidence"), sr.get("original_strength"), sr.get("reviewed_strength"),
             int(bool(sr.get("conflict_flagged"))), sr.get("conflict_notes")),
        )
        c.execute("UPDATE research_runs SET rows_updated = rows_updated + 1, "
                  "sources_hit = sources_hit + ? WHERE id=?",
                  (len(result.get("sources", [])), run_id))
    return status

def finish_run(db_path, run_id, status="completed"):
    with _conn(db_path) as c:
        c.execute("UPDATE research_runs SET status=?, finished_at=? WHERE id=?",
                  (status, _now(), run_id))

def get_conflicts(db_path, run_id):
    with _conn(db_path) as c:
        return [dict(r) for r in c.execute(
            "SELECT toc_id, conflict_notes FROM claims_qc WHERE run_id=? AND conflict_flagged=1",
            (run_id,)).fetchall()]
```

- [ ] **Step 4: Run to verify pass**

Run: `python3 -m unittest tests.test_db -v`
Expected: PASS (all tests).

- [ ] **Step 5: Commit**

```bash
git add lib/db.py tests/test_db.py
git commit -m "feat: run lifecycle + validated write with gate enforcement"
```

---

## Task 4: Report + CLI dispatch

**Files:**
- Modify: `lib/db.py`
- Test: `tests/test_db.py`

- [ ] **Step 1: Write the failing test**

Add to `tests/test_db.py`:

```python
class TestReport(unittest.TestCase):
    def setUp(self):
        self.db = make_db()
        conn = sqlite3.connect(self.db)
        conn.execute("INSERT INTO theories_of_change (id, title, claim, status) "
                     "VALUES ('test-toc','Test','AI does X','research-pending')")
        conn.commit(); conn.close()
        self.run_id = db.start_run(self.db, "20260526-000000-abc123", "all", ["test-toc"])
        db.write_toc_result(self.db, self.run_id, GOOD_RESULT)

    def tearDown(self):
        os.remove(self.db)

    def test_report_mentions_toc_and_status(self):
        out = db.report(self.db, self.run_id)
        self.assertIn("test-toc", out)
        self.assertIn("investment-ready", out)
```

- [ ] **Step 2: Run to verify failure**

Run: `python3 -m unittest tests.test_db -v`
Expected: FAIL — no attribute `report`.

- [ ] **Step 3: Implement report + CLI**

Add to `lib/db.py`:

```python
def report(db_path, run_id):
    with _conn(db_path) as c:
        run = c.execute("SELECT * FROM research_runs WHERE id=?", (run_id,)).fetchone()
        rows = c.execute("SELECT id, status, evidence_strength, gap_classification "
                         "FROM theories_of_change WHERE reviewer=?",
                         (f"agent:{run_id}",)).fetchall()
    conflicts = get_conflicts(db_path, run_id)
    lines = [f"Run {run_id}: {run['status']}  rows={len(rows)}  sources_hit={run['sources_hit']}"]
    for r in rows:
        lines.append(f"  - {r['id']}: {r['status']} "
                     f"(evidence {r['evidence_strength']}, {r['gap_classification']})")
    if conflicts:
        lines.append(f"CONFLICTS NEEDING YOUR REVIEW ({len(conflicts)}):")
        for k in conflicts:
            lines.append(f"  ! {k['toc_id']}: {k['conflict_notes']}")
    else:
        lines.append("No conflicts flagged.")
    return "\n".join(lines)

def main(argv=None):
    p = argparse.ArgumentParser(description="gap map DB pipeline helper")
    p.add_argument("--db", default="db/gap_map.sqlite")
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("pending")
    s = sub.add_parser("start-run"); s.add_argument("--run-id", required=True)
    s.add_argument("--scope", default="all"); s.add_argument("--tocs", default="")
    s = sub.add_parser("write-result"); s.add_argument("--run-id", required=True)
    s.add_argument("--result", required=True)
    s = sub.add_parser("finish-run"); s.add_argument("--run-id", required=True)
    s.add_argument("--status", default="completed")
    s = sub.add_parser("report"); s.add_argument("--run-id", required=True)
    a = p.parse_args(argv)
    if a.cmd == "pending":
        print("\n".join(get_pending_tocs(a.db)))
    elif a.cmd == "start-run":
        toc_ids = [t for t in a.tocs.split() if t]
        print(start_run(a.db, a.run_id, a.scope, toc_ids))
    elif a.cmd == "write-result":
        with open(a.result) as f:
            res = json.load(f)
        print(write_toc_result(a.db, a.run_id, res))
    elif a.cmd == "finish-run":
        finish_run(a.db, a.run_id, a.status)
    elif a.cmd == "report":
        print(report(a.db, a.run_id))

if __name__ == "__main__":
    main()
```

- [ ] **Step 4: Run to verify pass + smoke the CLI**

Run: `python3 -m unittest tests.test_db -v`
Expected: PASS.
Run: `python3 lib/db.py --db db/gap_map.sqlite pending`
Expected: prints nothing (no pending ToCs seeded yet) and exits 0.

- [ ] **Step 5: Commit**

```bash
git add lib/db.py tests/test_db.py
git commit -m "feat: end-of-run report + CLI dispatch for run.sh"
```

---

## Task 5: Methodology prompt files (sourced from Notion)

**Files:**
- Create: `methodology/research-loop.md`, `methodology/scoring-rubric.md`, `methodology/skeptical-review.md`, `methodology/causal-dag.md`

This is a content task, not code. Source of truth is Notion — distill, don't invent. Fetch these pages (from the Rebuild Plan, Sections 4 and 5) via the Notion MCP and port their substance:

- Methodology set (Section 4): https://www.notion.so/c667a98cce3c4725b8227f7c21a732d8 , https://www.notion.so/84e943213738498bb6d62a1122b7980e , https://www.notion.so/6f2168214b454565b32a13247a5a08fc , https://www.notion.so/3f0761a5b076495dab9de42554a19841 , https://www.notion.so/ff33bb3fef6f408f9bd08bbb6261d599 , https://www.notion.so/9dcea78027fd45359105c0a46c42276f
- Skeptical review (Section 5): https://www.notion.so/2022e530f8bd438186f099e1d714528b , https://www.notion.so/f92fc13a28bd4e21976388619861b46f

- [ ] **Step 1: Fetch all eight Notion pages** with `notion-fetch` and read them fully before writing anything.

- [ ] **Step 2: Write `methodology/scoring-rubric.md`** with these required H2 sections, filled from the fetched pages:
  - `## Evidence strength (1-5)` — what each level 1,2,3,4,5 means, with a one-line test for each.
  - `## Gap classification` — definition of each value: `unproven`, `promising`, `validated`, `overhyped`, `harmful`, `insufficient-data`.
  - `## Investment signal` — definition of each value: `strong`, `moderate`, `weak`, `negative`, `unclear`.

- [ ] **Step 3: Write `methodology/causal-dag.md`** with:
  - `## Purpose` — why map the causal chain before scoring.
  - `## How to build the DAG` — steps to lay out claim → mechanism → intermediate effects → outcome.
  - `## What to record` — the `mechanism` text and the weakest link in the chain.

- [ ] **Step 4: Write `methodology/skeptical-review.md`** with:
  - `## Adversarial stance` — actively try to break the causal chain.
  - `## Checklist` — find counter-evidence, check for confounders, distinguish demo vs deployment, watch for hype framing.
  - `## When to flag a conflict` — concrete rule: set `conflict_flagged=true` when credible counter-evidence materially contradicts the claim OR the chain breaks at a load-bearing link. Otherwise downgrade `reviewed_strength` and proceed.
  - `## Gate` — restate: no `investment-ready` without `causal_chain_valid=true` and `conflict_flagged=false`.

- [ ] **Step 5: Write `methodology/research-loop.md`** with:
  - `## Loop` — ordered steps: (1) search (WebSearch + Brave) and arXiv/Semantic Scholar via WebFetch; (2) screen for relevance; (3) fetch and extract evidence + excerpts; (4) map the causal DAG (`causal-dag.md`); (5) score (`scoring-rubric.md`); (6) skeptical review (`skeptical-review.md`); (7) emit the JSON result.
  - `## Source quality` — prefer peer-reviewed/preprint primary literature over news/blogs; record `supports_claim` honestly including contradicting sources.

- [ ] **Step 6: Lint the files exist with required sections**

Run:
```bash
for f in research-loop scoring-rubric skeptical-review causal-dag; do
  test -s "methodology/$f.md" && echo "OK $f" || echo "MISSING $f"; done
grep -q "## Evidence strength" methodology/scoring-rubric.md && echo "rubric ok"
grep -q "## Gate" methodology/skeptical-review.md && echo "review ok"
```
Expected: four `OK`, plus `rubric ok` and `review ok`.

- [ ] **Step 7: Commit**

```bash
git add methodology/
git commit -m "docs: port methodology to prompt files from Notion source"
```

---

## Task 6: Master research prompt

**Files:**
- Create: `prompts/research-one-toc.md`

- [ ] **Step 1: Write the master prompt** (full content — this is deterministic, not sourced):

````markdown
# Research one Theory of Change

You are an autonomous research agent evaluating a SINGLE theory of change about AI's impact on
science. You are running headless: there is no human to ask. Do the work, then write your result.

## Inputs (appended at the end of this prompt by the runner)
- `TARGET_TOC_ID` — the ToC id you are researching.
- `TARGET_TOC_TITLE` and `TARGET_TOC_CLAIM` — its current title and claim.
- `OUTPUT_JSON_PATH` — the exact file path to write your result to.
- The full methodology (research loop, scoring rubric, causal DAG, skeptical review) is appended below.

## What to do
1. Follow the research loop in the appended methodology, in order.
2. Use `WebSearch` and (if available) the `brave-search` MCP for discovery; use `WebFetch` for
   arXiv (`https://export.arxiv.org/...`) and Semantic Scholar
   (`https://api.semanticscholar.org/graph/v1/paper/search?...`) for primary literature.
3. Gather real sources with URLs. Prefer peer-reviewed papers and preprints. Include sources that
   CONTRADICT the claim (`supports_claim: 0`) — do not cherry-pick.
4. Map the causal chain, score it per the rubric, then run the adversarial skeptical review.
5. Be honest and skeptical. A weak or overhyped claim should get a low evidence_strength and the
   right gap_classification. Flag a conflict when the rule in skeptical-review.md says to.

## Output (the only thing that persists)
Write a single JSON object to `OUTPUT_JSON_PATH` using the `Write` tool. It MUST match this contract
exactly. Do NOT write to the database. Do NOT print SQL.

```json
{
  "toc_id": "<TARGET_TOC_ID>",
  "claim": "the causal claim, refined from your research",
  "mechanism": "how the causal chain works",
  "evidence_strength": 1,
  "gap_classification": "unproven|promising|validated|overhyped|harmful|insufficient-data",
  "investment_signal": "strong|moderate|weak|negative|unclear",
  "summary_md": "2-4 paragraph markdown summary",
  "key_claims": ["..."],
  "key_gaps": ["..."],
  "sources": [
    {"url":"https://...","title":"...","authors":"...","year":2024,
     "source_type":"paper|report|news|blog|preprint|dataset|other",
     "supports_claim":1,"excerpt":"the relevant finding"}
  ],
  "skeptical_review": {
    "causal_chain_valid": true,
    "counter_evidence": "what could break the chain",
    "original_strength": 1,
    "reviewed_strength": 1,
    "conflict_flagged": false,
    "conflict_notes": ""
  }
}
```

Rules:
- `evidence_strength`, `original_strength`, `reviewed_strength`: integers 1-5.
- `supports_claim`: 1 supports, 0 contradicts, 2 neutral.
- Do NOT include a `status` field — the runner derives it.
- After writing the file, stop. Your final message should be one line: `wrote <OUTPUT_JSON_PATH>`.
````

- [ ] **Step 2: Verify it references the contract fields**

Run: `grep -c '"toc_id"\|"skeptical_review"\|OUTPUT_JSON_PATH' prompts/research-one-toc.md`
Expected: a count ≥ 3.

- [ ] **Step 3: Commit**

```bash
git add prompts/research-one-toc.md
git commit -m "feat: master research prompt with JSON output contract"
```

---

## Task 7: The orchestrator `run.sh`

**Files:**
- Create: `run.sh`

- [ ] **Step 1: Write `run.sh`**

```bash
#!/usr/bin/env bash
# The one command. Researches every pending ToC headless, writes validated rows to SQLite.
set -euo pipefail

DB="${DB:-db/gap_map.sqlite}"
CLAUDE_BIN="${CLAUDE_BIN:-claude}"     # override with a mock for tests
MAX_PARALLEL="${MAX_PARALLEL:-3}"
MAX_TURNS="${MAX_TURNS:-40}"

RUN_ID="$(date +%Y%m%d-%H%M%S)-$(openssl rand -hex 3)"
RUN_DIR="research/runs/$RUN_ID"
mkdir -p "$RUN_DIR"

# 1. pending ToCs
mapfile -t TOCS < <(python3 lib/db.py --db "$DB" pending)
if [ "${#TOCS[@]}" -eq 0 ]; then
  echo "No pending ToCs. Nothing to do."; exit 0
fi
echo "Run $RUN_ID: researching ${#TOCS[@]} ToC(s): ${TOCS[*]}"

# 2. open the run
python3 lib/db.py --db "$DB" start-run --run-id "$RUN_ID" --scope all --tocs "${TOCS[*]}" >/dev/null

# 3. research one ToC (called in parallel)
research_one() {
  local toc="$1"
  local out="$RUN_DIR/$toc.json"
  local meta title claim
  meta="$(sqlite3 "$DB" "SELECT title||'\t'||claim FROM theories_of_change WHERE id='$toc'")"
  title="${meta%%$'\t'*}"; claim="${meta#*$'\t'}"
  local prompt
  prompt="$(cat prompts/research-one-toc.md; echo; echo '---- METHODOLOGY ----'; \
            cat methodology/research-loop.md methodology/causal-dag.md \
                methodology/scoring-rubric.md methodology/skeptical-review.md; echo; \
            echo "TARGET_TOC_ID=$toc"; echo "TARGET_TOC_TITLE=$title"; \
            echo "TARGET_TOC_CLAIM=$claim"; echo "OUTPUT_JSON_PATH=$out")"
  if "$CLAUDE_BIN" -p "$prompt" \
        --permission-mode acceptEdits \
        --allowedTools "WebSearch,WebFetch,Read,Write,Bash" \
        --output-format json --max-turns "$MAX_TURNS" \
        >"$RUN_DIR/$toc.claude.json" 2>"$RUN_DIR/$toc.err"; then
    if [ -s "$out" ]; then
      python3 lib/db.py --db "$DB" write-result --run-id "$RUN_ID" --result "$out" \
        >"$RUN_DIR/$toc.write.log" 2>&1 || echo "WRITE-FAILED $toc (see $RUN_DIR/$toc.write.log)"
    else
      echo "NO-OUTPUT $toc (claude produced no $out)"
    fi
  else
    echo "CLAUDE-FAILED $toc (see $RUN_DIR/$toc.err)"
  fi
}
export -f research_one
export DB CLAUDE_BIN RUN_DIR RUN_ID MAX_TURNS

# 4. run in parallel
printf '%s\n' "${TOCS[@]}" | xargs -P "$MAX_PARALLEL" -I{} bash -c 'research_one "$@"' _ {}

# 5. close + report
python3 lib/db.py --db "$DB" finish-run --run-id "$RUN_ID" >/dev/null
echo "----------------------------------------"
python3 lib/db.py --db "$DB" report --run-id "$RUN_ID"
```

- [ ] **Step 2: Make executable**

Run: `chmod +x run.sh`

- [ ] **Step 3: Verify `bash -n` (syntax) and the no-pending path**

Run: `bash -n run.sh && echo "syntax ok"`
Expected: `syntax ok`.
Run: `DB=db/gap_map.sqlite ./run.sh`
Expected: `No pending ToCs. Nothing to do.` (no ToCs seeded yet).

- [ ] **Step 4: Commit**

```bash
git add run.sh
git commit -m "feat: run.sh orchestrator (parallel headless research per ToC)"
```

---

## Task 8: Integration test for `run.sh` with a mock Claude (no tokens)

**Files:**
- Create: `tests/mock-claude.sh`, `tests/test_run_sh.sh`

- [ ] **Step 1: Write the mock Claude**

```bash
#!/usr/bin/env bash
# Mock `claude` for testing run.sh. Ignores the model; extracts OUTPUT_JSON_PATH and
# TARGET_TOC_ID from the prompt and writes a canned, valid result file.
set -euo pipefail
args="$*"
out="$(printf '%s' "$args" | grep -oE 'OUTPUT_JSON_PATH=[^[:space:]]+' | head -1 | cut -d= -f2)"
toc="$(printf '%s' "$args" | grep -oE 'TARGET_TOC_ID=[^[:space:]]+' | head -1 | cut -d= -f2)"
mkdir -p "$(dirname "$out")"
cat > "$out" <<JSON
{ "toc_id": "$toc", "claim": "mock claim", "mechanism": "mock mechanism",
  "evidence_strength": 3, "gap_classification": "promising", "investment_signal": "moderate",
  "summary_md": "mock summary", "key_claims": ["a"], "key_gaps": ["b"],
  "sources": [{"url":"https://example.com","title":"t","year":2024,
               "source_type":"paper","supports_claim":1,"excerpt":"e"}],
  "skeptical_review": {"causal_chain_valid": true, "conflict_flagged": false,
                        "original_strength": 3, "reviewed_strength": 3,
                        "counter_evidence": "none"} }
JSON
echo '{"type":"result","subtype":"success","is_error":false,"result":"wrote '"$out"'"}'
```

- [ ] **Step 2: Write the integration test**

```bash
#!/usr/bin/env bash
# Integration test: run.sh end-to-end against a temp DB with the mock claude.
set -euo pipefail
cd "$(dirname "$0")/.."
chmod +x tests/mock-claude.sh

TMP="$(mktemp -d)"
TESTDB="$TMP/test.sqlite"
sqlite3 "$TESTDB" < db/schema.sql
sqlite3 "$TESTDB" "INSERT INTO theories_of_change (id,title,claim,status) \
  VALUES ('mock-a','Mock A','AI does A','research-pending'), \
         ('mock-b','Mock B','AI does B','research-pending');"

# Methodology + prompt files must exist; create stubs if a fresh checkout lacks them.
mkdir -p methodology prompts
for f in research-loop causal-dag scoring-rubric skeptical-review; do
  [ -s "methodology/$f.md" ] || echo "# $f (stub)" > "methodology/$f.md"; done
[ -s prompts/research-one-toc.md ] || echo "# master prompt (stub)" > prompts/research-one-toc.md

DB="$TESTDB" CLAUDE_BIN="tests/mock-claude.sh" MAX_PARALLEL=2 ./run.sh | tee "$TMP/out.txt"

grep -q "mock-a: investment-ready" "$TMP/out.txt" || { echo "FAIL: mock-a not written"; exit 1; }
grep -q "mock-b: investment-ready" "$TMP/out.txt" || { echo "FAIL: mock-b not written"; exit 1; }
COUNT="$(sqlite3 "$TESTDB" "SELECT count(*) FROM data_sources;")"
[ "$COUNT" -eq 2 ] || { echo "FAIL: expected 2 sources, got $COUNT"; exit 1; }
rm -rf "$TMP"
echo "PASS: run.sh integration test"
```

- [ ] **Step 3: Run the integration test**

Run: `chmod +x tests/test_run_sh.sh && ./tests/test_run_sh.sh`
Expected: ends with `PASS: run.sh integration test`.

- [ ] **Step 4: Commit**

```bash
git add tests/mock-claude.sh tests/test_run_sh.sh
git commit -m "test: run.sh integration test with mock claude (no tokens)"
```

---

## Task 9: Seed one real ToC + live end-to-end smoke run

**Files:**
- Create: `db/seeds/test-toc.sql`

This is the real validation: one ToC, real `claude -p`, real web research, one DB row.

- [ ] **Step 1: Write the seed**

```sql
-- db/seeds/test-toc.sql — one ToC for the end-to-end smoke test
INSERT OR IGNORE INTO theories_of_change (id, title, claim, status) VALUES
('ai-protein-structure',
 'AI for protein structure prediction',
 'AI systems (e.g. AlphaFold) that predict protein structure accelerate drug discovery and biology research.',
 'research-pending');
```

- [ ] **Step 2: Apply the seed**

Run: `sqlite3 db/gap_map.sqlite < db/seeds/test-toc.sql`
Run: `python3 lib/db.py --db db/gap_map.sqlite pending`
Expected: prints `ai-protein-structure`.

- [ ] **Step 3: Confirm Claude headless auth + Brave key are ready**

This run spends real tokens/credits and needs the Brave key. Confirm:
Run: `test -f .env && grep -q BRAVE_API_KEY .env && echo "env ok"`
Expected: `env ok`. (If missing: `cp .env.example .env` and add the key.)

> STOP if `.env` is missing the key, or if the live billing model (subscription vs metered credit pool) hasn't been confirmed with David. This is a human gate.

- [ ] **Step 4: Run the live pipeline on the single ToC**

Run: `MAX_PARALLEL=1 ./run.sh`
Expected: a report line `ai-protein-structure: <status> (evidence N, <classification>)` and `Run ... completed`.

- [ ] **Step 5: Inspect output quality (manual)**

Run:
```bash
sqlite3 -box db/gap_map.sqlite \
  "SELECT id,status,evidence_strength,gap_classification,investment_signal FROM theories_of_change WHERE id='ai-protein-structure';"
sqlite3 -box db/gap_map.sqlite \
  "SELECT url,year,source_type,supports_claim FROM data_sources WHERE toc_id='ai-protein-structure';"
sqlite3 -box db/gap_map.sqlite \
  "SELECT causal_chain_valid,reviewed_strength,conflict_flagged,substr(counter_evidence,1,80) FROM claims_qc WHERE toc_id='ai-protein-structure';"
cat research/runs/*/ai-protein-structure.json
```
Check by eye: real source URLs (not hallucinated), a sensible score, a genuine skeptical-review counter-argument, and at least one contradicting-or-neutral source if one exists. Note token/credit cost from `research/runs/*/ai-protein-structure.claude.json` (the `total_cost_usd`/usage field).

- [ ] **Step 6: Commit the seed (NOT the populated DB unless David says so)**

```bash
git add db/seeds/test-toc.sql
git commit -m "feat: single-ToC seed for end-to-end smoke test"
```

> Hold the populated `db/gap_map.sqlite` out of this commit until David reviews the first real output and decides whether research output belongs in git history.

---

## Done criteria

- `python3 -m unittest discover tests` passes (all `lib/db.py` tests).
- `./tests/test_run_sh.sh` passes (orchestration works without tokens).
- One live ToC researched end-to-end: a complete, well-formed row with real sources and a real skeptical review lands in SQLite, and the run cost is known.
- Conflicts (if any) appear in the end-of-run report, not as a mid-run hang.

After this, scaling up is just Phase 2: seed the approved 7-12 ToCs and run `./run.sh` once.

## Self-review notes

- Spec coverage: headless one-command run ✓ (run.sh), prompt-files-not-skills ✓ (methodology/ + prompts/, concatenated), one-process-per-ToC parallelism ✓ (xargs -P), gate enforced in code ✓ (write_toc_result + test), conflicts flag + report ✓ (get_conflicts/report), cost visibility ✓ (Task 9 step 5).
- Type consistency: the JSON contract field names match `lib/db.py` (`write_toc_result`) and `prompts/research-one-toc.md` and `tests/mock-claude.sh` and `db/schema.sql` columns.
- Human gate: Task 9 Step 3 stops for the billing confirmation and Brave key before spending money.
