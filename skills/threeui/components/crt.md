# CRT

**Category:** Backgrounds · **Import:** `CrtBackground` · **Catalogue route:** `/backgrounds/crt` (live at https://threeui.com/backgrounds/crt)

One sharpened curved-glass CRT tube driving four screens: the Matrix-era boot terminal, a monochrome film leader, a noise-torn blue signal fault, and an 8-bit console title.

Preview screenshot: `../previews/crt.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { CrtBackground } from "@designcodeio/threeui/components/CrtBackground";
import "@designcodeio/threeui/style.css";

<CrtBackground />
```

## How it works

- **Runtime:** Raw WebGL + Canvas 2D
- **Interaction:** Selectable screen style plus customizable boot speed, CRT motion, hue, brightness, and opacity
- **Render passes:** 2 — Canvas 2D screen texture + raw WebGL CRT composite
- **Assets:** No external assets

## Variants (4)

| Variant | How to get it | What it is |
|---|---|---|
| Terminal (`terminal`) | props `{"variant":"terminal"}` | The authored 19-row Zion boot log typing itself onto green phosphor, now resolved at the full backing resolution so the glyph cores stay crisp behind the grille. |
| Cinematic (`cinematic`) | props `{"variant":"cinematic"}` | A monotone academy leader: letterboxed frame, sweeping countdown dial, scrolling film perforations, registration marks, and a running 24 fps timecode graded to pure lu… |
| Blue Screen (`blue-screen`) | props `{"variant":"blue-screen"}` | A retro signal-fault panel on saturated broadcast blue, torn by shader-side transport noise: per-row jitter, a rolling dropout band, head-switching scramble, and heavy… |
| Nintendo (`nintendo`) | props `{"variant":"nintendo"}` | An 8-bit console title screen drawn on a 320×180 grid with a hand-authored 5×7 pixel font and nearest-neighbour upscale, so every sprite, brick, and letter lands on a … |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `speed` | CRT speed | 0 to 2 (step 0.01) | `1` |
| `typeSpeed` | Type speed | 0 to 3 (step 0.01) | `1` |
| `motion` | Motion | 0 to 2 (step 0.01) | `1` |
| `hue` | Hue | -180 to 180 (step 1) | `0` |
| `saturation` | Saturation | 0 to 2 (step 0.01) | `1` |
| `brightness` | Brightness | 0.4 to 1.8 (step 0.01) | `1` |
| `opacity` | Opacity | 0.1 to 1 (step 0.01) | `1` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | host | Raw WebGL + Canvas 2D |
| `variants` | fixed | Terminal \| Cinematic \| Blue Screen \| Nintendo |
| `backing` | adaptive | ≤ 1920 px, ≤ 2 DPR |
| `assets` | fixed | None |

**Originally built from:** ZION-Construct-Initialization (1).html — complete CRT background

## Source files (in the ThreeUI repo)

- `src/shaders/crt/crtRenderer.ts`
- `src/shaders/crt/crtShaders.ts`
- `src/shaders/crt/crtScreens.ts`
- `src/shaders/crt/CrtBackground.tsx`

**Tags:** webgl, glsl, shader, canvas, canvas2d, crt, terminal, matrix, scanlines, aperture grille, phosphor, curvature, text texture, retro, screen, monitor, variants, cinematic, monotone, monochrome, film leader, academy leader, countdown, letterbox, timecode, blue screen, signal fault, vhs, static, glitch, tracking noise, dropout, nintendo, 8-bit, nes, pixel art, pixel font, sprite, title screen, attract mode, arcade, game
