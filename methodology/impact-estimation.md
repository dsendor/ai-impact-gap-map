# Impact Estimation — Ground-Up DALY Model

## Purpose

For non-science Benefit and Mitigation theories of change, a ground-up DALY
estimate replaces the categorical `impact_scale` bucket whenever the analyst has
populated all five required `impact_models` factors for a ToC.  Science ToCs use
`discovery_significance` instead and are **exempt** from this lens.

## Formula

```
impact_DALYs_per_year =
    addressable_population
    × baseline_burden_rate
    × ai_attributable_fraction
    × adoption_fraction
    × dalys_per_event
```

Each factor is stored as a low/central/high range and sampled from a triangular
distribution in the Monte Carlo.  The result is a signed range of DALYs averted
(Benefit) or incurred (Harm) per year.

## Factors

| Factor | Unit | Definition | Example source class |
|---|---|---|---|
| `addressable_population` | people | Size of the at-risk or target population reachable by this intervention | GBD country estimates, census, IHME |
| `baseline_burden_rate` | events / person / year | Annual incidence or prevalence rate without the AI intervention | GBD, WHO, national surveillance |
| `ai_attributable_fraction` | fraction 0–1 | Share of baseline burden that AI can plausibly reach or affect | RCTs, observational studies, expert elicitation |
| `adoption_fraction` | fraction 0–1 | Fraction of the addressable population that will actually use the AI tool under realistic uptake | Deployment studies, market-penetration analogues |
| `dalys_per_event` | DALYs / event | GBD/IHME disability-adjusted life-years lost or averted per event (death, episode, case) | GBD disease burden tables |

All five factors are **required** for the ground-up estimate.  If any factor is
missing, the aggregation engine falls back to the categorical `impact_scale` bucket.

## Mitigation modifier

For **Mitigation** ToCs, an optional sixth factor `avertable_fraction` (0–1)
multiplies the result — representing how much of the harm this mitigation can
actually prevent.  When absent, the engine uses the default type-sign weight
(`type.Mitigation = 0.5` in the Weights Workbench).

## DALY convention

`dalys_per_event` follows the GBD/IHME convention: one DALY = one year of healthy
life lost.  The expected-impact index displayed in the app is in DALYs averted per
year (Benefit) or DALYs incurred per year (Harm).

For the legacy **people-equivalent** cards (which show "people-equivalent" units),
a conversion constant is stored in the Weights Workbench as
`unit-conversion / daly_to_people_equiv`.  The default is `1 DALY ≈ 1/33
statistical life-years` (assuming ~33 years average remaining life), so
`people-equiv = DALYs × (1/33)`.  This parameter can be tuned.

## Low / central / high sourcing

Every factor must carry a low, central, and high value before the ground-up
estimate is used.  Preferred sourcing hierarchy:

1. Published meta-analyses or GBD estimates (systematic)
2. Single RCT or large observational study with explicit CI
3. Expert elicitation with documented reasoning (lowest confidence)

Rationale and source citation are stored per factor in `impact_models.rationale`
and `impact_models.source`.

## Fallback rule

The categorical `impact_scale` bucket (Transformational / Large / Moderate / Small)
is the **fallback only when no `impact_models` rows with all 5 required factors
exist** for a ToC.  Never show both estimates simultaneously — the ground-up
estimate supersedes the bucket when present.

## Cross-references

- [[transferability]] — transferability discounts still apply at the step level;
  the ground-up model estimates potential impact, not adjusted-for-transferability impact.
- [[scoring-rubric]] — the categorical buckets this model supersedes.
