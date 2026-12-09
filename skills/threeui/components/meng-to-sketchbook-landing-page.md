# Sketchbook

**Category:** Landing Pages · **Import:** `MengToSketchbookLandingPage` · **Catalogue route:** `/landing-pages/meng-to-sketchbook-landing-page` (live at https://threeui.com/landing-pages/meng-to-sketchbook-landing-page)

A tactile personal portfolio built as a Singapore sketchbook, with nine illustrated plates, curled page turns, a draggable magnifying glass, zoom controls, a botanical paper atmosphere, and an editorial index.

Preview screenshot: `../previews/meng-to-sketchbook-landing-page.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { MengToSketchbookLandingPage } from "@designcodeio/threeui/components/MengToSketchbookLandingPage";
import "@designcodeio/threeui/style.css";

<MengToSketchbookLandingPage />
```

## How it works

- **Runtime:** Full HTML + DOM/CSS + JavaScript
- **Interaction:** Original page turns, pointer tilt, draggable magnifier, zoom controls, navigation, scroll, keyboard, and responsive layout
- **Render passes:** 1 sandboxed full-document renderer
- **Assets:** Fourteen local paper, botanical, and Singapore illustration images plus three local variable and display fonts

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `headingFont` | Heading font | `instrument-serif`, `newsreader`, `geist` | `instrument-serif` |
| `bodyFont` | Body font | `newsreader`, `geist`, `instrument-serif` | `newsreader` |
| `headingWeight` | Heading weight | `300`, `400`, `500`, `600` | `400` |
| `bodyWeight` | Body weight | `200`, `300`, `400`, `500`, `600` | `400` |
| `primaryColor` | Primary color | colour (hex) | `#2b2721` |
| `headingSize` | Heading size | 20 to 48 (step 1) | `30` |
| `bodySize` | Body size | 14 to 30 (step 1) | `20` |
| `headingLetterSpacing` | Heading tracking | -0.06 to 0.12 (step 0.001) | `0.01` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `document` | fixed | Complete original meng-to-sketchbook.html, byte-for-byte |
| `sourceUrl` | fixed | /landing-pages/meng-to-sketchbook.html |
| `headingFont` | optional | Instrument Serif \| Newsreader \| Geist |
| `bodyFont` | optional | Newsreader \| Geist \| Instrument Serif |
| `headingWeight` | optional | 300 \| 400 \| 500 \| 600 |
| `bodyWeight` | optional | 200 \| 300 \| 400 \| 500 \| 600 |
| `primaryColor` | optional | Hex color — page ink and its opacity tints; the warm earth accent remains authored |
| `typography` | optional | Nameplate and plate-title scale + body scale + heading tracking |
| `layout` | responsive | Original full landing page inside the preview frame |
| `interaction` | original | Page turns + magnifier drag + zoom + pointer tilt + scroll + keyboard |
| `assets` | local | 17 packaged files in public/landing-pages/meng-to-sketchbook/; no network request |

## Source files (in the ThreeUI repo)

- `src/shaders/landing-pages/LandingPages.tsx`
- `src/shaders/landing-pages/pageTypography.ts`
- `src/shaders/landing-pages/pageRecipes.ts`
- `public/landing-pages/meng-to-sketchbook.html — byte-exact complete page`
- `public/landing-pages/meng-to-sketchbook/ — 17 local image and font assets`

Files under `public/` are runtime assets: copy them into the app's `public/` at the same paths, or from `node_modules/@designcodeio/threeui/lib-dist/assets/`, or override `sourceUrl` / `assetBaseUrl`.

**Tags:** landing page, full html, website, meng to, portfolio, personal, sketchbook, singapore, illustration, editorial, paper, botanical, page turn, page curl, magnifier, zoom, drag, pointer tilt, typography, instrument serif, newsreader, local assets, light mode, pointer, scroll, keyboard, interactive, responsive
