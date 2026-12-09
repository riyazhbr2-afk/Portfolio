# Koi Studies

**Category:** CSS · **Import:** `KoiStudies` · **Catalogue route:** `/css/koi-studies` (live at https://threeui.com/css/koi-studies)

A tactile stack of three Japanese koi studies with CSS 3D depth, pointer tilt, drag and keyboard navigation, pixel-mask reveals, and animated halftone imagery.

Preview screenshot: `../previews/koi-studies.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { KoiStudies } from "@designcodeio/threeui/components/KoiStudies";
import "@designcodeio/threeui/style.css";

<KoiStudies />
```

## How it works

- **Runtime:** DOM + CSS 3D + Canvas 2D + WebGL
- **Interaction:** Drag, tap, or use the arrow keys to cycle cards, with pointer tilt, reveal trails, responsive layout, and reduced-motion behavior
- **Render passes:** 3 Canvas 2D halftone card faces + 1 CSS 3D stack + 1 ambient shader canvas
- **Assets:** 3 embedded JPEGs + 3 embedded MP4 clips + 1 inline halftone mask; the optional authored CDN shader has a CSS fallback

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | host | Sandboxed authored DOM/CSS/Canvas document |
| `cards` | fixed | Kōhaku + Shūsui + Utsuri |
| `interaction` | input | pointer drag + tap + keyboard + hover tilt |
| `halftone` | fixed | 300-frame inline pixel mask at 30 fps |
| `assets` | embedded | 3 JPEGs + 3 MP4 clips + inline mask |
| `fallback` | adaptive | CSS field when the optional remote shader is unavailable |
| `motion` | adaptive | Reduced motion, reduced transparency, visibility, and focus aware |

## Source files (in the ThreeUI repo)

- `public/synthralos-halftone.html — byte-exact complete source`
- `src/shaders/koi-studies/KoiStudies.tsx`

Files under `public/` are runtime assets: copy them into the app's `public/` at the same paths, or from `node_modules/@designcodeio/threeui/lib-dist/assets/`, or override `sourceUrl` / `assetBaseUrl`.

**Tags:** css, css3d, dom, canvas, canvas2d, webgl, ui, cards, card stack, koi, japanese, halftone, pixel mask, drag, tap, keyboard, pointer, interactive, responsive, dark mode, animated
