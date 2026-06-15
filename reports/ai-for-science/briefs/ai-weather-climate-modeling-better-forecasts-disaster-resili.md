# Funder brief — AI Weather & Climate Modeling → Better Forecasts → Disaster Resilience

*AI for Science · Scientific Research · Benefit · status: investment-ready*

**Chain-success probability:** 4% (P10–P90: 2%–7%)
**Expected impact:** 16.0M people-equivalent/yr (6.4M – 34.8M)
**Impact scale:** Transformational (achievable: Large)
**Weakest link:** None · **Primary gap:** Needs Capital

## The chain

This chain claims AI weather models (GraphCast, GenCast, Aurora, FourCastNet, Pangu-Weather) produce faster, cheaper, and more skilful forecasts — especially of extreme events — that translate into earlier warnings, fewer deaths, and less damage. Evidence is strongest at the front: peer-reviewed Science/Nature results show GraphCast beats ECMWF HRES on 90% of targets and GenCast beats the ECMWF ensemble on 97% of targets, and ECMWF operationalised its own AIFS in Feb 2025. The chain weakens sharply at the tails: AI models systematically underpredict tropical-cyclone intensity and 'gray-swan' extremes (PNAS 2025; Science Advances 2025), the exact events that drive disaster losses. It breaks hardest at the last mile — the forecast→warning→protective-action link is institutional, not technical (NHESS 2026 Luxembourg flood; 2026 Southern Africa floods), and attributing lives saved to AI rather than to existing NWP or to warning-system governance is unproven.

## Steps

| Step | Claim | Evidence | Value if we stop here | AI changes this? |
|---|---|---|---|---|
| 1 | AI weather models (GraphCast, GenCast, Aurora, FourCastNet, Pangu-Weather) produce medium-range deterministic and ensemble forecasts that match or exceed the best physics-based numerical weather prediction (NWP) systems, at orders-of-magnitude lower compute and energy cost. | Strong | Large (National meteorological services (especially smaller/poorer ones without supercomputers) and forecast-dependent sectors globally (aviation, shipping, agriculture, energy). Not yet the uncovered Global-South populations the ToC ultimately targets.) | Yes |
| 2 | These AI forecasts improve prediction of high-impact extreme events (tropical-cyclone tracks, atmospheric rivers, heatwaves), giving earlier and more skilful signals of the hazards that actually cause disasters. | Moderate | Large (Cyclone- and flood-exposed populations in the Global South (Bay of Bengal, Philippines, Mozambique, Caribbean SIDS) and disaster-management agencies that act on track forecasts -- but the benefit is realized for track/lead-time, not for the peak-intensity tails where AI underperforms.) | Partially |
| 3 | Operational meteorological agencies adopt these AI forecasts and integrate them into their warning workflows, so the improved skill reaches the institutions that issue public warnings. | Moderate | Large (Populations served by met services that adopt AI forecasts (rich-country/East-Asian first). The adoption GAP falls on Global-South flood- and cyclone-exposed populations whose agencies lack compute, data pipelines, and staff to run/fine-tune these models.) | Partially |
| 4 | Improved, earlier forecasts are translated into timely public warnings that actually reach and are understood by exposed populations (the 'last mile' of dissemination). | Speculative | No Value (If solved: flood- and cyclone-exposed communities in the Global South (~2B, LDCs + SIDS) currently outside warning coverage. If not solved: no benefit accrues regardless of forecast quality -- this is where the chain breaks.) | No |
| 5 | Timely, acted-on warnings reduce disaster mortality and economic damage — delivering measurable disaster resilience — with the incremental gain attributable to AI-improved forecasts. | None | Transformational (Hazard-exposed populations worldwide -- especially Global-South flood- and cyclone-exposed communities -- through fewer deaths and reduced loss, delivered by the warning SYSTEM as a whole. The AI-SPECIFIC marginal beneficiary is unidentifiable: no evaluation isolates AI's contribution.) | No |

## The ask

The model layer is already over-funded by big tech and national met services; marginal skill gains are real but diminishing and concentrated on routine (not loss-driving tail) events -- funding another foundation model is low-leverage. The high-leverage, under-invested step is the last mile: warning dissemination (EW4All pillar 3) and response capacity (pillar 4), explicitly for the ~2B uncovered, predominantly Global-South flood- and cyclone-exposed populations, plus locally fine-tuned open models (Anemoi/Aurora) for African and SIDS met services. A ~$100M-$500M philanthropic/development-bank pool here -- where almost zero AI-native capital flows -- buys more avoided deaths per dollar than any additional global model, and it addresses the chain-negating institutional confounder rather than an evidence gap. A second, cheap action targets attribution: a quasi-experimental (event-based difference-in-differences) evaluation isolating whether AIFS adoption changes warning OUTCOMES, not skill metrics.

AI has effectively solved the cheap-accurate medium-range-forecast problem, but forecasts only save lives if they reach exposed people and trigger action. The binding constraint is the last-mile warning chain in the Global South -- institutional, AI-irrelevant, and badly under-funded -- and the AI-specific contribution to lives saved is unmeasured and near-unmeasurable. Fund last-mile dissemination, response capacity, locally-tuned open models for Global-South services, and one quasi-experimental outcome-attribution study -- not another frontier weather model.

## What the skeptical review found

> 1) The chain conflates a forecast-skill achievement with a resilience achievement. S1-S3 (AI -> cheap skilful forecasts -> agency adoption) are technical and real, but the deaths-and-damage outcome is set by the last mile (S4->S5), which is institutional and AI-irrelevant. Documented disasters (Luxembourg 2021 NHESS 2026; Southern Africa Jan-2026) had accurate forecasts that failed at the procedural warning step. Confounder C1 is chain-negating. 2) Step 5's AI-specific lives-saved claim is not Speculative but unmeasured-and-near-unmeasurable: the AI-vs-NWP counterfactual is not isolable in field outcomes, governance independently predicts the outcome, and AI's skill edge is weakest on the loss-driving tail events. Downgrade Speculative -> None. 3) AI's headline skill (Strong) is averaged over routine targets; on the extreme intensities and gray-swan storms that drive losses, AI underpredicts and physics models still win (PNAS 2025, Science Advances 2025). 4) ERA5/ECMWF training circularity means 'AI beats NWP' is really 'AI cheaply distills NWP' -- AI has not removed dependence on the physics observation/assimilation backbone. 5) The chain's transformational ambition (resilience for the ~2B uncovered, predominantly Global-South flood- and cyclone-exposed populations) lives entirely in the non-AI sub-system; the AI sub-chain terminates in value for already-served rich-country met services.

