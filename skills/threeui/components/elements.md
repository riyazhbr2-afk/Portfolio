# Elements

**Category:** Backgrounds · **Import:** `ElementsCollection` · **Catalogue route:** `/backgrounds/elements` (live at https://threeui.com/backgrounds/elements)

Water, lightning, fire, condensation, and a painterly generative tree collected as one elemental family across WebGL2 and Canvas 2D.

Preview screenshot: `../previews/elements.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { ElementsCollection } from "@designcodeio/threeui/components/ElementsCollection";
import "@designcodeio/threeui/style.css";

<ElementsCollection />
```

## How it works

- **Runtime:** Raw WebGL2 + Canvas 2D
- **Interaction:** Variant selection, pointer-reactive marks and tree wind, speed, scale, particles, palette, and opacity
- **Render passes:** 1 selected composition — up to 3 WebGL2 passes or 1 Canvas 2D pass
- **Assets:** Three embedded vector brand paths; no external binary assets

## Variants (5)

| Variant | How to get it | What it is |
|---|---|---|
| Water (`elemental-water`) | props `{"variant":"water"}`, or own component `ElementsBackground` | A refracted OpenAI mark beneath pointer-driven circular ripples, cyan depth, and soft suspended particles. |
| Lightning (`elemental-lightning`) | props `{"variant":"lightning"}`, or own component `ElementsBackground` | Violet fBm arcs crawl around the Anthropic contour while pointer proximity pulls the storm closer. |
| Fire (`elemental-flame`) | props `{"variant":"fire"}`, or own component `ElementsBackground` | Noise-driven flame ribbons and rising embers lick upward from the Claude mark edge. |
| Condensation (`condensation`) | props `{"variant":"condensation"}`, or own component `CondensationBackground` | Transparent droplets grow, merge, fall, and resolve into soft water splash rings. |
| Generative Tree (`generative-tree`) | props `{"variant":"generative-tree"}`, or own component `GenerativeTree` | A painterly branching tree grows from warm sienna to golden tips, sways with pointer wind, and sheds soft ambient motes. |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `speed` | Speed | 0 to 3 (step 0.01) | `1` |
| `size` | Mark size | 0.65 to 1.5 (step 0.01) | `1` |
| `particleAmount` | Particles | 0 to 2 (step 0.01) | `1` |
| `hue` | Hue | -180 to 180 (step 1) | `0` |
| `saturation` | Saturation | 0 to 2 (step 0.01) | `1` |
| `brightness` | Brightness | 0.35 to 1.8 (step 0.01) | `1` |
| `opacity` | Opacity | 0.1 to 1 (step 0.01) | `1` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | host | Sandboxed WebGL2 or Canvas 2D |
| `variants` | fixed | Water + Lightning + Fire + Condensation + Generative Tree |
| `source` | fixed | Complete authored Elemental Marks + Generative Tree documents |
| `assets` | embedded | Three vector mark paths; no external tree assets |

**Originally built from:** elemental-marks.html — complete water, lightning, and fire source; generative-tree.html — complete authored Canvas 2D renderer

## Source files (in the ThreeUI repo)

- `src/shaders/elements/sources/elemental-marks.html`
- `src/shaders/elements/ElementsBackground.tsx`
- `src/shaders/elements/ElementsCollection.tsx`
- `src/shaders/elements/sources/generative-tree.html`
- `src/shaders/elements/GenerativeTree.tsx`
- `src/shaders/condensation/condensationRenderer.ts`
- `src/shaders/condensation/CondensationBackground.tsx`

## Variant source files

- Water Element: `src/shaders/elements/sources/elemental-marks.html`
- Water Element: `src/shaders/elements/ElementsBackground.tsx`
- Lightning Element: `src/shaders/elements/sources/elemental-marks.html`
- Lightning Element: `src/shaders/elements/ElementsBackground.tsx`
- Fire Element: `src/shaders/elements/sources/elemental-marks.html`
- Fire Element: `src/shaders/elements/ElementsBackground.tsx`
- Condensation: `src/shaders/condensation/condensationRenderer.ts`
- Condensation: `src/shaders/condensation/CondensationBackground.tsx`
- Generative Tree: `src/shaders/elements/sources/generative-tree.html`
- Generative Tree: `src/shaders/elements/GenerativeTree.tsx`

**Tags:** webgl2, webgl, glsl, shader, canvas, canvas2d, background, elements, elemental, water, lightning, fire, flame, condensation, tree, generative, branches, ripples, refraction, electric, embers, particles, logo, mark, pointer, interactive, variants
