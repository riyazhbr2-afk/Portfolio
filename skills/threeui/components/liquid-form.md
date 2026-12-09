# Liquid Form

**Category:** Backgrounds · **Import:** `LiquidFormBackground` · **Catalogue route:** `/backgrounds/liquid-form` (live at https://threeui.com/backgrounds/liquid-form)

A centered silver ray-marched liquid form with authored studio reflections and pointer-responsive camera drift.

Preview screenshot: `../previews/liquid-form.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { LiquidFormBackground } from "@designcodeio/threeui/components/LiquidFormBackground";
import "@designcodeio/threeui/style.css";

<LiquidFormBackground />
```

## How it works

- **Runtime:** Raw WebGL
- **Interaction:** Smoothed pointer look-at plus customizable material, morph, and tint
- **Render passes:** 1 raw WebGL ray-march pass
- **Assets:** No external assets

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `speed` | Speed | 0 to 2 (step 0.01) | `1` |
| `morph` | Morph | 0 to 2 (step 0.01) | `1` |
| `noiseScale` | Noise scale | 0.4 to 2.5 (step 0.01) | `1` |
| `mouseAmount` | Pointer | 0 to 0.4 (step 0.01) | `0.15` |
| `metal` | Metal | 0.3 to 1.8 (step 0.01) | `1` |
| `camera` | Camera | 4 to 7 (step 0.1) | `5.5` |
| `tintHue` | Tint hue | 0 to 360 (step 1) | `220` |
| `tintAmount` | Tint | 0 to 1 (step 0.01) | `0` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | host | Raw WebGL |
| `steps` | fixed | 70 |
| `pixelRatio` | adaptive | ≤ 1.5 |

**Originally built from:** V-E-L-O-X-Quantum-Engineered.html — WebGL background

## Source files (in the ThreeUI repo)

- `src/shaders/liquid-form/liquidFormShaders.ts`
- `src/shaders/liquid-form/LiquidFormBackground.tsx`

**Tags:** webgl, glsl, shader, ray marching, raymarching, 3d, liquid, metallic, reflections, pointer, interactive
