# Typography Vortex

**Category:** Text Animation · **Import:** `TypographyVortexCanvas` · **Catalogue route:** `/text-animation/typography-vortex` (live at https://threeui.com/text-animation/typography-vortex)

Sable’s complete rotating typography vortex with crisp prerendered rings, drifting glyphs, pointer dissolution, particle dust, and click suction — with dark and light surfaces.

Preview screenshot: `../previews/typography-vortex.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { TypographyVortexCanvas } from "@designcodeio/threeui/components/TypographyVortexCanvas";
import "@designcodeio/threeui/style.css";

<TypographyVortexCanvas />
```

## How it works

- **Runtime:** Canvas 2D
- **Interaction:** Mode, pointer dissolve, ambient dust, click suction, responsive rings, and reduced motion
- **Render passes:** 2 Canvas 2D passes — text layer + particle composite
- **Assets:** Exact embedded Fragment Mono font extracted from the authored source

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `mode` | Mode | `dark`, `light` | `dark` |
| `speed` | Speed | 0 to 3 (step 0.01) | `1` |
| `ringGrowth` | Ring growth | 1.1 to 1.4 (step 0.01) | `1.21` |
| `opacity` | Opacity | 0.2 to 1 (step 0.01) | `1` |
| `dissolveRadius` | Dissolve radius | 0.5 to 1.5 (step 0.01) | `1` |
| `particleAmount` | Particles | 0.1 to 2 (step 0.05) | `1` |
| `suctionDuration` | Suction | 300 to 1600 (step 20) | `920` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | host | Canvas 2D |
| `mode` | optional | dark \| light |
| `rings` | seeded | 1.21 growth |
| `interaction` | pointer | Dissolve + suction |
| `pixelRatio` | adaptive | ≤ 2 |
| `asset` | owned | Fragment Mono |

**Originally built from:** ascii-page-transition-v1.html — exact right-side typography vortex

## Source files (in the ThreeUI repo)

- `src/shaders/typography-vortex/typographyVortexRenderer.ts`
- `src/shaders/typography-vortex/TypographyVortexCanvas.tsx`
- `src/shaders/fonts/fragment-mono.woff2`

**Tags:** canvas, canvas2d, typography, text, vortex, glyphs, rings, particles, pointer, click, interactive, light mode, dark mode
