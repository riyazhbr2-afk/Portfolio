# Sylva

**Category:** Hero · **Import:** `SylvaHero` · **Catalogue route:** `/hero/sylva` (live at https://threeui.com/hero/sylva)

The complete Sylva Living Green page, preserved with its Three.js scene, local typography, card imagery, and embedded liquid-metal buttons. The moss-root world with pale flowers, ferns, drifting pollen, the landing butterfly, and native liquid-metal controls behind the full hero layout.

Preview screenshot: `../previews/sylva-hero.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { SylvaHero } from "@designcodeio/threeui/components/SylvaHero";
import "@designcodeio/threeui/style.css";

<SylvaHero />
```

## How it works

- **Runtime:** Full HTML + DOM/CSS + local Three.js
- **Interaction:** Original pointer, hover, scroll, and responsive scaling
- **Render passes:** 1 sandboxed full-document renderer
- **Assets:** Four local assets are packaged at their authored relative paths; the page makes no external request

## Variants (1)

| Variant | How to get it | What it is |
|---|---|---|
| Living Green (`living-green`) | props `{"variant":"living-green"}` | The moss-root world with pale flowers, ferns, drifting pollen, the landing butterfly, and native liquid-metal controls behind the full hero layout. |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `headingFont` | Heading font | `lexend`, `instrument-serif`, `newsreader`, `geist` | `lexend` |
| `bodyFont` | Body font | `lexend`, `geist`, `newsreader`, `instrument-serif` | `lexend` |
| `headingWeight` | Heading weight | `200`, `300`, `400`, `500`, `600` | `300` |
| `bodyWeight` | Body weight | `200`, `300`, `400`, `500` | `300` |
| `primaryColor` | Primary color | colour (hex) | `#ffffff` |
| `headingSize` | Heading size | 40 to 92 (step 1) | `63` |
| `bodySize` | Body size | 12 to 24 (step 0.1) | `16.5` |
| `headingLetterSpacing` | Heading tracking | -0.06 to 0.12 (step 0.001) | `-0.006` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `document` | fixed | Complete inner-green-3d.html with native in-document controls |
| `sourceUrl` | fixed | /landing-pages/inner-green-3d.html |
| `variant` | fixed | Living Green |
| `headingFont` | optional | Lexend \| Instrument Serif \| Newsreader \| Geist |
| `bodyFont` | optional | Lexend \| Geist \| Newsreader \| Instrument Serif |
| `headingWeight` | optional | 200 \| 300 \| 400 \| 500 \| 600 |
| `bodyWeight` | optional | 200 \| 300 \| 400 \| 500 |
| `primaryColor` | optional | Hex color — the hero ink and the two tints derived from it |
| `typography` | optional | Heading size 40–92u + body size + heading tracking, on the page's own design unit |
| `layout` | responsive | Original full landing page inside the preview frame |
| `interaction` | original | Scroll + pointer + hover |
| `assets` | local | inner-green-assets kept at its authored relative path; no external request |

## Source files (in the ThreeUI repo)

- `src/shaders/landing-pages/LandingPages.tsx`
- `public/landing-pages/inner-green-3d.html — complete page with native controls`

Files under `public/` are runtime assets: copy them into the app's `public/` at the same paths, or from `node_modules/@designcodeio/threeui/lib-dist/assets/`, or override `sourceUrl` / `assetBaseUrl`.

**Tags:** landing page, full html, website, hero, sylva, living world, nature, moss, forest, roots, green, organic, growth, liquid metal, button, cta, cards, threejs, three.js, 3d, webgl, glsl, shader, procedural, dusk, dark mode, pointer, interactive, responsive
