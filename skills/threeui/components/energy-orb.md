# Globe

**Category:** Backgrounds · **Import:** `GlobeCollection` · **Catalogue route:** `/backgrounds/energy-orb` (live at https://threeui.com/backgrounds/energy-orb)

The original layered FBM energy sphere with translucent rim glow and depth-aware star field.

Preview screenshot: `../previews/energy-orb.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { GlobeCollection } from "@designcodeio/threeui/components/GlobeCollection";
import "@designcodeio/threeui/style.css";

<GlobeCollection />
```

## How it works

- **Runtime:** Raw WebGL + Canvas 2D
- **Interaction:** Pointer-responsive energy sphere with visibility-aware animation and customizable motion, scale, palette, and opacity
- **Render passes:** 1–2 — Canvas 2D globe or Canvas 2D stars + raw WebGL energy sphere
- **Assets:** No runtime assets

## Variants (1)

| Variant | How to get it | What it is |
|---|---|---|
| Energy Orb (`energy-orb`) | props `{"variant":"energy-orb"}` | The original layered FBM energy sphere with translucent rim glow and depth-aware star field. |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `speed` | Orb speed | 0 to 3 (step 0.01) | `1` |
| `scale` | Orb scale | 0.5 to 1.8 (step 0.01) | `1` |
| `smokeScale` | Smoke scale | 0.35 to 2.5 (step 0.01) | `1` |
| `smokeStrength` | Smoke strength | 0 to 2 (step 0.01) | `1` |
| `smokeSpeed` | Smoke speed | 0 to 2.5 (step 0.01) | `1` |
| `hue` | Orb hue | -180 to 180 (step 1) | `0` |
| `saturation` | Saturation | 0 to 2 (step 0.01) | `1` |
| `glow` | Glow | 0 to 2 (step 0.01) | `1` |
| `starDensity` | Star density | 0 to 2 (step 0.01) | `1` |
| `starSpeed` | Star speed | 0 to 2 (step 0.01) | `1` |
| `starSize` | Star size | 0.25 to 2 (step 0.01) | `1` |
| `brightness` | Brightness | 0.4 to 2 (step 0.01) | `1` |
| `opacity` | Opacity | 0.1 to 1 (step 0.01) | `1` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | fixed | Raw WebGL |
| `variant` | fixed | Energy Orb |
| `interaction` | adaptive | Pointer + visibility |
| `assets` | fixed | None |

**Originally built from:** NXA-Decentralized-AI-Compute-Protocol (2).html — WebGL energy orb

## Source files (in the ThreeUI repo)

- `src/shaders/globe/GlobeCollection.tsx`

**Tags:** webgl, glsl, shader, canvas, canvas2d, 3d, sphere, orb, globe, world, earth, constellation, network, nodes, arcs, flight paths, fbm, noise, smoke, glow, stars, dusk, monochrome, pointer, drag, inertia, interactive, animated, variants