## Sources

- [Learning skilful medium-range global weather forecasting (GraphCast)](https://www.science.org/doi/10.1126/science.adi2336)
- [Probabilistic weather forecasting with machine learning (GenCast)](https://www.nature.com/articles/s41586-024-08252-9)
- [A foundation model for the Earth system (Aurora)](https://www.nature.com/articles/s41586-025-09005-y)
- [Can AI weather models predict out-of-distribution gray-swan tropical cyclones?](https://www.pnas.org/doi/10.1073/pnas.2420914122)
- [Numerical models outperform AI weather forecasts of record-breaking extremes](https://www.science.org/doi/10.1126/sciadv.aec1433)
- [ECMWF's AI forecasts become operational (AIFS)](https://www.ecmwf.int/en/about/media-centre/news/2025/ecmwfs-ai-forecasts-become-operational)
- [ECMWF's ensemble AI forecasts become operational](https://www.ecmwf.int/en/about/media-centre/news/2025/ecmwfs-ensemble-ai-forecasts-become-operational)
- [Anemoi: a European framework for operational AI in weather and climate](https://www.ecmwf.int/en/about/media-centre/aifs-blog/2026/anemoi-european-framework-ai)
- [Closing Africa's Early Warning Gap: AI Weather Forecasting for Disaster Prevention](https://arxiv.org/pdf/2602.17726)
- [Signals without action: a value chain analysis of Luxembourg's 2021 flood disaster](https://nhess.copernicus.org/articles/26/343/2026/)
- [Early warning systems reach new heights, but critical gaps jeopardize global progress (WMO EW4All status)](https://wmo.int/news/media-centre/early-warning-systems-reach-new-heights-critical-gaps-jeopardize-global-progress)
- [Early Warnings Save Lives and Livelihoods (WMO)](https://wmo.int/about-us/world-meteorological-day/wmd-2022/early-warnings-save-lives-and-livelihoods)
- [Political development predicts reduced human cost of flooding](https://www.nature.com/articles/s41467-025-65914-6)
