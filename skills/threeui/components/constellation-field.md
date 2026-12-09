# Constellation Field

**Category:** Backgrounds · **Import:** `ConstellationField` · **Catalogue route:** `/backgrounds/constellation-field` (live at https://threeui.com/backgrounds/constellation-field)

A family of particle networks, gateways, interface lines, defense traces, and topographic fields gathered into one configurable collection.

Preview screenshot: `../previews/constellation-field.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { ConstellationField } from "@designcodeio/threeui/components/ConstellationField";
import "@designcodeio/threeui/style.css";

<ConstellationField />
```

## How it works

- **Runtime:** Canvas 2D + Raw WebGL
- **Interaction:** Variant selection plus customizable mode, speed, size, stroke width, length, density, opacity, and palette
- **Render passes:** 1 active isolated source pass
- **Assets:** No owned binary assets

## Variants (8)

| Variant | How to get it | What it is |
|---|---|---|
| Constellation Field (`constellation-field`) | props `{}` | A drifting particle constellation network with tunable link stroke width over a deep night field. |
| Particle Drift (`particle-drift`) | props `{"variant":"particle-drift"}`, or own component `ParticleDrift` | A soft particle drift field lifted from a compute-network hero stage. |
| Particle Network (`particle-network`) | props `{"variant":"particle-network"}`, or own component `ParticleNetwork` | A sharp, thin-stroke particle network field with crisp retina trails. |
| Gateway Flow (`gateway-flow`) | props `{"variant":"gateway-flow"}`, or own component `GatewayFlow` | A black-stage flow canvas with streaming gateway trajectories. |
| Connectivity Graph (`connectivity-graph`) | props `{"variant":"connectivity-graph"}`, or own component `ConnectivityGraph` | A light-mode connectivity graph canvas with animated node links. |
| Interface Lines (`interface-lines`) | props `{"variant":"interface-lines"}`, or own component `InterfaceLines` | A faint interface line-field background for dense system UI stages. |
| Defense Lines (`defense-lines`) | props `{"variant":"defense-lines"}`, or own component `DefenseLines` | A crimson defense-line canvas field behind a high-contrast hero stage. |
| Topo Field (`topo-field`) | props `{"variant":"topo-field"}`, or own component `TopoField` | A raw-WebGL topography field with flowing elevation bands. |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `mode` | Mode | `dark`, `light` | `dark` |
| `speed` | Speed | 0 to 3 (step 0.01) | `1` |
| `size` | Size | 0.35 to 2.5 (step 0.01) | `1` |
| `strokeWidth` | Stroke Width | 0.25 to 4 (step 0.05) | `1` |
| `length` | Length | 0.35 to 2.5 (step 0.01) | `1` |
| `density` | Density | 0.25 to 2.5 (step 0.01) | `1` |
| `opacity` | Opacity | 0.05 to 1 (step 0.01) | `1` |
| `hue` | Hue | -180 to 180 (step 1) | `0` |
| `saturation` | Saturation | 0 to 2 (step 0.01) | `1` |
| `brightness` | Brightness | 0.35 to 1.65 (step 0.01) | `1` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `source` | fixed | Exact Neuform HTML |
| `variants` | fixed | Constellation + Drift + Network + Gateway + Connectivity + Interface + Defense + Topo |
| `focus` | host | Effect-only sandbox |
| `mode` | optional | dark \| light |
| `speed` | number | 1 |
| `size` | number | 1 |
| `strokeWidth` | number | 1 |
| `length` | number | 1 |
| `density` | number | 1 |
| `opacity` | number | 1 |
| `palette` | optional | Final-frame grade |
| `assets` | fixed | No owned binary assets |

## Source files (in the ThreeUI repo)

- `src/shaders/constellation-field/ConstellationField.tsx`
- `src/shaders/neuform-isolated/NeuformBatchEffects.tsx`
- `src/shaders/neuform-isolated/sources/constellation-field.html`
- `src/shaders/neuform-isolated/sources/particle-drift.html`
- `src/shaders/neuform-isolated/sources/particle-network.html`
- `src/shaders/neuform-isolated/sources/gateway-flow.html`
- `src/shaders/neuform-isolated/sources/connectivity-graph.html`
- `src/shaders/neuform-isolated/sources/interface-lines.html`
- `src/shaders/neuform-isolated/sources/defense-lines.html`
- `src/shaders/neuform-isolated/sources/topo-field.html`

## Variant source files

- Particle Drift: `src/shaders/neuform-isolated/sources/particle-drift.html`
- Particle Drift: `src/shaders/neuform-isolated/NeuformBatchEffects.tsx`
- Particle Network: `src/shaders/neuform-isolated/sources/particle-network.html`
- Particle Network: `src/shaders/neuform-isolated/NeuformBatchEffects.tsx`
- Gateway Flow: `src/shaders/neuform-isolated/sources/gateway-flow.html`
- Gateway Flow: `src/shaders/neuform-isolated/NeuformBatchEffects.tsx`
- Connectivity Graph: `src/shaders/neuform-isolated/sources/connectivity-graph.html`
- Connectivity Graph: `src/shaders/neuform-isolated/NeuformBatchEffects.tsx`
- Interface Lines: `src/shaders/neuform-isolated/sources/interface-lines.html`
- Interface Lines: `src/shaders/neuform-isolated/NeuformBatchEffects.tsx`
- Defense Lines: `src/shaders/neuform-isolated/sources/defense-lines.html`
- Defense Lines: `src/shaders/neuform-isolated/NeuformBatchEffects.tsx`
- Topo Field: `src/shaders/neuform-isolated/sources/topo-field.html`
- Topo Field: `src/shaders/neuform-isolated/NeuformBatchEffects.tsx`

**Tags:** canvas, canvas2d, particles, network, nodes, lines, stars, constellation, background, animated
