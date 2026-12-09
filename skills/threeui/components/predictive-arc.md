# Predictive Arc

**Category:** Backgrounds · **Import:** `PredictiveArcCanvas` · **Catalogue route:** `/backgrounds/predictive-arc` (live at https://threeui.com/backgrounds/predictive-arc)

Eight animated arc, signal, ribbon, void, and halftone scenes collected in one Canvas 2D, raw-WebGL, and Three.js family.

Preview screenshot: `../previews/predictive-arc.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { PredictiveArcCanvas } from "@designcodeio/threeui/components/PredictiveArcCanvas";
import "@designcodeio/threeui/style.css";

<PredictiveArcCanvas />
```

## How it works

- **Runtime:** Canvas 2D + Raw WebGL + Three.js r128
- **Interaction:** Variant selection plus customizable mode, speed, color, and brightness
- **Render passes:** 1 selected Canvas 2D, raw-WebGL, or Three.js field pass
- **Assets:** No external assets

## Variants (8)

| Variant | How to get it | What it is |
|---|---|---|
| Predictive Arc (`predictive`) | props `{}` | The violet predictive pixel arch with a luminous animated core. |
| Data Pixel Arc (`data-pixel`) | props `{"variant":"data-pixel"}` | An emerald pixel horizon with an organic breathing band. |
| Signal Particles (`signal-particles`) | props `{"variant":"signal-particles"}` | A dark signal-particle field with soft connective pulses. |
| Override Grid (`override-grid`) | props `{"variant":"override-grid","size":48,"gap":2}` | A block-by-block override grid with telemetry-orange accents. |
| Ribbon Field (`ribbon-field`) | props `{"variant":"ribbon-field"}`, or own component `RibbonFieldBackground` | A cyan, indigo, and purple WebGL ribbon field resolved through an animated dot matrix. |
| Void Field (`void-field`) | props `{"variant":"void-field"}`, or own component `VoidField` | A transparent raw-WebGL void field detached from its original article composition. |
| Halftone Flow (`halftone-flow`) | props `{"variant":"halftone-flow"}`, or own component `HalftoneFlow` | A red-orange raw-WebGL flow field resolved through its authored six-pixel halftone matrix. |
| Amber Halftone (`amber-halftone`) | props `{"variant":"amber-halftone"}`, or own component `AmberHalftone` | An animated amber-to-white Three.js point field on a dark plane. |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `mode` | Mode | `dark`, `light` | `dark` |
| `speed` | Speed | 0 to 2 (step 0.01) | `1` |
| `hue` | Hue | -180 to 180 (step 1) | `0` |
| `saturation` | Saturation | 0 to 2 (step 0.01) | `1` |
| `brightness` | Brightness | 0.4 to 1.6 (step 0.01) | `1` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | host | Canvas 2D + Raw WebGL + Three.js |
| `variants` | fixed | Predictive + Data Pixel + Signal + Override + Ribbon + Void + Halftone Flow + Amber Halftone |
| `mode` | optional | dark \| light |
| `pixelRatio` | adaptive | ≤ 2 |
| `assets` | fixed | None |

**Originally built from:** Axiom---Predictive-Search-Engine (3).html — predictive arc source; Axiom-Dynamic-Data-Orchestration.html — data pixel arc source

## Source files (in the ThreeUI repo)

- `src/shaders/predictive-arc/predictiveArcRenderer.ts`
- `src/shaders/data-pixel-arc/dataPixelArcRenderer.ts`
- `src/shaders/neuform-isolated/sources/signal-particles.html`
- `src/shaders/neuform-isolated/sources/override-grid.html`
- `src/shaders/neuform-isolated/NeuformBatchEffects.tsx`
- `src/shaders/ribbon-field/RibbonFieldBackground.tsx`
- `src/shaders/ribbon-field/ribbonFieldShaders.ts`
- `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- `src/shaders/neuform-isolated/sources/void-protocol.html`
- `src/shaders/neuform-isolated/NeuformCraftEffects.tsx`
- `src/shaders/neuform-isolated/sources/nexus-unified-flow.html`
- `src/shaders/neuform-isolated/sources/amber-halftone.html`
- `src/shaders/predictive-arc/PredictiveArcCollection.tsx`
- `src/shaders/predictive-arc/PredictiveArcCanvas.tsx`

## Variant source files

- Ribbon Field: `src/shaders/ribbon-field/ribbonFieldShaders.ts`
- Ribbon Field: `src/shaders/ribbon-field/RibbonFieldBackground.tsx`
- Void Field: `src/shaders/neuform-isolated/sources/void-protocol.html`
- Void Field: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Halftone Flow: `src/shaders/neuform-isolated/sources/nexus-unified-flow.html`
- Halftone Flow: `src/shaders/neuform-isolated/NeuformCraftEffects.tsx`
- Amber Halftone: `src/shaders/neuform-isolated/sources/amber-halftone.html`
- Amber Halftone: `src/shaders/neuform-isolated/NeuformBatchEffects.tsx`

**Tags:** canvas, canvas2d, webgl, threejs, three.js, glsl, shader, background, pixels, pixel art, pixel grid, arch, horizon, violet, emerald, glow, signals, particles, network, pulses, override grid, telemetry, orange, ribbon, waves, dot matrix, cyan, indigo, purple, void, transparent, halftone, amber, dots, flow field, red, variants, light mode, dark mode, animated
