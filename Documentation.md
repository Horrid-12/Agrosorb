# AGROSORB
## A Smart Chemical Trap for Pesticide Runoff
### Scientific and Technical Project Documentation

> This Markdown file is the source of truth. `Documentation.pdf` is a snapshot and may lag behind it.

**Project Domain:** Environmental Engineering, Chemistry, Computer Science and Simulation Technology  
**Project Type:** Interactive 2.5D–3D Environmental Simulator with a Physical Demonstration Model  
**Core Concept:** Agricultural Runoff Treatment Through Physical Filtration and Chemical Adsorption

---

# 1. Abstract

AgroSorb is an educational environmental engineering project designed to demonstrate the treatment of agricultural runoff containing a generic dissolved model contaminant through physical filtration and adsorption.

Rainfall can carry pesticides, soil particles and other agricultural pollutants from farmland into nearby rivers, ponds and other water bodies, potentially damaging aquatic ecosystems and reducing water quality.

AgroSorb explores a treatment approach using gravel, sand and activated carbon.

The project combines a miniature physical filtration model with an interactive 2.5D–3D browser-based simulator. The simulator allows users to explore agricultural environments, generate virtual runoff, configure filtration layers, simulate treatment processes and analyze water-quality changes.

The system demonstrates the scientific principles of filtration, adsorption and environmental water-quality assessment through interactive visualization and mathematical modelling.

# 2. Introduction

Agriculture plays an essential role in food production. However, the excessive or inappropriate use of pesticides and other agricultural chemicals can contribute to environmental pollution.

During rainfall, water flows over agricultural surfaces and transports soil particles, pesticide residues and other pollutants into nearby water bodies.

This process is known as agricultural runoff.

AgroSorb investigates how filtration and adsorption can help reduce selected contaminants before runoff reaches natural water systems.

The project integrates environmental chemistry, water-treatment engineering and interactive digital technology.

# 3. Problem Statement

Agricultural runoff is a significant pathway through which pollutants can enter freshwater ecosystems.

Conventional filtration methods can remove suspended particles, but dissolved chemical contaminants may require additional treatment processes.

The project investigates the use of a combined filtration system consisting of gravel, sand and activated carbon.

It also explores how a digital simulator can demonstrate treatment processes and compare different filtration configurations.

# 4. Project Objectives

1. Understand the formation and environmental effects of agricultural runoff.
2. Study physical filtration and chemical adsorption.
3. Demonstrate particle removal using sand and gravel.
4. Investigate activated carbon as an adsorption medium.
5. Develop an interactive 3D agricultural runoff simulator.
6. Model the effects of filter configuration, flow rate and contact time.
7. Compare initial and treated water-quality parameters.
8. Visualize treatment performance through data analysis and graphical representation.

# 5. Scientific Principles

## 5.1 Agricultural Runoff

Agricultural runoff occurs when rainfall or irrigation water flows across farmland and carries pollutants into surrounding environments.

Potential pollutants include:

- Soil and sediment.
- Pesticide residues.
- Fertilizer compounds.
- Other dissolved and suspended substances.

The amount of runoff depends on rainfall intensity, soil characteristics, land slope, vegetation and water infiltration.

## 5.2 Physical Filtration

Physical filtration separates suspended particles from water using porous filter materials.

AgroSorb uses two primary physical filtration materials.

**Gravel:**
- Provides coarse filtration.
- Retains larger suspended particles.
- Supports the filter bed.

**Sand:**
- Helps capture finer suspended particles.
- Reduces turbidity.
- Provides additional filtration through the porous filter bed.

## 5.3 Chemical Adsorption

Adsorption is a surface phenomenon in which molecules from a liquid or gas attach to the surface of a solid material.

Activated carbon is commonly used in water treatment because of its highly porous structure and large internal surface area.

It can adsorb various dissolved organic substances, including certain pesticide compounds.

Its effectiveness depends on:

- Contaminant characteristics.
- Activated carbon properties.
- Carbon quantity.
- Contact time.
- Water flow rate.
- Competing substances in the water.

Adsorption does not guarantee the removal of every pesticide.

## 5.4 Difference Between Adsorption and Absorption

**Adsorption:** Molecules accumulate on the surface of a material.

**Absorption:** A substance enters and is distributed within another material.

AgroSorb primarily demonstrates adsorption through activated carbon.

# 6. System Architecture

AgroSorb consists of two connected project components.

## 6.1 Physical Filtration Model

The miniature physical model represents the water-treatment process using:

- A water inlet.
- A filtration column.
- Gravel filtration layer.
- Sand filtration layer.
- Activated carbon layer.
- Treated-water collection container.

The model demonstrates the physical arrangement and operation of the treatment system.

## 6.2 Digital Simulation System

The website provides an interactive representation of the agricultural environment and treatment process.

