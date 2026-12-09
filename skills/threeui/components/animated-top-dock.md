# Animated Top Dock

**Category:** CSS · **Import:** `AnimatedTopDock` · **Catalogue route:** `/css/animated-top-dock` (live at https://threeui.com/css/animated-top-dock)

Sable’s proximity-spring menu in four fits: the authored centred dock, a modern command bar, a fitted pixel-terminal strip, and a vertical refracting Three.js glass rail.

Preview screenshot: `../previews/animated-top-dock.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { AnimatedTopDock } from "@designcodeio/threeui/components/AnimatedTopDock";
import "@designcodeio/threeui/style.css";

<AnimatedTopDock />
```

## How it works

- **Runtime:** DOM + CSS + WebGL + Three.js r128
- **Interaction:** Pointer proximity, keyboard focus, active selection, pointer parallax, reduced motion, and mobile static mode
- **Render passes:** 1 spring layout pass across every dock item, plus 1 shader pass on the pixel and glass variants
- **Assets:** Exact embedded Fragment Mono font extracted from the authored source

## Variants (4)

| Variant | How to get it | What it is |
|---|---|---|
| Sable Dock (`sable`) | props `{"variant":"sable"}` | The authored Sable dock: a centred glass capsule whose items spring downward and widen as the pointer crosses them. |
| Command Bar (`modern`) | props `{"variant":"modern"}` | An inset modern header: wordmark on the left, the proximity dock centred on the bar’s midline, and a paired sign-in and gradient call to action on the right. |
| Pixel Terminal (`retro`) | props `{"variant":"retro"}` | A fitted terminal strip: the menu cells own the whole bar and trade width with each other, over a WebGL noise field quantised through an 8×8 ordered dither into an eig… |
| Liquid Glass (`glass`) | props `{"variant":"glass"}` | A vertical glass rail whose proximity field runs down the y axis, over a Three.js bead field that refracts the backdrop in screen space with per-channel dispersion and… |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `proximity` | Proximity | 60 to 220 (step 1) | `122` |
| `spring` | Spring | 0.05 to 0.35 (step 0.01) | `0.19` |
| `damping` | Damping | 0.4 to 0.9 (step 0.01) | `0.7` |
| `widthGrowth` | Width growth | 4 to 32 (step 1) | `17` |
| `heightGrowth` | Height growth | 4 to 28 (step 1) | `16` |
| `drop` | Drop | 0 to 12 (step 0.5) | `3.5` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | variant | DOM + CSS, raw WebGL, or Three.js r128 |
| `variant` | optional | sable \| modern \| retro \| glass |
| `fit` | variant | centred \| horizontal \| vertical |
| `items` | fixed | 1 brand + 5 menu items |
| `proximity` | default | 122 px |
| `spring` | default | 0.19 / 0.70 |
| `motion` | adaptive | Pointer + focus + reduced motion |

**Originally built from:** ascii-page-transition-v1.html — exact top menu dock

## Source files (in the ThreeUI repo)

- `src/shaders/animated-top-dock/topDockController.ts`
- `src/shaders/animated-top-dock/AnimatedTopDock.tsx`
- `src/shaders/animated-top-dock/retroPixelField.ts`
- `src/shaders/animated-top-dock/glassParticleField.ts`
- `src/shaders/fonts/fragment-mono.woff2`

**Tags:** css, dom, ui, navigation, dock, spring, glass, liquid glass, proximity, responsive, menu, top menu, header, navbar, command bar, logo, cta, animated, modern, retro, pixel, pixel art, dither, shader, glsl, webgl, noise, threejs, three.js, 3d, refraction, dispersion, particles, variants, hover, pointer, interactive, dark mode
