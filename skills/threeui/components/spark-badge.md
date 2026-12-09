# Spark Badge

**Category:** Backgrounds · **Import:** `SparkBadge` · **Catalogue route:** `/backgrounds/spark-badge` (live at https://threeui.com/backgrounds/spark-badge)

A luminous credential badge held together by curl-noise embers, carved typography, rain occlusion, waterline sparks, and an adaptive particle field.

Preview screenshot: `../previews/spark-badge.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { SparkBadge } from "@designcodeio/threeui/components/SparkBadge";
import "@designcodeio/threeui/style.css";

<SparkBadge />
```

## How it works

- **Runtime:** Canvas 2D
- **Interaction:** Live speed, spark, rain, turbulence, and spread controls over the ambient 17-second dissolve/reform cycle
- **Render passes:** 3 — rear rain, figure embers + waterline, foreground rain
- **Assets:** One self-contained authored HTML badge scene; no external assets

## Variants (1)

| Variant | How to get it | What it is |
|---|---|---|
| Badge (`badge`) | props `{}` | The original Codex credential assembled from luminous rain and curl-noise embers. |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `speed` | Speed | 0 to 2 (step 0.01) | `1` |
| `particleAmount` | Sparks | 0.35 to 1.4 (step 0.01) | `1` |
| `rainAmount` | Rain | 0 to 1.5 (step 0.01) | `1` |
| `turbulence` | Turbulence | 0 to 2 (step 0.01) | `1` |
| `spread` | Spread | 0.5 to 1.75 (step 0.01) | `1` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | host | Canvas 2D |
| `particles` | adaptive | 17,600 + rain + water |
| `passes` | fixed | 3 |
| `controls` | live | Speed + sparks + rain + turbulence + spread |
| `motion` | adaptive | Visibility + reduced motion |
| `assets` | fixed | None |

**Originally built from:** spark-badge.html — complete self-contained Canvas 2D particle scene

## Source files (in the ThreeUI repo)

- `src/shaders/spark-badge/spark-badge.html`
- `src/shaders/spark-badge/SparkBadge.tsx`

**Tags:** canvas, canvas2d, particles, badge, typography, rain, sparks, embers, curl noise, interactive
