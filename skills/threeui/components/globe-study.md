# Text Path Studies

**Category:** Text Animation · **Import:** `TextPathStudies` · **Catalogue route:** `/text-animation/globe-study` (live at https://threeui.com/text-animation/globe-study)

Six interactive Canvas 2D typography studies spanning a globe, flowing outlines, morphing glyphs, cloth physics, ripples, and a particle sphere.

Preview screenshot: `../previews/globe-study.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { TextPathStudies } from "@designcodeio/threeui/components/TextPathStudies";
import "@designcodeio/threeui/style.css";

<TextPathStudies />
```

## How it works

- **Runtime:** Canvas 2D
- **Interaction:** Variant-specific drag, zoom, hover, click, morph, cloth, ripple, and particle interactions
- **Render passes:** 1 selected sandboxed Canvas 2D study
- **Assets:** No external assets

## Variants (6)

| Variant | How to get it | What it is |
|---|---|---|
| Globe Type Study (`globe-study`) | props `{}` | A typographic world sphere with drag rotation, wheel zoom, pointer lighting, and click-to-pin markers. |
| Outline Typeflow (`outline-typeflow`) | props `{"variant":"outline-typeflow"}`, or own component `OutlineTypeflow` | Letters trace a multi-loop outline with hover acceleration, illumination, and click-burst particles. |
| Morphing Glyph Cloud (`morphing-glyph-cloud`) | props `{"variant":"morphing-glyph-cloud"}`, or own component `MorphingGlyphCloud` | A paired glyph field morphs between radial silhouettes with breathing motion, scatter, and pointer repulsion. |
| Cloth (`cloth-study`) | props `{"variant":"cloth-study"}`, or own component `ClothStudy` | A Verlet sheet of letters responds to pointer wind and direct grabbing while its live weave deforms every glyph. |
| Ripple (`ripple-study`) | props `{"variant":"ripple-study"}`, or own component `RippleStudy` | Clicks send overlapping weighted wavefronts through a seeded 24 × 24 typographic grid. |
| Ball (`ball-study`) | props `{"variant":"ball-study"}`, or own component `BallStudy` | A depth-sorted glyph sphere accelerates on hover and sheds click-hit letters before regrowing its surface. |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `mode` | Mode | `dark`, `light` | `dark` |
| `scale` | Scale | 0.65 to 1.5 (step 0.01) | `1` |
| `opacity` | Opacity | 0.1 to 1 (step 0.01) | `1` |
| `hue` | Hue | -180 to 180 (step 1) | `0` |
| `saturation` | Saturation | 0 to 2 (step 0.01) | `1` |
| `brightness` | Brightness | 0.4 to 1.8 (step 0.01) | `1` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `source` | fixed | Six exact authored figures across two documents |
| `renderer` | sandbox | Canvas 2D |
| `mode` | optional | dark \| light |
| `variant` | optional | Six text-path studies |
| `pixelRatio` | adaptive | ≤ 2.5 |
| `assets` | fixed | None |

**Originally built from:** text-on-a-path-ii.html — FIG 06 Globe, FIG 07 Outline Typeflow, FIG 08 Morphing Glyph Cloud, and FIG 11 Cloth; text-on-a-path.html — FIG 04 Ripple and FIG 05 Ball

## Source files (in the ThreeUI repo)

- `src/shaders/text-path-studies/TextPathStudies.tsx`

## Variant source files

- Outline Typeflow: `src/shaders/text-path-studies/TextPathStudies.tsx`
- Morphing Glyph Cloud: `src/shaders/text-path-studies/TextPathStudies.tsx`
- Cloth: `src/shaders/text-path-studies/TextPathStudies.tsx`
- Ripple: `src/shaders/text-path-studies/TextPathStudies.tsx`
- Ball: `src/shaders/text-path-studies/TextPathStudies.tsx`

**Tags:** canvas, canvas2d, typography, text path, text path studies, 3d, globe, world map, sphere, halftone, outline, morphing, glyphs, cloth, ripple, ball, drag, zoom, markers, interactive, variants
