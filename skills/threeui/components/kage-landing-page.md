# Kage

**Category:** Landing Pages · **Import:** `KageLandingPage` · **Catalogue route:** `/landing-pages/kage-landing-page` (live at https://threeui.com/landing-pages/kage-landing-page)

The complete authored Kage temple experience, preserved as an interactive full-page document with its original navigation, scroll scenes, and local Three.js world.

Preview screenshot: `../previews/kage-landing-page.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { KageLandingPage } from "@designcodeio/threeui/components/KageLandingPage";
import "@designcodeio/threeui/style.css";

<KageLandingPage />
```

## How it works

- **Runtime:** Full HTML + DOM/CSS + Three.js
- **Interaction:** Original pointer, keyboard, scroll, and navigation interactions
- **Render passes:** 1 sandboxed full-document renderer
- **Assets:** Fourteen local WebP scene layers

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `headingFont` | Heading font | `onest`, `instrument-serif`, `newsreader`, `geist` | `onest` |
| `bodyFont` | Body font | `onest`, `geist`, `newsreader`, `instrument-serif` | `onest` |
| `headingWeight` | Heading weight | `400`, `500`, `600`, `700` | `400` |
| `bodyWeight` | Body weight | `300`, `400`, `500`, `600` | `300` |
| `primaryColor` | Primary color | colour (hex) | `#e0231c` |
| `headingSize` | Heading size | 30 to 72 (step 1) | `46` |
| `bodySize` | Body size | 13 to 24 (step 1) | `17` |
| `headingLetterSpacing` | Heading tracking | -0.06 to 0.12 (step 0.001) | `-0.012` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `document` | fixed | Complete packaged kage.html with audio removed |
| `sourceUrl` | fixed | /landing-pages/kage.html |
| `headingFont` | optional | Onest \| Instrument Serif \| Newsreader \| Geist |
| `bodyFont` | optional | Onest \| Geist \| Newsreader \| Instrument Serif |
| `headingWeight` | optional | 400 \| 500 \| 600 \| 700 |
| `bodyWeight` | optional | 300 \| 400 \| 500 \| 600 |
| `primaryColor` | optional | Hex color — the vermilion accent and the ember tint it drives |
| `typography` | optional | Heading size 30–72px ceiling + body size + heading tracking |
| `layout` | responsive | Original full landing page inside the preview frame |
| `interaction` | original | Scroll + pointer + keyboard |
| `assets` | fixed | 14 local binary assets + local fonts and Three.js runtime |

## Source files (in the ThreeUI repo)

- `src/shaders/landing-pages/LandingPages.tsx`
- `public/landing-pages/kage.html — complete page with audio removed`
- `public/landing-pages/secret-pathways-assets/fonts.css`
- `public/landing-pages/secret-pathways-assets/three.min.js`

Files under `public/` are runtime assets: copy them into the app's `public/` at the same paths, or from `node_modules/@designcodeio/threeui/lib-dist/assets/`, or override `sourceUrl` / `assetBaseUrl`.

**Tags:** landing page, full html, website, kage, japanese, temple, garden, cinematic, threejs, three.js, 3d, webgl, scroll, night, lanterns, sakura, interactive, responsive, dark mode
