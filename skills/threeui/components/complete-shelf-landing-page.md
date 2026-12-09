# Complete Shelf

**Category:** Hero · **Import:** `CompleteShelfLandingPage` · **Catalogue route:** `/hero/complete-shelf-landing-page` (live at https://threeui.com/hero/complete-shelf-landing-page)

The complete Working Volumes bookshelf page with all seven tools, its responsive editorial interface, and authored Three.js presentation.

Preview screenshot: `../previews/complete-shelf-landing-page.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { CompleteShelfLandingPage } from "@designcodeio/threeui/components/CompleteShelfLandingPage";
import "@designcodeio/threeui/style.css";

<CompleteShelfLandingPage />
```

## How it works

- **Runtime:** Full HTML + DOM/CSS + Three.js r165
- **Interaction:** Original pointer, keyboard, scroll, navigation, and book interactions
- **Render passes:** 1 sandboxed full-document renderer
- **Assets:** All visual and media data remains embedded in the original HTML

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `headingFont` | Heading font | `iowan-old-style`, `instrument-serif`, `newsreader`, `geist` | `iowan-old-style` |
| `bodyFont` | Body font | `inter`, `geist`, `newsreader`, `instrument-serif` | `inter` |
| `headingWeight` | Heading weight | `400`, `500`, `600` | `400` |
| `bodyWeight` | Body weight | `400`, `500`, `600` | `400` |
| `primaryColor` | Primary color | colour (hex) | `#c87046` |
| `headingSize` | Heading size | 32 to 88 (step 1) | `60` |
| `bodySize` | Body size | 10 to 18 (step 1) | `12` |
| `headingLetterSpacing` | Heading tracking | -0.1 to 0.08 (step 0.001) | `-0.055` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `document` | fixed | Complete original complete-shelf-v2.html, byte-for-byte |
| `sourceUrl` | fixed | /landing-pages/complete-shelf-v2.html |
| `headingFont` | optional | Iowan Old Style \| Instrument Serif \| Newsreader \| Geist |
| `bodyFont` | optional | Inter \| Geist \| Newsreader \| Instrument Serif |
| `headingWeight` | optional | 400 \| 500 \| 600 |
| `bodyWeight` | optional | 400 \| 500 \| 600 |
| `primaryColor` | optional | Hex color |
| `typography` | optional | Heading size + body size + heading letter spacing |
| `layout` | responsive | Original full landing page inside the preview frame |
| `interaction` | original | Scroll + pointer + keyboard + book controls |
| `assets` | embedded | Original embedded media |

## Source files (in the ThreeUI repo)

- `src/shaders/landing-pages/LandingPages.tsx`
- `public/landing-pages/complete-shelf-v2.html — byte-exact complete page`

Files under `public/` are runtime assets: copy them into the app's `public/` at the same paths, or from `node_modules/@designcodeio/threeui/lib-dist/assets/`, or override `sourceUrl` / `assetBaseUrl`.

**Tags:** landing page, full html, website, hero, bookshelf, books, working volumes, editorial, portfolio, threejs, three.js, 3d, webgl, tools, carousel, interactive, responsive
