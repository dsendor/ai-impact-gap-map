# Product Brief — AI Impact Gap Map (port)

*Ported from the Notion ground-truth page "Product Brief — AI Impact Gap Map".
Reference, not rewrite — the Notion page remains the source of truth.*

## Why this exists

The tool helps people answer two questions: **(1) How will AI impact what I care
about? (2) What can I do to make that impact more good than bad?** The MVP asks
these at the biggest scale: *are we investing enough in the right places in AI to
actually get good from it?*

Hundreds of billions flow into AI, almost all directed at commercial applications.
We are *assuming* AI will create good rather than *investing* to ensure it does —
the same mistake made with the internet. The map identifies where capital, talent,
and attention would create the most good through AI, and makes the case for
redirecting investment there.

## The problem (for funders and builders)

1. **No map of opportunities** — no structured, cross-domain answer to "where are
   the highest-impact places to invest?"
2. **No way to compare** — no common framework for healthcare-AI vs climate-AI.
3. **Hype drowns signal** — every AI application claims transformational impact;
   capital flows to the loudest narrative.
4. **We only look at nonprofits** — much potential good (and harm) lives in the
   for-profit sector; the map sees both.

## What the tool does

Users interact at the **Theory of Change level** — each ToC a complete impact
pathway assessed on impact potential, evidence strength, and investment level.
Causal claims underneath are the evidence layer.

1. Holds benefits and harms in tension with the same evidence standards
2. Surfaces the highest-impact investment opportunities
3. Distinguishes what's ready to fund from what needs evidence first
4. Enables cross-domain prioritization ("where should the next dollar go?")
5. Checks hype against evidence (shows exactly where chains break)
6. Sees for-profit and nonprofit impact together

**The insight emerges from contrasts:** a Transformational ToC with Strong
evidence and Minimal investment is a screaming opportunity. A Large ToC with
Speculative evidence and Heavy investment is hype.

## Methodology influences

GiveWell (cost-effectiveness, causal rigor), J-PAL (RCT methodology; Project AI
Evidence), Social Programs That Work (tiered evidence), Cochrane GRADE, 3ie
Evidence Gap Maps. Tools for building confidence, not the only lens — expert
judgment, deployment experience, analogies, and theory all contribute where RCTs
aren't feasible.

## Audience

- **Primary:** AI-for-good funders & impact investors — "where should I put money
  to maximize positive AI impact, and how confident should I be?"
- **Secondary:** AI-for-good newcomers — "where should I focus my energy?"
- **Also:** thought leaders needing credible, structured data.
- **Not (MVP):** general public, AI companies, policymakers.

## Two-layer data structure

- **Layer 1 — ToC Summary (the product):** Theory of Change, Domain, Type
  (Benefit/Harm/Mitigation), Impact Scale, Impact Estimate, Weakest Evidence
  Level, Investment Level, Investment Case, Primary Gap Type, Investable Insight,
  Time Horizon, Chain Narrative, Claims relation.
- **Layer 2 — Causal Claims (the evidence backbone):** Causal Claim, ToC, Step,
  Domain, Type, Evidence Level, Gap Type, Investment Level, Key Evidence, Source.

Two-tier harms & mitigations: Tier 1 established harms are standalone claims
(Step 0, no chain); Tier 2 projected harms get causal chains. Same for
mitigations — chains surface whether a mitigation works or is performative.

## Causal DAGs

Beyond linear chains, DAGs surface: **shared bottlenecks** across chains (one
investment, multiple payoffs), **hidden binding constraints** (the real bottleneck
is often not the weakest-evidence step), and **conditional evidence** (Strong
ratings that assume untested conditions). Each ToC gets a Mermaid DAG with
confounders, a bottleneck analysis, and an investment insight summary.

## Long-term vision

A personalized tool: ToCs as stories with likelihoods and actions, told at a
personal level ("how will AI impact what I care about, and what can I do?").
Over time the map becomes a way to **track whether AI is on a good trajectory** —
as evidence strengthens, investments shift, and gaps close or widen.

## Success criteria (MVP)

Investment clarity; framework validation by independent reviewers; decision
utility ("shows me something I couldn't find elsewhere"); domain completeness;
methodology credibility — evidence ratings hold up under scrutiny.
