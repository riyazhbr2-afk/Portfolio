# Liquid Metal Button

**Category:** Buttons · **Import:** `LiquidMetalButton` · **Catalogue route:** `/buttons/liquid-metal-button` (live at https://threeui.com/buttons/liquid-metal-button)

A prismatic liquid-metal control in Sign up pill, Liquid Orb, and configurable Play Circle variants, with pointer-following bloom and press ripples.

Preview screenshot: `../previews/liquid-metal-button.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { LiquidMetalButton } from "@designcodeio/threeui/components/LiquidMetalButton";
import "@designcodeio/threeui/style.css";

<LiquidMetalButton />
```

## How it works

- **Runtime:** Raw WebGL 2 + DOM/CSS
- **Interaction:** Hover, focus, pointer-dragged metal, faceted press ripples, and Enter/Space activation
- **Render passes:** Up to 20 — metal, crisp rim, adaptive softening, multi-radius bloom, and composite
- **Assets:** 1 exact authored HTML scene with remote Inter stylesheet and system-font fallback

## Variants (3)

| Variant | How to get it | What it is |
|---|---|---|
| Play Circle (`play-circle`) | props `{"variant":"play"}` | A compact icon-only play control with configurable finish, diameter, outline, and accessible label. |
| Sign up Pill (`pill`) | props `{"variant":"pill"}` | The original authored liquid-metal Sign up pill with its complete spectral field, bloom, pointer well, and faceted press ripple. |
| Liquid Orb (`circle`) | props `{"variant":"circle"}` | The exact liquid-metal WebGL field measured through a compact 56–72px circular plus control, preserving every original interaction and post-process pass. |

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | sandbox | Raw WebGL 2 + DOM/CSS |
| `control` | semantic | Native button |
| `variants` | fixed | Sign up Pill + Liquid Orb + configurable Play Circle |
| `geometry` | optional | 72–160 px circle + 1–8 px stroke |
| `appearance` | optional | Colored \| monotone |
| `content` | optional | Custom accessible name |
| `metal` | fixed | Spectral dispersion field |
| `post` | adaptive | Softening + bloom |
| `interaction` | pointer | Hover + drag + ripple |
| `pixelRatio` | adaptive | ≤ 2 |
| `motion` | adaptive | Reduced-motion freeze |
| `assets` | external | Inter stylesheet + fallback |

## Source files (in the ThreeUI repo)

- `src/shaders/liquid-metal-button/liquid-metal-button.html`
- `src/shaders/liquid-metal-button/LiquidMetalButton.tsx`

**Tags:** webgl2, webgl, glsl, shader, button, cta, liquid metal, metallic, chromatic, iridescent, dispersion, bloom, glow, ripple, hover, focus, keyboard, interactive, pointer, pill, circle, circular, orb, icon button, plus, play, play button, monotone, colored, diameter, stroke, custom text, dark, sign up, reduced motion, responsive, variants