The simulation UI exposes six panels:

1. Scenario — pollution scenario and chemistry.
2. Filter — media stack configuration.
3. Inspect — live filtration-station cross-section.
4. Results — water-quality dashboard.
5. Lab — Experiment Lab: challenges, saved runs and cross-configuration comparison.
6. Learn — Learning Center with expandable science topics.

The filtration engine and water-quality metrics are internal subsystems, not separate UI modules. The simulator uses mathematical assumptions to model treatment behaviour. It is not directly connected to physical sensors in the current project configuration.

# 7. Working Principle

Conceptually the treatment chain has six stages. In the app, runtime phases are idle → raining → runoff → complete; filling, filtering and draining animate treatment while water quality is recalculated once per active bed when the run is applied.

**Stage 1: Rainfall Generation**

The simulator renders rainfall over a virtual agricultural landscape.

In automatic chemistry mode, rainfall intensity re-derives influent turbidity, nutrients and model contaminant from the selected pollution scenario. Hydraulic flow rate is selected separately.

**Stage 2: Runoff Generation**

Water flows over agricultural soil and carries simulated suspended particles and dissolved contaminants.

**Stage 3: Water Collection**

Runoff is directed into a collection channel and then towards the filtration station.

**Stage 4: Physical Filtration**

One ordered per-bed calculation attenuates turbidity. Sand dominates this effect, though gravel and activated carbon also have small turbidity coefficients.

**Stage 5: Adsorption**

The same calculation applies pseudo-first-order adsorption. Activated carbon dominates, but sand and gravel have smaller coefficients; upstream turbidity fouls downstream adsorption, so layer order matters.

**Stage 6: Treatment Analysis**

The system calculates turbidity, model contaminant, nitrate, phosphate and pH, mixes in any hydraulic bypass, and displays before/after comparisons, removals and efficiency.

# 8. Filtration Materials and Their Functions

| Material | Scientific Function |
|---|---|
| Gravel | Coarse particle retention |
| Sand | Fine suspended-particle filtration |
| Activated carbon | Adsorption of suitable dissolved substances |

The filtration layers can be rearranged in the digital simulator to investigate how configuration changes influence the modelled treatment process.

# 9. Mathematical Simulation Model

The digital simulator uses mathematical relationships to estimate treatment outcomes.

Numeric outputs are deterministic: identical initial conditions and filter configurations produce identical values. Run IDs and timestamps are generated by the caller, outside the calculation.

## 9.1 Contaminant Concentration

Let:

- C₀ = initial model-contaminant concentration.
- Cᵢ = concentration after bed i.
- dᵢ = bed depth in cm.
- t = relative contact-time factor.

The per-bed concentration model is:

Cᵢ = Cᵢ₋₁ × exp(−k_ads × m × condition × dᵢ × t)

The fouling multiplier m depends on turbidity reaching the bed relative to the inlet, so layer order matters:

m = 1 − 0.4 × min(1, T_entering / T_inlet)

Bed condition also scales adsorption, so exhausted media capture less even when the inflow is unchanged. After all beds, a hydraulic-bypass fraction of raw influent is mixed back in and a 2 % refractory residual is enforced.

The removal efficiency is:

Removal Efficiency (%) = ((C₀ − C_final) / C₀) × 100

It depends on bed depth, order, condition, flow, fouling and bypass. The contaminant is one fixed generic model compound; there is no per-pesticide parameter, so the value is not a universal constant.

## 9.2 Turbidity Reduction

Turbidity represents the cloudiness of water caused by suspended particles.

Turbidity itself decays through each bed as Tᵢ = Tᵢ₋₁ × exp(−k_turb,eff × dᵢ), where the effective coefficient falls for exhausted or clogged media:

k_turb,eff = k_turb × (0.4 + 0.6 × condition) × max(0.55, 1 − 0.2 × upstream loading)

After the beds, hydraulic bypass mixes untreated turbidity back in.

Turbidity reduction can be calculated separately:

Turbidity Reduction (%) = ((T₀ − T₁) / T₀) × 100

Where:

- T₀ = Initial turbidity.
- T₁ = Final turbidity.

Turbidity reduction does not directly indicate model-contaminant removal.

## 9.3 Flow Rate

Flow rate represents the volume of water passing through the filtration system per unit time:

Q = V / t

The app does not calculate Q from volume and time; the user sets flow anywhere from 1 to 8 L/min in 0.5 L/min steps (quick presets: 1, 2, 4 and 6 L/min, and scenarios start at 3, 4 or 6 L/min). Higher flow rates shorten contact time. Above the 4 L/min design rate, the model bypasses a growing share of the influent around the media, so removal can drop sharply:

bypass = min(0.45, 0.11 × (Q − 4))

Within the 8 L/min UI maximum the bypass reaches 44 %.

