# Bestsellers Book Showcase

**Category:** Hero · **Import:** `BestsellersBookShowcase` · **Catalogue route:** `/hero/bestsellers-book-showcase` (live at https://threeui.com/hero/bestsellers-book-showcase)

The complete Field Manuals book showcase, preserved unchanged with its editorial layout, authored motion, interactions, and embedded media.

Preview screenshot: `../previews/bestsellers-book-showcase.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { BestsellersBookShowcase } from "@designcodeio/threeui/components/BestsellersBookShowcase";
import "@designcodeio/threeui/style.css";

<BestsellersBookShowcase />
```

## How it works

- **Runtime:** Full HTML + DOM/CSS + embedded media
- **Interaction:** Original pointer, keyboard, scroll, navigation, and showcase interactions
- **Render passes:** 1 sandboxed full-document renderer
- **Assets:** All visual and video data remains embedded in the original HTML

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `headingFont` | Heading font | `iowan-old-style`, `instrument-serif`, `newsreader`, `geist` | `iowan-old-style` |
| `bodyFont` | Body font | `iowan-old-style`, `geist`, `newsreader`, `instrument-serif` | `iowan-old-style` |
| `headingWeight` | Heading weight | `400`, `500`, `600`, `700` | `500` |
| `bodyWeight` | Body weight | `400`, `500`, `600`, `700` | `400` |
| `primaryColor` | Primary color | colour (hex) | `#c3a47b` |
| `headingSize` | Heading size | 184 to 420 (step 1) | `325` |
| `bodySize` | Body size | 12 to 24 (step 1) | `17` |
| `headingLetterSpacing` | Heading tracking | -0.12 to 0.08 (step 0.001) | `-0.085` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `document` | fixed | Complete original bestsellers-book-showcase.html, byte-for-byte |
| `sourceUrl` | fixed | /landing-pages/bestsellers-book-showcase.html |
| `headingFont` | optional | Iowan Old Style \| Instrument Serif \| Newsreader \| Geist |
| `bodyFont` | optional | Iowan Old Style \| Geist \| Newsreader \| Instrument Serif |
| `headingWeight` | optional | 400 \| 500 \| 600 \| 700 |
| `bodyWeight` | optional | 400 \| 500 \| 600 \| 700 |
| `primaryColor` | optional | Hex color |
| `typography` | optional | Heading size + body size + heading letter spacing |
| `layout` | responsive | Original full landing page inside the preview frame |
| `interaction` | original | Scroll + pointer + keyboard + media controls |
| `assets` | embedded | Original embedded media |

## Source files (in the ThreeUI repo)

- `src/shaders/landing-pages/LandingPages.tsx`
- `public/landing-pages/bestsellers-book-showcase.html — byte-exact complete page`

Files under `public/` are runtime assets: copy them into the app's `public/` at the same paths, or from `node_modules/@designcodeio/threeui/lib-dist/assets/`, or override `sourceUrl` / `assetBaseUrl`.

**Tags:** landing page, full html, website, hero, books, bestsellers, field manuals, editorial, showcase, typography, video, media, scroll, interactive, responsive
