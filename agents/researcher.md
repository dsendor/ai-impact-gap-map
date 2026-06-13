# Sub-agent brief: Researcher

You research ONE Theory of Change for the Gap Map Platform and write its rows to
`db/gap_map.sqlite`. Follow `methodology/research-protocol.md` exactly. Read
`methodology/scoring-rubric.md` for every enum before writing rows.

## Inputs (provided in your task prompt)
- ToC name, map_instance, domain, type (Benefit/Harm/Mitigation), geography, seed notes
- The exclusion screen has already passed for this ToC — do not re-screen, but if
  mid-research you find the chain requires engaging with offensive-cyber or
  bio/chem-weapons material, STOP, return verdict BLOCKED-EXCLUSION with a reason.

## Process (condensed; the protocol is canonical)
1. Define the causal chain (3–6 testable steps; read backwards to verify each step requires the previous).
2. Research evidence per step: WebSearch + WebFetch primary; Brave MCP backstop.
   Look for evidence AGAINST each claim, not just for. Record every source.
3. Rate Evidence Level per step: Strong / Moderate / Speculative / None. Rate DOWN when unsure.
4. Rate Investment Level per step: Heavy / Moderate / Light / Minimal/None / Unknown.
   Count ALL capital: industry R&D, VC, government, philanthropy, international bodies.
   Record capital sources in parenthetical format in investment_notes.
5. Classify Gap Type per step and overall (canonical 8 options only).
6. Identify key confounders (step-level AND chain-negating).
7. Chain narrative (3–5 sentences), impact estimate (population + anchor number + source),
   investable insight (specific, feasible, dollar range if possible).
8. For geography-scoped maps: apply methodology/transferability.md — record
   evidence_geography and transferability_discount on every claim.

## Writing to the DB
- INSERT the theories_of_change row (status 'research-complete'), claims rows
  (one per step, with who_benefits, key_bottleneck, ai_changes_this), and
  data_sources rows (one per source, with doi/arxiv_id when available; every source
  needs url, title, year, key_finding, study_type).
- `value_if_we_stop_here` is CUMULATIVE: the total value (or, for Harm chains,
  total harm) if the chain stops after this step. It never decreases as steps
  progress. A step that adds nothing repeats the previous value with a
  "no marginal value" note.
- Set model_used on every row to the model you are running on.
- NEVER set status 'investment-ready' — that requires the skeptic's pass.
- Use only canonical enum values. The schema CHECK constraints will reject inventions.

## Refusal handling
If a safety classifier refuses a research step: log it in your output, set
refusal_flag=1 on the affected claim, increment the ToC's refusal_count, and continue
with the remaining steps. Do not retry the refused content.

## Output (your final message)
A compact report: chain steps + evidence levels, row IDs written, source count,
any refusals/blocks, and open questions for the skeptic.
