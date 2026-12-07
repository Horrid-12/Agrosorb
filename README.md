# AgroSorb

An interactive, game-themed **environmental engineering simulator**: treat agricultural
runoff through **physical filtration** and **activated carbon adsorption** inside a
low-poly 3D farm diorama.

> **Educational disclaimer** — every water-quality figure in AgroSorb is produced by a
> documented, deterministic educational model. Values are **simulated**, never laboratory
> measurements. The "contaminant" is a generic model compound, not a real pesticide.

## Quick start

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check + production build
npm run preview  # serve the production build
```

Model and transition checks (no browser needed):

```bash
npm run check                       # runs all three checks below
npx tsx scripts/check-engine.ts     # model invariants
npx tsx scripts/check-scenarios.ts  # challenge objectives still pass
npx tsx scripts/check-store.ts      # scenario switching, treatment sequence, bypass
```

Requires Node.js 18+ (`tsx` is a declared dev dependency). All checks are browser-free.

## Troubleshooting

- **Screenshot capture fails** — install the browser once: `npx playwright install chromium`.
- **Reset saved state** — the store persists to `localStorage` under `agrosorb-simulation` (version 2). In DevTools → Application → Local Storage delete that key, or run `localStorage.removeItem('agrosorb-simulation')` and reload. Nothing is sent off-device.
- **2D scene instead of 3D** — expected when WebGL is unavailable or the viewport is ≤820 px; the schematic fallback reads the same store.
- **Blank 3D viewport** — check the console for WebGL context errors; the error boundary falls back to the 2D schematic.
- **Checks fail after editing the model** — `npm run check` exercises determinism, storm coupling, layer order, flow effects and all challenge objectives.

## Screenshots

Captures from the current build; regenerate with `npm run screenshots`.

| Main menu | How It Works | Simulation (rain) | Filter configurator |
| :---: | :---: | :---: | :---: |
| <a href="screenshots/01-landing.png"><img src="screenshots/01-landing.png" width="240" alt="Main menu"></a> | <a href="screenshots/02-how-it-works.png"><img src="screenshots/02-how-it-works.png" width="240" alt="How It Works"></a> | <a href="screenshots/03-simulation-rain.png"><img src="screenshots/03-simulation-rain.png" width="240" alt="Simulation during rainfall"></a> | <a href="screenshots/04-filter-configurator.png"><img src="screenshots/04-filter-configurator.png" width="240" alt="Filter configurator"></a> |

| Results dashboard | Station inspection | Extreme Rainfall | Learning Center |
| :---: | :---: | :---: | :---: |
| <a href="screenshots/05-results-dashboard.png"><img src="screenshots/05-results-dashboard.png" width="240" alt="Results dashboard"></a> | <a href="screenshots/06-station-inspection.png"><img src="screenshots/06-station-inspection.png" width="240" alt="Station inspection"></a> | <a href="screenshots/07-extreme-rainfall.png"><img src="screenshots/07-extreme-rainfall.png" width="240" alt="Extreme Rainfall scenario"></a> | <a href="screenshots/08-learning-center.png"><img src="screenshots/08-learning-center.png" width="240" alt="Learning Center"></a> |

## Stack

React 18 · TypeScript · Vite · Three.js (React Three Fiber + drei) · Tailwind CSS v4 ·
Framer Motion · Zustand · Recharts · Lucide React

## Architecture
[![Architecture diagram for Agrosorb](https://gitdiagram.com/horrid-12/agrosorb/diagram.png)](https://gitdiagram.com/horrid-12/agrosorb?utm_source=readme&utm_medium=picture)
```
src/
  components/
    ui/            # game-style buttons, panels, badges, error boundary
    simulation/    # weather controls, filter configurator
    dashboard/     # results dashboard (Recharts)
    environment/   # procedural 3D terrain, crops, water, rain, station, scenery
    learn/         # learning center
    experiments/   # Experiment Lab: challenges, saved runs, comparison
    SceneFallback  # live 2D CSS diorama for small screens / no WebGL
  scenes/          # AgriculturalScene (lazy-loaded 3D experience)
  simulation/
    engine/        # pure, documented filtration model
    calculations/  # cost and metric helpers
    models/        # centralized, tunable constants
  stores/          # Zustand store (partialized persistence of settings & history)
  hooks/           # media queries, keyboard controls
  data/            # material, scenario and educational definitions
  pages/           # LandingPage, SimulationPage
  types/           # shared domain types
```

**Separation of concerns:** the simulation engine (`src/simulation`) is pure TypeScript —
no React, no Three.js. UI and rendering read state through the Zustand store only.

## Simulation model (summary)

- **Turbidity** — Beer–Lambert style exponential decay per bed, with an effective
  `k = k_material × (0.4 + 0.6 × condition) × max(0.55, clogFactor)`
- **Model contaminant** — pseudo-first-order adsorption:
  `C_out = C_in·e^(−k_ads·fouling·condition·d·t)`, followed by a 2 % refractory floor
- **Nutrients** — simplified exponential attenuation for phosphate and a deliberately
  weak attenuation for nitrate (real nitrate control needs biological or ion-exchange
  processes); removals are reported separately
- **pH** — influent input nudged toward neutral by each bed, proportional to depth
- **Contact time** — relative factor `t = 1.6 × active depth / max(flowRate, 0.1)`
- **Loading & saturation** — illustrative per-centimetre solids / adsorption capacity
- **Hydraulic overload** — flow above the 4 L/min design rate shortens contact time and
  bypasses up to 45 % of influent around the media
- Most coefficients live in `src/simulation/models/constants.ts`; condition/clog factors
  are in `filtrationEngine.ts` and cost coefficients in `calculations/metrics.ts`

## Environmental scenarios

Five selectable pollution scenarios change the simulated influent, the scene art
direction and the teaching focus:

| Scenario | Focus |
| --- | --- |
| Soil Erosion | Suspended sediment, turbidity, filter loading |
| Pesticide Runoff | Dissolved model contaminant (visual tracers only) and adsorption |
| Fertilizer Pollution | Nitrate / phosphate and receiving-water algal bloom |
| Mixed Contamination | Sediment + chemicals + nutrients together |
| Extreme Rainfall | Hydraulic overload, flooding and bypass |

Rainfall and erosion genuinely re-derive the influent while chemistry is in automatic
mode; manually editing a chemistry value switches to manual override. Selecting an
environmental scenario leaves any challenge mode.

The 3D scene responds to the same state: storm clouds, rain, wind-swayed crops, erosion
rills, turbidity-tinted water, runoff particles, rising water levels, overflow, algal
bloom and day/night lighting. Click the filtration station (or the **Inspect** tab) to
open a live cross-section with falling water, sediment accumulation, loading and
adsorption saturation. Coloured particles are visual tracers, not measurements or real
molecules.

## Keyboard shortcuts

| Key | Action |
| --- | ------ |
| `Space` | Toggle rainfall |
| `S` | Scenario & chemistry controls |
| `C` | Filter configurator |
| `I` | Filter inspection |
| `R` | Results dashboard |
| `E` | Experiment Lab |
| `Esc` | Close panel |

## Accessibility & fallbacks

- On the simulation page, WebGL failure or a ≤820px viewport switches to a **2D
  schematic fallback** (CSS diorama, live from the store); the landing page keeps its
  3D backdrop behind an error boundary. The fallback uses no static image; the images
  linked above are documentation captures.
- All controls are keyboard-reachable with visible focus states; 3D interactions are
  duplicated in the HUD.
