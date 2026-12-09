# Gallery

**Category:** UI Elements · **Import:** `Gallery` · **Catalogue route:** `/ui-elements/gallery` (live at https://threeui.com/ui-elements/gallery)

The isolated Vantrix hero image ribbon: sixteen curved editorial panels orbiting a vertical cylindrical rail on a quiet paper grid.

Preview screenshot: `../previews/gallery.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { Gallery } from "@designcodeio/threeui/components/Gallery";
import "@designcodeio/threeui/style.css";

<Gallery />
```

## How it works

- **Runtime:** Three.js r149
- **Interaction:** Automatic rotation and vertical drift, responsive DPR-capped resize, reduced-motion still frame, and visibility-aware lifecycle
- **Render passes:** 1 live Three.js scene with 16 textured cylindrical panels
- **Assets:** 5 locally optimized authored gallery images

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `speed` | Speed | 0 to 3 (step 0.01) | `1` |
| `scale` | Scale | 0.7 to 1.35 (step 0.01) | `1` |
| `opacity` | Opacity | 0.05 to 1 (step 0.01) | `1` |
| `hue` | Hue | -180 to 180 (step 1) | `0` |
| `saturation` | Saturation | 0 to 2 (step 0.01) | `1` |
| `brightness` | Brightness | 0.35 to 1.65 (step 0.01) | `1` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | host | Extracted hero carousel only |
| `geometry` | fixed | 16 curved cylindrical image panels |
| `motion` | prop | speed + scale |
| `lifecycle` | host | responsive + visibility-aware + reduced motion |
| `assets` | local | 5 authored WebP textures |

**Originally built from:** Vantrix Studio Landing Page Template.html — hero carousel only

## Source files (in the ThreeUI repo)

- `src/shaders/gallery/Gallery.tsx`
- `src/shaders/gallery/gallery.css`
- `src/shaders/gallery/assets/gallery-1.webp`
- `src/shaders/gallery/assets/gallery-2.webp`
- `src/shaders/gallery/assets/gallery-3.webp`
- `src/shaders/gallery/assets/gallery-4.webp`
- `src/shaders/gallery/assets/gallery-5.webp`

**Tags:** threejs, three.js, 3d, webgl, ui, gallery, carousel, image ribbon, cylindrical, spiral, editorial, portraits, light mode, paper, grid, responsive, reduced motion, animated