## 9.4 Contact Time

Contact time represents how long water interacts with the filtration medium. The engine uses a relative factor, not seconds:

t = 1.6 × (total active bed depth in cm) / max(flow rate, 0.1)

Disabled beds are excluded from the depth sum. Higher flow lowers t and therefore adsorption.

## 9.5 pH

pH measures the acidity or alkalinity of water: pH = −log₁₀[H⁺].

The app does not compute pH from [H⁺]. pH is an influent input, nudged toward neutral by each bed in proportion to its depth and pH factor. It is modelled independently of turbidity and model-contaminant concentration.

# 10. Digital Simulator Architecture

The AgroSorb website is designed as an interactive 2.5D–3D environmental simulation game.

## 10.1 Agricultural Environment

The virtual environment includes:

- Farmland.
- Crop fields.
- Soil terrain.
- Water channels.
- Nearby river systems.
- Rainfall effects.
- Filtration station.
- Treated-water collection area.

Desktop WebGL uses an orbitable perspective camera; small screens and WebGL failures use the 2D schematic fallback.

## 10.2 Weather and Runoff Controls

Users can adjust rainfall intensity, soil-erosion intensity, time of day, flow rate, media condition and the influent chemistry (turbidity, model contaminant, nitrate, phosphate, pH).

The simulator visualizes:

- Rainfall particles.
- Water accumulation.
- Runoff generation.
- Water movement through channels.
- Water entering the filtration station.

## 10.3 Filter Configuration Interface

Users can interact with the filtration station and configure different filter arrangements.

Available materials:

- Gravel.
- Sand.
- Activated carbon.

Configuration uses bed depth (cm), layer order, enabled/bypass state, per-bed condition and flow rate. There is no mass-quantity input.

The 3D filter updates visually whenever the user changes its configuration.

## 10.4 Simulation Engine

The simulation engine processes:

- Initial water-quality conditions.
- Filter configuration.
- Bed depths and media condition.
- Flow rate.
- Contact time.
- Estimated treatment performance.

The calculation engine remains separate from the 3D rendering and user-interface code.

## 10.5 Results Dashboard

The dashboard displays:

- Initial and final turbidity, model contaminant, nitrate, phosphate and pH.
- Removal percentages for turbidity, model contaminant, nitrate and phosphate.
- Overall efficiency (mean of turbidity and model-contaminant removal).
- Filter configuration, contact time, flow rate, filter loading, hydraulic load and overflow warning.
- Per-layer remaining turbidity/contaminant, solids-loading and adsorption-saturation meters.
- Run history, capped at 12, with a notice that all values are simulated.

Material cost in teaching credits is computed and stored with saved experiments and shown in the Experiment Lab. Charts compare parameters before and after treatment within one run; the Lab's Compare tab compares up to six saved runs.

Named saved experiments (capped at 30) are persisted with their configuration, cost and challenge evaluation.

# 11. Software and Technologies

| Technology | Technical Role |
|---|---|
| React | Component-based user interface |
| TypeScript | Type-safe application development |
| Vite | Development and build tooling |
| Three.js | 3D graphics rendering |
| React Three Fiber | React integration with Three.js |
| Drei | 3D scene utilities |
| Tailwind CSS | Interface styling |
| Framer Motion | Interface animation |
| Zustand | Global simulation state |
| Recharts | Data visualization |
| Lucide React | Icon set used across the HUD and menus |
| Zustand `persist` | Partialized settings, scenario/mode, 12-run history and 30 saved experiments in browser storage |

The application is designed to operate in a browser without requiring physical sensor integration.

# 12. Experimental Methodology

The physical model can be used to investigate the filtration process through controlled experiments.

Three physical configurations are proposed. The digital app exposes five pollution scenarios plus Free Mode, and an Experiment Lab with three challenge scenarios and saved-run comparison.

**Experiment A: Control (physical only)**

Water passes through no filter. Digital runs require at least one active bed.

Purpose: Establish initial water-quality conditions.

**Experiment B: Physical Filtration**

Water passes through sand and gravel.

Purpose: Investigate suspended-particle removal.

**Experiment C: Combined Filtration and Adsorption**

Water passes through gravel, sand and activated carbon.

Purpose: Investigate the combined effects of physical filtration and adsorption.

Each configuration should be tested using consistent initial conditions and repeated trials.

Measurements should include turbidity and pH where suitable equipment is available.

A suitable analytical method is required to determine the concentration of a specific dissolved model contaminant.

Food-grade colorant can be used for a visual adsorption demonstration, but its removal cannot establish pesticide-removal efficiency.

# 13. Scientific Data Analysis

For physical experiments, results should be presented using:

- Initial and final measurement tables.
- Average values from repeated trials.
- Percentage reduction calculations.
- Graphical comparisons.
- Filter configuration comparisons.
- Observations and limitations.

