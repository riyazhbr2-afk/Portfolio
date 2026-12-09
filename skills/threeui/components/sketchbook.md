# Sketchbook

**Category:** CSS · **Import:** `Sketchbook` · **Catalogue route:** `/css/sketchbook` (live at https://threeui.com/css/sketchbook)

The exact Singapore paper sketchbook with nested-strip page curls, direct dragging, tilt, zoom, a movable magnifying glass, and its complete authored plate set.

Preview screenshot: `../previews/sketchbook.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { Sketchbook } from "@designcodeio/threeui/components/Sketchbook";
import "@designcodeio/threeui/style.css";

<Sketchbook />
```

## How it works

- **Runtime:** DOM + CSS 3D
- **Interaction:** Drag or tap pages, arrows, keyboard, cursor tilt, zoom, and draggable loupe
- **Render passes:** 18 nested CSS 3D strips per turning leaf
- **Assets:** 14 exact artworks + 3 exact local font files

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | host | DOM + CSS 3D |
| `pageCurl` | fixed | 18 nested strips |
| `interaction` | pointer | Drag + zoom + loupe |
| `motion` | adaptive | Reduced-motion aware |
| `assetBaseUrl` | string | /sketchbook/ |
| `assets` | fixed | 17 exact local files |

**Originally built from:** sketchbook/index.html — complete interaction source; sketchbook/* — 14 artworks and 3 owned font files

## Source files (in the ThreeUI repo)

- `src/shaders/sketchbook/sketchbookDocument.js`
- `src/shaders/sketchbook/Sketchbook.tsx`

**Tags:** css, dom, css3d, 3d, book, paper, page curl, drag, zoom, illustration, magnifying glass, interactive
