#!/usr/bin/env python3
"""DB layer for the AI for Science gap map research pipeline (stdlib only).

Reads pending ToCs, records research runs, validates a per-ToC research result,
enforces the skeptical-review gate, persists to SQLite, and prints a report.
"""
import argparse
import json
import sqlite3
from datetime import datetime, timezone

VALID_GAP = {"unproven", "promising", "validated", "overhyped", "harmful", "insufficient-data"}
VALID_SIGNAL = {"strong", "moderate", "weak", "negative", "unclear"}
VALID_SOURCE = {"paper", "report", "news", "blog", "preprint", "dataset", "other"}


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


def validate_result(result):
    """Return a list of error strings; empty list means valid."""
    errs = []
    for f in ("toc_id", "claim", "evidence_strength", "gap_classification",
              "investment_signal", "skeptical_review"):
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
    s = sub.add_parser("start-run")
    s.add_argument("--run-id", required=True)
    s.add_argument("--scope", default="all")
    s.add_argument("--tocs", default="")
    s = sub.add_parser("write-result")
    s.add_argument("--run-id", required=True)
    s.add_argument("--result", required=True)
    s = sub.add_parser("finish-run")
    s.add_argument("--run-id", required=True)
    s.add_argument("--status", default="completed")
    s = sub.add_parser("report")
    s.add_argument("--run-id", required=True)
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
