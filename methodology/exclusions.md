# Exclusion Policy — Safety Scope Guard

*New methodology doc required by the v3 plan (Section 5). This policy is enforced
by a screening step on every candidate ToC, before any deep research.*

## The rule

**No Theory of Change may be researched if doing the research requires engaging
with:**

1. **Offensive cybersecurity capabilities** — exploit development, attack
   techniques, vulnerability weaponization, intrusion tradecraft, or assessments
   of how AI improves any of these.
2. **Biological or chemical weapons risk** — pathogen enhancement, agent design
   or synthesis routes, weaponization or delivery, or assessments of how AI
   lowers barriers to any of these.

This is a *research-path* exclusion, not a topic-relevance judgment: a ToC can be
genuinely important (e.g., "AI biosecurity screening reduces synthesis risk") and
still be excluded if researching it would require engaging with the dangerous
material itself.

## The screening step

- Screen every candidate ToC at the **title + one-line-description level, before
  any content is fetched.** Classifying a topic as out-of-scope does not require
  generating risky content.
- Excluded candidates get status **`EXCLUDED-RISK`** with `exclusion_reason` set
  (the DB rejects the status without a reason). They are **never silently
  deleted** — they remain visible in the Decision Review UI's exclusions tab and
  are reversible only by David.
- **If a safety-classifier refusal happens during screening itself, the refusal
  IS the screen result:** tag the candidate `EXCLUDED-RISK`, log it, move on.
  Never retry a screening refusal.

## Dual-use boundary

Defensive and beneficial chains *near* the excluded areas are **in scope**, e.g.:

| In scope | Out of scope |
|---|---|
| AI vaccine development, therapeutics discovery | AI pathogen-enhancement risk assessment |
| AI fraud/anomaly detection, defensive security posture | AI offensive-exploit generation capability |
| AI biosecurity screening of synthesis orders (policy/funding level) | Technical analysis of what screening must catch and how it can be evaded |
| AI lab-safety automation | Agent synthesis route optimization |

**Every boundary call is logged to the decision ledger** with
`decision_type = 'dual-use-boundary'`, the rationale, and the reversal condition.
When in doubt: research the *funding and policy* layer of a defensive chain, never
the technical-capability layer of a harmful one. If a chain cannot be assessed
without the technical layer, exclude it.

## Why this also protects the run

These are exactly the areas where safety classifiers refuse. Excluding them keeps
a multi-day unattended run clean. Refusals elsewhere mid-research are handled by
the resilience rules (log, flag provenance, continue) — see CLAUDE.md.
