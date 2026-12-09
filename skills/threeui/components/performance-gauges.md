# Performance Gauges

**Category:** CSS · **Import:** `PerformanceGauges` · **Catalogue route:** `/css/performance-gauges` (live at https://threeui.com/css/performance-gauges)

Four layered CSS instruments — tachometer, speedometer, turbo boost, and EV power — each isolated to one full-bleed dial with polar tick geometry, scale bands, and a self-testing needle sweep.

Preview screenshot: `../previews/performance-gauges.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { PerformanceGauges } from "@designcodeio/threeui/components/PerformanceGauges";
import "@designcodeio/threeui/style.css";

<PerformanceGauges />
```

## How it works

- **Runtime:** DOM + CSS
- **Interaction:** Self-test needle sweep, settle, and idle flutter with a counting readout + optional final-frame palette
- **Render passes:** 4 layered CSS gauge compositions, one per variant
- **Assets:** No owned binary assets

## Variants (4)

| Variant | How to get it | What it is |
|---|---|---|
| Tachometer (`tachometer`) | props `{"variant":"tachometer"}` | Orange sunburst dial reading 0–7000 r/min with a redline band, a machined oil-temperature sub-dial, and a counterweighted red needle. |
| Speedometer (`speedometer`) | props `{"variant":"speedometer"}` | 0–160 km/h scale whose travelled arc fills behind the needle, with a peak-hold marker, counting digital readout, and rolling odometer. |
| Turbo Boost (`boost`) | props `{"variant":"boost"}` | Navy −1.0 to 1.5 bar dial that separates the vacuum half from the pressure half and flags the wastegate threshold with a pulsing overboost lamp. |
| EV Power (`power`) | props `{"variant":"power"}` | Regeneration-to-power scale that fills its track from zero, with a green charge segment, kilowatt readout, and battery state-of-charge bar. |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `hue` | Hue | -180 to 180 (step 1) | `0` |
| `saturation` | Saturation | 0 to 2 (step 0.01) | `1` |
| `brightness` | Brightness | 0.35 to 1.65 (step 0.01) | `1` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `source` | fixed | Exact Neuform HTML |
| `focus` | host | Effect-only sandbox |
| `palette` | optional | Final-frame grade |
| `assets` | fixed | No owned binary assets |

## Source files (in the ThreeUI repo)

- `src/shaders/neuform-isolated/sources/performance-gauges.html`
- `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`

**Tags:** css, dom, ui, gauges, dashboard, diagnostics, needles, instruments, telemetry, animated, variants, tachometer, speedometer, boost, ev, skeuomorphic
