# ToC Summary Layer — Build & Populate Spec (port)

*Ported from the Notion page "Prompt: Build ToC Summary Database and Populate
from Claims". In this repo the ToC summary layer is the `theories_of_change`
table; this doc preserves the computation rules.*

## Computation rules (per ToC, from its claims)

1. **Number of Steps** — count of claims in the chain
2. **Weakest Evidence Level** — the minimum across claims
   (None < Speculative < Moderate < Strong). The chain is only as strong as its
   weakest link — this is the whole point of the ToC structure.
3. **Number of Gaps** — count of claims where Gap? is true
   (gap_type set and ≠ 'Not a Gap')
4. **Primary Gap Type** — the most common gap type across gap steps; when the
   chain's weakest link has a clearly more critical gap, that step's type wins
5. **Investment Level (rollup)** — weakest link across steps. When the rollup
   produces a surprising result (e.g., Minimal/None in an obviously funded
   space), that is a signal the chain contains a poorly-defined step —
   investigate (skeptical review Check 4), don't override silently
6. **Time Horizon** — the latest horizon across claims
   (Long-term > Medium-term > Near-term > Established)
7. **Domain / Type / Impact Scale / Impact Estimate** — chain-level values
   (identical across the chain's claims)

## Narrative fields

- **Chain Narrative** (2–3 sentences): what the chain claims, where evidence is
  strongest, where it breaks down. Direct and evidence-focused; no marketing
  language.
- **Investable Insight** (one sentence): the specific study, program, or
  investment that would most strengthen the chain. Must be actionable — "Fund a
  deployment RCT comparing AI-aided vs. standard mammography screening workflows
  in community health centers", not "more research is needed".

## Standalone harms and mitigations

Claims with Step = 0 and no ToC are Tier 1 established harms/mitigations. They
get **no** summary row — they remain claim-level only.

## Quality checklist

- One summary row per distinct chain; none for Tier 1 standalone claims
- Weakest Evidence Level = true minimum; Number of Gaps = true count
- Narratives specific to the actual evidence; insights name a concrete action
- Claims linked to their parent ToC (claims.toc_id)
