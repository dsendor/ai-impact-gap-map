import json
import os
import sqlite3
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import lib.db as db  # noqa: E402

SCHEMA = Path(__file__).resolve().parents[1] / "db" / "schema.sql"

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
        conn.commit()
        conn.close()

    def tearDown(self):
        os.remove(self.db)

    def test_get_pending_tocs_only_returns_pending(self):
        self.assertEqual(db.get_pending_tocs(self.db), ["test-toc"])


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


class TestWrite(unittest.TestCase):
    def setUp(self):
        self.db = make_db()
        conn = sqlite3.connect(self.db)
        conn.execute("INSERT INTO theories_of_change (id, title, claim, status) "
                     "VALUES ('test-toc','Test','AI does X','research-pending')")
        conn.commit()
        conn.close()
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
        conn = sqlite3.connect(self.db)
        conn.row_factory = sqlite3.Row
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


class TestReport(unittest.TestCase):
    def setUp(self):
        self.db = make_db()
        conn = sqlite3.connect(self.db)
        conn.execute("INSERT INTO theories_of_change (id, title, claim, status) "
                     "VALUES ('test-toc','Test','AI does X','research-pending')")
        conn.commit()
        conn.close()
        self.run_id = db.start_run(self.db, "20260526-000000-abc123", "all", ["test-toc"])
        db.write_toc_result(self.db, self.run_id, GOOD_RESULT)

    def tearDown(self):
        os.remove(self.db)

    def test_report_mentions_toc_and_status(self):
        out = db.report(self.db, self.run_id)
        self.assertIn("test-toc", out)
        self.assertIn("investment-ready", out)


if __name__ == "__main__":
    unittest.main()
