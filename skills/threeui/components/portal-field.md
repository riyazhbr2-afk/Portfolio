# Portal Field

**Category:** Backgrounds · **Import:** `PortalFieldCollection` · **Catalogue route:** `/backgrounds/portal-field` (live at https://threeui.com/backgrounds/portal-field)

Five ambient field backgrounds collected across Three.js, raw WebGL, and Canvas 2D renderers.

Preview screenshot: `../previews/portal-field.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { PortalFieldCollection } from "@designcodeio/threeui/components/PortalFieldCollection";
import "@designcodeio/threeui/style.css";

<PortalFieldCollection />
```

## How it works

- **Runtime:** Three.js r134 + Raw WebGL + Canvas 2D
- **Interaction:** Variant selection plus customizable motion, geometry, opacity, and palette
- **Render passes:** 1 selected ambient field composition
- **Assets:** No owned binary assets

## Variants (5)

| Variant | How to get it | What it is |
|---|---|---|
| Portal Field (`portal-field`) | props `{}` | A Three.js ShaderMaterial portal with pointer-reactive fringe light. |
| Cloud Field (`cloud-field`) | props `{"variant":"cloud-field"}`, or own component `CloudField` | A raw-WebGL cloud migration background isolated at its source renderer boundary. |
| Flow Field (`flow-field`) | props `{"variant":"flow-field"}`, or own component `FlowField` | Warm amber, gold, and coral particles trace a deterministic simplex-noise field. |
| Bell Field (`bell-field`) | props `{"variant":"bell-field"}`, or own component `BellFieldBackground` | A Chladni-inspired bell field with nodal metal patterns and rising foundry embers. |
| Stream Convergence (`stream-convergence`) | props `{"variant":"stream-convergence"}`, or own component `StreamConvergenceBackground` | Three chromatically separated violet wavefronts crossing a rotated fluid field. |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `speed` | Speed | 0 to 3 (step 0.01) | `1` |
| `size` | Size | 0.35 to 2.5 (step 0.01) | `1` |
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
| `focus` | host | Effect-only sandbox |
| `speed` | number | 1 |
| `size` | number | 1 |
| `length` | number | 1 |
| `density` | number | 1 |
| `opacity` | number | 1 |
| `palette` | optional | Final-frame grade |
| `assets` | fixed | No owned binary assets |
| `variants` | fixed | Portal + Flow + Cloud + Bell + Stream Convergence |

## Source files (in the ThreeUI repo)

- `src/shaders/portal-field/PortalFieldCollection.tsx`
- `src/shaders/neuform-isolated/NeuformBatchEffects.tsx`
- `src/shaders/neuform-isolated/sources/portal-field.html`
- `src/shaders/neuform-isolated/sources/flow-field.html`
- `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- `src/shaders/neuform-isolated/sources/strata-cloud.html`
- `src/shaders/stream-convergence/StreamConvergenceBackground.tsx`
- `src/shaders/stream-convergence/streamConvergenceShaders.ts`
- `src/shaders/bell-field/BellFieldBackground.tsx`
- `src/shaders/bell-field/bellFieldShaders.ts`

## Variant source files

- Stream Convergence: `src/shaders/stream-convergence/streamConvergenceShaders.ts`
- Stream Convergence: `src/shaders/stream-convergence/StreamConvergenceBackground.tsx`
- Bell Field: `src/shaders/bell-field/bellFieldShaders.ts`
- Bell Field: `src/shaders/bell-field/BellFieldBackground.tsx`
- Flow Field: `src/shaders/neuform-isolated/sources/flow-field.html`
- Flow Field: `src/shaders/neuform-isolated/NeuformBatchEffects.tsx`
- Cloud Field: `src/shaders/neuform-isolated/sources/strata-cloud.html`
- Cloud Field: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`

**Tags:** threejs, three.js, 3d, webgl, canvas, canvas2d, glsl, shader, shadermaterial, portal, cloud, bell, chladni, stream convergence, flow field, simplex noise, particle trails, wavefront, pointer, fringe, light, ambient, background, variants
