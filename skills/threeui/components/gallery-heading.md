# Gallery Heading

**Category:** Text Animation · **Import:** `GalleryHeading` · **Catalogue route:** `/text-animation/gallery-heading` (live at https://threeui.com/text-animation/gallery-heading)

An oversized headline ringed by twelve 4:3 plates — one flat colour each, shaded by a procedural noise field rather than a gradient — that hold still until the pointer arrives, then orbit. Four galleries, each with its own field, typography, and direction.

Preview screenshot: `../previews/gallery-heading.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { GalleryHeading } from "@designcodeio/threeui/components/GalleryHeading";
import "@designcodeio/threeui/style.css";

<GalleryHeading />
```

## How it works

- **Runtime:** Canvas 2D
- **Interaction:** The ring rests until a pointer is over it, then comes up to one orbit every 15 seconds — eased in three galleries, sprung in the matte one — and settles back to a stop on leave
- **Render passes:** 1 Canvas 2D typographic carousel
- **Assets:** No external assets

## Variants (4)

| Variant | How to get it | What it is |
|---|---|---|
| Matte Rise (`rising-diagonal`) | props `{"variant":"rising-diagonal"}` | Muted museum plates under one slow rise of noise, a light sans on wide tracking, and an ascending ring that springs up to speed instead of easing. |
| Glitch Fall (`falling-diagonal`) | props `{"variant":"falling-diagonal"}` | Broadcast colour torn into flat blocks and slipped rows, with the headline breaking up into two channels over a descending counter-orbit. |
| Riso Sweep (`horizontal-sweep`) | props `{"variant":"horizontal-sweep"}` | Print colour dithered to three tones over a lit corner, scanlines and heavy grain, under an old-style serif standing on a hard offset plate. |
| Halftone Loop (`vertical-loop`) | props `{"variant":"vertical-loop"}` | One ink on one stock, shaded only by the size of the dots on a rotated screen, under a high-contrast didone on a tall reverse loop. |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `mode` | Mode | `dark`, `light` | `dark` |
| `font` | Font | `serif`, `didone`, `oldstyle`, `sans` | `sans` |
| `weight` | Weight | `400`, `700` | `400` |
| `headlineSize` | Headline size | 0.6 to 1.8 (step 0.01) | `1.15` |
| `hue` | Hue | -180 to 180 (step 1) | `0` |
| `saturation` | Saturation | 0 to 2 (step 0.01) | `1` |
| `brightness` | Brightness | 0.35 to 1.65 (step 0.01) | `1` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `source` | fixed | Exact owner-selected HTML |
| `focus` | host | Effect-only sandbox |
| `mode` | optional | dark \| light |
| `palette` | optional | Final-frame grade |
| `font` | optional | serif \| didone \| oldstyle \| sans |
| `weight` | optional | 400 \| 700 |
| `headlineSize` | optional | 0.6–1.8 x |
| `tiles` | fixed | Twelve flat 4:3 plates |
| `field` | variant | matte \| glitch \| riso \| halftone |
| `motion` | pointer | Orbits while hovered |
| `assets` | fixed | No owned binary assets |

## Source files (in the ThreeUI repo)

- `src/shaders/neuform-isolated/sources/gallery-heading.html`
- `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`

**Tags:** canvas, canvas2d, gallery, flat color, noise, grain, dither, halftone, glitch, carousel, tiles, 3d, perspective, typography, light mode, dark mode
