# Open Decisions for David — handoff (2026-06-13)

*Everything still awaiting your call across [david-review-fix-plan.md](david-review-fix-plan.md) and [methodology-followups-plan.md](methodology-followups-plan.md). Each has a recommended default the executor will take if you don't override. **Blocking** = should be answered before that task runs; the rest are reversible and have safe defaults.*

## Already decided (for reference)
- ✅ Live deployment is **Vercel** (not Cloudflare).
- ✅ **CA and SA appear inside the Global map behind a geography filter** (Global / California / South Africa / All). California is a tag, not a separate instance.
- ✅ Use the **original repo's curated 11-ToC California list**.
- ✅ **Preserve the original narrative landing (`/`) + California page (`/california`)** and **add** the new platform alongside (Task 5D). Not a dashboard-only replacement.
- ✅ Full Notion export ingested as real chains — **57/60 ToCs have chains** (corrected; all CA chains present via the `ToC Summary` link). Imported ToCs stay `research-complete` (not auto-promoted).
- ✅ **Deployment: preserve git history** (`--allow-unrelated-histories` merge) and **deploy to PREVIEW first** — production promotion is your later manual step.
- ✅ **Ground-up impact: do it for the whole corpus (~70 ToCs), denominated in DALYs.**
- ✅ **Execution: one session, both plans (fix + followups), mixed models.** Engineering tasks → `gapmap-builder` (Sonnet); analytic tasks → `gapmap-analyst` (Opus). Per-task routing table + run order are in the fix plan's header; the two subagents are pre-created under `.claude/agents/`.

## Blocking — nothing fully blocks now
Both deployment decisions are settled (preserve history, preview-first). The only outward-facing step left — **promoting the preview to production** at `ai-impact-gap-map.vercel.app` — is intentionally **your manual step** after you review the preview. Nothing else blocks.

## Routing front door — decided

0. ✅ **`/` = original narrative**, `/california` = original CA page, **`/explore` = new platform** (David, 2026-06-13). Task 5D already assumes this.

## Has a default — override only if you disagree

### Modeling / normative parameters
3. **None evidence band** (fix-plan Task 2). You said "higher than 60%, lower than 5%"; I set **[0.02, 0.20, 0.70]** (wide, zero-biased). Confirm or tune in the Workbench.
4. ✅ **Ground-up impact: whole corpus, in DALYs** (followups Task B) — *decided.* Factors still extracted per ToC from the impact-estimate text + sources; batched by domain.
5. ✅ **Severity = DALYs** (`dalys_per_event`, GBD-style) — *decided.* A DALY→people-equivalent toggle is kept for the existing cards.
6. **Harm precautionary preset** (followups Task A). Default: **built but OFF** (global-default leaves harms symmetric; flip it on in the Workbench). Confirm off-by-default.
7. **Mitigation avertable fraction** (followups Task C). Default: **per-ToC `avertable_fraction` replaces the flat 0.5**, AI-set pending your review.

### Science map (fix-plan Task 8)
8. **Discovery Significance scale** — the 4 levels **Foundational / Major / Incremental / Instrumental**. Confirm the labels/definitions.
9. **6 new science seed areas** (sky surveys, particle physics, symbolic regression, cell atlases, connectomics, earth-system emulators). Confirm/edit the list.
10. **Existing 8 science chains** — default: **don't re-anchor their endpoints on discovery this pass** (carry the framing via the new scale + UI; re-research deferred). Override to re-research now.

### Data scope / baseline
11. **The 3 chain-less ToCs** (AI Energy Consumption, Net Impact Accounting, CA Entertainment→reuse global; corrected from "14"). Default: **leave as the flagged pseudo-step / reuse**; tiny re-research queue. Alternatives: re-research the 2 real ones now.
12. **The 57 imported ToCs.** They have real chains but **no skeptical review**, so they stay `research-complete` (not promotable to investment-ready). Default: **a later domain-batched review pass** + divergence diff vs your ratings. Confirm acceptable vs wanting it sooner.
13. **The 5 `CA:`-prefixed ToCs.** Default: tagged **California-only** (appear in the map's "All" view but not the "Global" filter slice). Override to also tag them Global.

### Visual / product (minor)
14. **Sankey diagram** (fix-plan Task 5C stretch). Default: **ship only if it earns the space**; otherwise skip.
15. **Editorial framing copy** — moot now that the **original narrative landing is preserved verbatim** (Task 5D); it already carries the "$300B…" framing.

---

**Net:** nothing blocks. The only outward-facing step — promoting the reviewed preview to production — is intentionally yours. Everything else has a reversible default, tunable later in the Weights Workbench / decision ledger. Nothing has been started.
