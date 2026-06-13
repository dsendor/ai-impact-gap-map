# Visual Harvest — what to keep from the original AI Impact Gap Map

*Review of [github.com/dsendor/ai-impact-gap-map](https://github.com/dsendor/ai-impact-gap-map) (live at [ai-impact-gap-map.vercel.app](https://ai-impact-gap-map.vercel.app)) against the new platform, to decide which visual elements to port. Companion to [david-review-fix-plan.md](david-review-fix-plan.md) — the porting work is folded into Tasks 5, 5B, 5C there.*

## TL;DR

The original is a **warm editorial scrollytelling site**; the new platform is a **cold funder dashboard**. David liked *some* of the original's visuals — chiefly the causal-chain visual he called "the causal DAG." The move is to **import the original's visual language and three signature charts into the new app's dashboard IA** — not to replace the dashboard with scrollytelling, and not to lose the new app's multi-map nav, Weights Workbench, or Decision Review (none of which the original has).

The data shapes line up well: the original's chain components read `step / name / investmentLevel / evidenceLevel / valueIfWeStopHere / isGap / keyEvidence / investmentNotes / source`, and the new app's `Claim` type already carries every one of those (plus `whoBenefits`, `keyBottleneck`, `aiChangesThis`). Porting is realistic, not a rewrite.

---

## KEEP — port these (high value)

### 1. The editorial design system (the single biggest visual win)
From [`globals.css`](https://github.com/dsendor/ai-impact-gap-map/blob/main/src/app/globals.css) and [`layout.tsx`](https://github.com/dsendor/ai-impact-gap-map/blob/main/src/app/layout.tsx):

- **Warm-dark palette** — `--background:#141210`, `--foreground:#E8E4DE`, rust accent `--accent:#C7402D`, gold `--accent-secondary:#D4900A`, green `--positive:#2D8B5F`. Replaces the new app's cold slate/blue.
- **Three-font system via `next/font/google`** — Instrument Serif (display/italic), DM Sans (body), JetBrains Mono (labels, numbers, step badges). The mono-for-data convention is what makes it read as "instrument," not "webapp."
- **Texture + chrome** — the fixed fractal-noise body overlay (`opacity 0.015`), custom thin scrollbar, `.ruled-line` section separators (accent left-segment), and the `.section-number` / `.narrative-bridge` editorial accents.
- **Semantic color maps** ([`constants.ts`](https://github.com/dsendor/ai-impact-gap-map/blob/main/src/lib/constants.ts)) — `DOMAIN_COLORS`, `TYPE_COLORS`, `INVESTMENT_COLORS`, `EVIDENCE_COLORS`, `IMPACT_COLORS`, and `EVIDENCE_SIZE` (Strong 16px → None 4px dot sizing). These are the shared vocabulary every chart below relies on.

**Why keep:** it's the cheapest, highest-impact change — a token + font swap reskins the entire new app. Low risk (pure CSS/theme), no data dependency.

### 2. The causal-chain visual with the "break point" — *this is the "causal DAG" David meant*
From [`FeaturedChainStory.tsx`](https://github.com/dsendor/ai-impact-gap-map/blob/main/src/components/FeaturedChainStory.tsx), [`CausalChainViz.tsx`](https://github.com/dsendor/ai-impact-gap-map/blob/main/src/components/CausalChainViz.tsx), [`CAChainViz.tsx`](https://github.com/dsendor/ai-impact-gap-map/blob/main/src/components/CAChainViz.tsx):

- **Horizontal step cards on desktop, vertical on mobile**, connected by **SVG arrows** — clean reading order, no graph-layout engine, no zig-zag. (This is what makes the new app's ReactFlow widget look "pretty terrible" by comparison.)
- **Auto-detected break point** — the component finds the biggest **investment drop** between consecutive steps and renders a **dashed line + lightning-bolt ⚡** there, with everything downstream styled as "past the break" (dashed accent connectors). This is the narrative payload: *"the technology works; the chain breaks before it reaches people."*
- **Step badges** — mono step-number circle colored by investment level, **dashed border when the step is a gap**; investment + evidence labels in mono; "Value if stop" line.
- **framer-motion** entrance (staggered fade/slide), expandable per-step detail (key evidence, investment notes, source link), a **break-annotation callout**, and an **"Investable Insight"** callout box.

**Why keep:** David pointed straight at this. It directly replaces the planned `ChainFlow` (Task 5) and is strictly better than my vertical-stepper sketch — same linear-chain premise, but with the break-point storytelling and the polished arrow/badge treatment already built. It also satisfies David review feedback #4/#5 cleanly (the per-step "value/harm if we stop here" already lives on each card).

### 3. The opportunity-zone scatter
From [`ChainScatterPlot.tsx`](https://github.com/dsendor/ai-impact-gap-map/blob/main/src/components/ChainScatterPlot.tsx) (`@visx`):

- Investment (x) × Impact (y), with a dashed **"OPPORTUNITY ZONE"** rectangle in the top-left (high impact, low investment) — the funder's-eye headline.
- **Dot size = evidence strength**, **fill = domain**, **stroke = type** (Benefit/Harm/Mitigation); **Summary ↔ Steps toggle**; in step mode, **Catmull-Rom chain links** connect a ToC's steps and highlight on hover; fixed-position tooltip; full domain/type/evidence legend.

**Why keep:** the new app already has an `OpportunityScatter`, but it's plainer. This is a drop-in upgrade that makes the single most important funder view (impact vs investment) legible and on-brand. Keeps the new app's data; just a richer renderer.

### 4. Editorial accent components (selective)
- **Section numbers** (`.section-number`), **narrative bridges** (italic serif transitions), the **break-annotation** and **Investable-Insight** callouts — use these as accents on ToC detail pages and map intros to carry the editorial voice without converting the whole app to scrollytelling.

## KEEP — optional (nice-to-have)

### 5. Sankey: investment → impact flow
From [`SankeyDiagram.tsx`](https://github.com/dsendor/ai-impact-gap-map/blob/main/src/components/SankeyDiagram.tsx) (`d3-sankey`): flows from the four investment levels to the four impact scales, counting steps (or ToCs). A strong map-level "where does the money vs. the impact sit" overview. Adds two deps (`d3-sankey`, `@types/d3-sankey`); ship only if it earns its place on a map page.

### 6. The narrative landing's *framing*, not its structure
The opener — *"$300 billion flows into AI every year. What impact is it actually having?"* → *"In 100% of them, the chain breaks before it reaches the people who need it most"* → two case-study chains → grid → scatter → reference table — is excellent **copy and sequencing**. Borrow the framing for the AI Impact Gap Map's intro band; do **not** replace the dashboard home with a single scroll narrative (David liked only *some* of the visuals, and the new app must surface three maps + workbench + review).

---

## PRESERVE — keep the original experiences (David, 2026-06-13)

David: *"preserve the original narrative gap map and CA version… but then add the new version as well."* So these are **kept and coexist** with the new platform in one app (David-review plan **Task 5D**), not left behind:

| Element | Lands as |
|---|---|
| **Narrative scrollytelling homepage** (`src/app/page.tsx`, `NarrativeLanding`, the "$300B…/the chain breaks" sequence) | Preserved at `/` (the public front door); the new dashboard moves to `/explore`. |
| **California policy page + components** (`src/app/california/page.tsx`, `CAHeroSection`, `CAGapTypeTable`, `CAPolicyCard`, `CACalloutBox`, `CADualChainViz`, `BreakdownPattern`) | Preserved at `/california`. (Distinct from the new dashboard's geography filter — different audience: policymaker narrative vs analyst view.) |
| **`data.json` / `california.json`** | Kept verbatim so the preserved pages render exactly as before (the new platform uses `gapmap.json` separately). |

## LEAVE — do not port

| Element | Why leave it |
|---|---|
| **Notion export pipeline** (`scripts/export-data.js`, `@notionhq/client`) | New platform's system of record is SQLite → `engine/export.mjs`. The original's Notion pull is obsolete here. |
| **Cloudflare/OpenNext deploy config** (`wrangler.jsonc`, `open-next.config.ts`, `opennextjs-cloudflare`) | Target is Vercel — confirmed. Drop on migration. |

---

## Per-component verdict (original `src/components/`)

| Component | Verdict | Lands as |
|---|---|---|
| `FeaturedChainStory` / `CausalChainViz` / `CAChainViz` | **PORT** | Task 5 — new `CausalChain` replacing `DagExplorer`/`ChainFlow` |
| `ChainScatterPlot` | **PORT** | Task 5C — upgrade `OpportunityScatter` |
| `globals.css` + `constants.ts` + fonts | **PORT** | Task 5B — design system |
| `SankeyDiagram` | **OPTIONAL** | Task 5C (stretch) |
| `NarrativeLanding` / `FeaturedChainStory` framing | **BORROW COPY** | AI Impact map intro band (Task 6) |
| `TocCard` / `TocCardGrid` / `TocDetailPanel` | **REFERENCE** | Style cues only; new app has its own card/table primitives |
| `DomainDeepDive` / `DomainSummary` / `BreakdownPattern` | **REFERENCE** | Optional later; not in scope |
| `FilterBar` / `ComparisonMode` | **REFERENCE** | `ComparisonMode` informs `/compare`; `CADualChainViz` too |
| `CAHeroSection` / `CAGapTypeTable` / `CAPolicyCard` / `CACalloutBox` / `CADualChainViz` | **LEAVE** | California-specific |

---

## New dependencies the port introduces
`framer-motion` (chain animations), `@visx/{axis,grid,group,responsive,scale,shape,tooltip}` + `d3-shape` (scatter), and optionally `d3-sankey` + `@types/d3-sankey`. Fonts come from `next/font/google` (Instrument Serif, DM Sans, JetBrains Mono) — no `@fontsource` package needed. All are React 19 / Next 16 compatible (the original runs them on the same majors).
