# Execution Approach — Decided (2026-05-26)

Reviewing the [Rebuild Plan](https://www.notion.so/041d8d14d83c43539417f9176563a780) against one new
requirement from David: **this should be an automated system you kick off and walk away from with
nothing to do, not something you drive interactively. Keep it simple and cheap (a few dollars,
well under ~$20).**

## TL;DR — decision

Build it as **headless Claude Code driven by one command** (`./run.sh`). The methodology lives as
**plain prompt files** the script feeds in deterministically — **no skills**. Results land in SQLite.
You run one thing, walk away, and the DB fills up. Conflicts that need your judgment get flagged in a
short end-of-run report. This is *simpler* than the original (skills-based, interactive) plan.

**Cost:** small and metered, not $0. Through June 14 a subscription covers headless runs on the
interactive quota; from **June 15, 2026** headless `claude -p` draws on a separate metered credit pool.
Either way it lands inside your $5–20 ceiling for this project's volume (~7–12 ToCs). Brave search
stays free (2,000 queries/month).

## The reframe: "skills vs not" is the wrong question

The original plan packages the methodology as Claude Code **skills** and assumes you're sitting in an
interactive session telling Claude what to do. Your goal points somewhere else. The real fork isn't
skills vs no-skills, it's **what runs the loop**. There are three ways to run Claude:

| Way to run | Who drives it | What it feels like | Cost |
|---|---|---|---|
| **Interactive Claude Code** | You, live, typing prompts | You babysit each step | Subscription ($0 marginal) |
| **Headless Claude Code** (`claude -p "..."`) | A script / cron | You run `./run.sh` and walk away | Subscription until Jun 14; metered credit pool from Jun 15 — cheap at this volume |
| **Claude Agent SDK** | A program you write (Python/TS) | You build + maintain an app | Metered API ($ per token) |

The original plan is built on row 1. You want row 2. The Agent SDK (row 3) is more power and more
control, but it's a real software project to build and maintain. You don't need it for this — revisit
only if you later want a true scheduled, untouched cron job (Phase 5).

### Why not "skills" for an automated run

A Claude Code **skill** is something the model *decides* to trigger based on the conversation. That's
great when a human is driving and you want Claude to reach for the right tool. In an unattended
pipeline you want the opposite: the **same steps, in the same order, every time**, so runs are
reproducible and debuggable. So the methodology becomes **prompt files the script loads explicitly**
(`cat methodology/skeptical-review.md` into the prompt) rather than skills Claude might or might not
invoke. Same content, deterministic invocation.

There's also a hard technical reason: **skills are an interactive-mode feature and don't reliably load
or trigger in headless `claude -p`.** So for an automated run, prompt files aren't just cleaner —
they're the only thing that actually works.

## What I recommend (the simple version)

```
ai-science-gap-map/
  db/gap_map.sqlite          # results land here (already built in Phase 0)
  methodology/               # the rubrics/protocols, plain .md, single source of truth
    research-loop.md         #   search -> fetch -> extract -> score -> review
    scoring-rubric.md
    skeptical-review.md
    causal-dag.md
  prompts/
    research-one-toc.md      # master prompt the script feeds to headless Claude
  run.sh                     # THE command: ./run.sh -> researches all pending ToCs
  research/runs/             # one log per run (auto-written)
```

**The one command.** `./run.sh` does, roughly:

1. Read every Theory of Change with `status = research-pending` from SQLite.
2. For each, launch a headless Claude run:
   `claude -p "<research-one-toc prompt> + <methodology files> + TOC=<id>"`
   with the flags that make it truly unattended (so it never hangs waiting on a prompt):
   `--permission-mode acceptEdits --allowedTools "WebSearch,WebFetch,Bash,Read,Edit" --output-format json --max-turns N`.
   Run several in parallel (one OS process per ToC — simpler and more robust than in-session
   sub-agents, whose headless support is uncertain; same throughput).
3. Each run does the full loop and writes its row, sources, score, and skeptical-review result
   straight into `db/gap_map.sqlite`, then logs to `research/runs/`. The `--output-format json` gives
   the script a parseable result (status, cost, usage) per ToC.
4. At the end, print a short report: rows done, total cost, and any `conflict_flagged` items that need
   your call.

**Human-in-the-loop, automated-style.** Instead of Claude pausing to ask you mid-run, a flagged
skeptical-review conflict just sets `conflict_flagged = 1` in the DB (the schema already supports
this) and shows up in the end-of-run report. You review async, whenever. Nothing blocks.

## What changes from the original plan

| Original plan | This proposal | Why |
|---|---|---|
| Methodology as auto-triggered **skills** | Methodology as **prompt files** loaded by the script | Deterministic, reproducible automated runs |
| Driven **interactively** in Claude Code | Driven by **`./run.sh`** (headless), cron-able later | Your "kick it off and walk away" requirement |
| In-session **sub-agents** for parallelism | **One headless process per ToC** (parallel) | Simpler, same throughput, easier to debug |
| Clone interactive **Deep-Research-skills** | **Drop it entirely** | It's a 5-step, slash-command, human-in-the-loop skill — built to be driven, fights automation. We want good prompts, not skills. |
| Conflicts pause for live input | Conflicts **flag in DB + end-of-run report** | Async review, nothing blocks |

**What stays exactly the same:** SQLite as the store, the skeptical-review gate (no row goes
`investment-ready` without passing), Brave Search (free tier), arXiv + Semantic Scholar via WebFetch,
fresh-start seeding, separate static site for publishing. The Phase 0 scaffold already built all of
this.

## Cost (verified, not assumed)

- **Brave search:** free (2,000 queries/month) — well above what 7–12 ToCs need.
- **Headless Claude Code:** runs on your subscription's interactive quota **through June 14, 2026**;
  from **June 15** it draws on a separate metered Agent SDK credit pool. At this project's volume the
  metered cost is small and sits inside your $5–20 ceiling. We'll see real per-ToC cost from the
  `--output-format json` usage field after the first run and can throttle parallelism if needed.
- **No Agent SDK build** for v1, so no per-token API bill beyond the above.

## Decisions (locked 2026-05-26)

1. **Substrate:** headless Claude Code (`claude -p`) driven by one command (`./run.sh`). ✅
2. **Methodology:** good prompt files, **no skills**. ✅
3. **Deep-Research-skills:** dropped entirely. ✅
4. **Parallelism:** one OS process per ToC (not in-session sub-agents). ✅
5. **Trigger:** manual `./run.sh` for v1. A scheduled cron is a later Phase-5 option, not now. ✅
6. **Human-in-the-loop:** conflicts flag in the DB + end-of-run report; nothing blocks mid-run. ✅

## Next step

A short implementation plan for Phase 1: write the four methodology prompt files + the
`research-one-toc.md` master prompt + `run.sh`, then test the whole loop on a **single ToC**
end-to-end before turning it loose on the full set.
