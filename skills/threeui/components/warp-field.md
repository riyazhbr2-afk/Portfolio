# Warp Field

**Category:** Three.js · **Import:** `WarpFieldBackground` · **Catalogue route:** `/three-js/warp-field` (live at https://threeui.com/three-js/warp-field)

Nexus’s focused hero warp: 400 emerald additive streaks and 40 luminous tiles streaming through an authored deep-space fog field.

Preview screenshot: `../previews/warp-field.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { WarpFieldBackground } from "@designcodeio/threeui/components/WarpFieldBackground";
import "@designcodeio/threeui/style.css";

<WarpFieldBackground />
```

## How it works

- **Runtime:** Three.js r128
- **Interaction:** Customizable speed, streaks, tiles, color, camera, and brightness
- **Render passes:** 1 Three.js scene render
- **Assets:** No external assets

## Variants (4)

| Variant | How to get it | What it is |
|---|---|---|
| Warp Field (`streaks`) | props `{}` | The original hero warp: 400 emerald streaks and 40 luminous tiles through deep-space fog. |
| Letter Storm (`letters`) | props `{"variant":"letters"}` | 160 tumbling glyphs wandering off the rails while the streak field keeps the corridor moving. |
| Keycap Drift (`keycaps`) | props `{"variant":"keycaps"}` | 72 lit mechanical keycaps tumbling through a 900-spark particle wake. |
| Hyperspace (`hyperspace`) | props `{"variant":"hyperspace"}` | 1,200 ice-blue streaks stretched down a scrolling tunnel toward a pulsing jump core. |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `speed` | Speed | 0 to 40 (step 0.5) | `15` |
| `streakOpacity` | Streaks | 0.05 to 1 (step 0.01) | `0.6` |
| `tileOpacity` | Payload | 0.05 to 1 (step 0.01) | `0.9` |
| `fov` | Camera | 45 to 110 (step 1) | `75` |
| `hue` | Hue | -180 to 180 (step 1) | `0` |
| `saturation` | Saturation | 0 to 2 (step 0.01) | `1` |
| `brightness` | Brightness | 0.4 to 2 (step 0.01) | `1` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | host | Three.js r128 |
| `variant` | optional | streaks \| letters \| keycaps \| hyperspace |
| `streaks` | fixed | 400 |
| `tiles` | fixed | 40 |
| `assets` | fixed | None |

**Originally built from:** Nexus-Edge-Compute.html — hero warp scene

## Source files (in the ThreeUI repo)

- `src/shaders/warp-field/warpFieldRenderer.ts`
- `src/shaders/warp-field/WarpFieldBackground.tsx`

**Tags:** threejs, three.js, 3d, webgl, particles, streaks, tiles, space, fog, emerald, warp, letters, glyphs, typography, keycaps, keyboard, hyperspace, tunnel, background