The current app stores only simulated runs and labels them as model outputs. Recording measured experimental data and averaging repeated trials remain future analysis steps.

The simulator's predictions should be labelled as model outputs rather than experimentally verified treatment results.

# 14. Environmental Significance

AgroSorb relates to three United Nations Sustainable Development Goals.

**SDG 6: Clean Water and Sanitation**

Promotes awareness of water pollution prevention and freshwater protection.

**SDG 12: Responsible Consumption and Production**

Encourages responsible agricultural chemical use and pollution prevention.

**SDG 15: Life on Land**

Promotes awareness of ecosystem protection and the environmental consequences of agricultural pollution.

# 15. Technical Limitations

1. The digital simulation uses simplified mathematical assumptions.
2. Actual pesticide removal depends on the chemical properties of individual pesticides.
3. Turbidity sensors cannot directly detect dissolved pesticide molecules.
4. pH measurements do not establish pesticide concentration.
5. Food coloring is not a scientifically equivalent substitute for all pesticides.
6. The miniature physical model cannot establish full-scale treatment performance.
7. Actual pesticide-removal claims require appropriate laboratory analysis.

# 16. Future Technical Improvements

Potential extensions include:

- Integration of ESP32-based water-quality monitoring.
- Automated turbidity and pH measurement.
- Calibration of adsorption coefficients against measured data.
- Compound-specific pesticide testing.
- Higher-fidelity hydraulics beyond the current bypass rule.
- Investigation of different activated carbon materials.
- Real-time comparison between physical experiments and virtual simulations.
- Development of larger agricultural drainage treatment systems.

# 17. Conclusion

AgroSorb combines environmental chemistry, water-treatment engineering and interactive simulation technology to investigate the treatment of agricultural runoff.

Through physical filtration, activated carbon adsorption and digital modelling, the project demonstrates how different treatment stages can influence water quality.

The interactive simulator makes the scientific processes easier to explore, while the miniature physical model provides a tangible demonstration of the filtration concept.

AgroSorb ultimately aims to promote scientific understanding, environmental awareness and responsible water management.

**AGROSORB: Cleaner Water, Healthier Soil, Sustainable Farming.**

---

# Appendix A. Model Reference

All values are defined in `src/simulation/models/constants.ts` unless noted, and are illustrative teaching parameters — not calibrated laboratory constants.

## A.1 Media coefficients (per cm of bed depth)

| Material | Turbidity k | Adsorption k | Nitrate k | Phosphate k | pH factor |
|---|---|---|---|---|---|
| Gravel | 0.055 | 0.015 | 0.002 | 0.015 | 0.02 |
| Sand | 0.14 | 0.05 | 0.004 | 0.035 | 0.05 |
| Activated carbon | 0.035 | 0.24 | 0.01 | 0.05 | 0.08 |

Nutrient attenuation uses the same contact-time factor with a condition multiplier: `C_out = C_in × exp(−k × (0.25 + 0.75 × condition) × d × t)`.

## A.2 Column and flow limits

| Setting | Value |
|---|---|
| Maximum layers | 6 |
| Bed thickness | 0.5–8 cm (default 3 cm) |
| Total active depth | ≤ 24 cm |
| Flow rate | 1–8 L/min in 0.5 steps (quick presets 1, 2, 4, 6) |
| Default / design flow | 2 / 4 L/min |
| Contact-time scale | 1.6 |
| Media condition range | 0.05–1 (warn below 0.45) |

## A.3 Capacity, fouling and bypass

| Parameter | Value |
|---|---|
| Aqueous fouling coefficient | 0.4 |
| Refractory contaminant residual | 2 % of inlet |
| Bypass per L/min above design | 11 % |
| Maximum bypass fraction | 45 % (44 % at the 8 L/min UI maximum) |
| Solids capacity (gravel / sand / carbon) | 55 / 42 / 50 (NTU·L/min per cm) |
| Adsorption capacity (gravel / sand / carbon) | 8 / 18 / 120 (mg/L·L/min per cm) |
| Material cost (gravel / sand / carbon) | 2 / 3 / 8 credits per cm (`calculations/metrics.ts`) |

## A.4 Environment and animation

| Setting | Value |
|---|---|
| Default rainfall intensity | 0.5 |
| Runoff visibility threshold | 0.65 |
| Fallback influent | 85 NTU · 12 mg/L · nitrate 6 · phosphate 2.4 · pH 6.4 |
| Treatment stages | filling 2.4 s → filtering 3.6 s → draining 2.8 s (visualization only) |

## A.5 Verifying the model

`npm run check` runs the browser-free checks in `scripts/`: engine invariants (determinism, layer order, flow and bypass), challenge objectives against actual outputs, and store transitions.
