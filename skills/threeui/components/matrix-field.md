# Laser

**Category:** Backgrounds · **Import:** `LaserCollection` · **Catalogue route:** `/backgrounds/matrix-field` (live at https://threeui.com/backgrounds/matrix-field)

Four pointer-reactive laser scenes spanning a preserved matrix junction, atmospheric blade, vanishing array, and halftone relay.

Preview screenshot: `../previews/matrix-field.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { LaserCollection } from "@designcodeio/threeui/components/LaserCollection";
import "@designcodeio/threeui/style.css";

<LaserCollection />
```

## How it works

- **Runtime:** Raw WebGL
- **Interaction:** Variant selection, smoothed pointer response, reduced-motion stills, and customizable motion, geometry, opacity, and palette
- **Render passes:** 1 selected raw-WebGL laser pass
- **Assets:** No external assets

## Variants (4)

| Variant | How to get it | What it is |
|---|---|---|
| Matrix Junction (`matrix-field`) | props `{}` | The preserved pointer-reactive three-way matrix junction. |
| Atmospheric Blade (`atmospheric-blade`) | props `{"variant":"atmospheric-blade"}` | A white-hot emerald blade cutting through layered procedural vapor and faint mirage rails. |
| Vanishing Array (`vanishing-array`) | props `{"variant":"vanishing-array"}` | Violet and amber carrier rails accelerate from a pointer-steered horizon origin. |
| Halftone Relay (`halftone-relay`) | props `{"variant":"halftone-relay"}` | An off-axis cyan relay where vapor resolves into an animated screen-space dot field. |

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
| `renderer` | host | Raw WebGL + preserved sandboxed WebGL |
| `variants` | fixed | Matrix Junction + Atmospheric Blade + Vanishing Array + Halftone Relay |
| `interaction` | pointer | Smoothed horizontal and vertical response |
| `pixelRatio` | adaptive | Capped at 1.5 |
| `motion` | adaptive | Visibility-aware + reduced-motion still |
| `assets` | fixed | No external assets |

## Source files (in the ThreeUI repo)

- `src/shaders/laser/LaserCollection.tsx`
- `src/shaders/laser/LaserVariants.tsx`
- `src/shaders/laser/laserShaders.ts`
- `src/shaders/neuform-isolated/NeuformBatchEffects.tsx`
- `src/shaders/neuform-isolated/sources/matrix-field.html`

**Tags:** webgl, glsl, shader, laser, beam, matrix, pointer, reactive, background, grid, fog, halftone, prism, vanishing point, reduced motion, animated, variants
