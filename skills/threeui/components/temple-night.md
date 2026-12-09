# Temple Night

**Category:** Three.js · **Import:** `TempleNightScene` · **Catalogue route:** `/three-js/temple-night` (live at https://threeui.com/three-js/temple-night)

Kage’s procedural Kyoto mountain temple after dark, with the exact authored architecture, rain, mist, leaves, pointer wisps, camera composition, and bloom pipeline.

Preview screenshot: `../previews/temple-night.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { TempleNightScene } from "@designcodeio/threeui/components/TempleNightScene";
import "@designcodeio/threeui/style.css";

<TempleNightScene />
```

## How it works

- **Runtime:** Three.js r149
- **Interaction:** Pointer parallax and world-space cursor wisps
- **Render passes:** 17 — scene + 16-pass bloom/composite pipeline
- **Assets:** No external scene assets

## Variants (1)

| Variant | How to get it | What it is |
|---|---|---|
| Temple Night (`temple-night`) | props `{"variant":"temple-night"}` | Kage’s procedural Kyoto mountain temple after dark, with the exact authored architecture, rain, mist, leaves, pointer wisps, camera composition, and bloom pipeline. |

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | host | Three.js r149 |
| `variant` | fixed | temple-night |
| `scene` | fixed | Procedural Kyoto mountain temple world |
| `post` | fixed | 16 authored passes |
| `interaction` | pointer | Parallax + motes |
| `pixelRatio` | adaptive | ≤ 1.8 |
| `assets` | fixed | None |

**Originally built from:** kage-github/index.html — procedural Three.js world

## Source files (in the ThreeUI repo)

- `src/shaders/temple-night/templeNightRenderer.js`
- `src/shaders/temple-night/TempleNightScene.tsx`

**Tags:** threejs, three.js, 3d, webgl, shader, architecture, japanese, temple, rain, mist, bloom, landscape, procedural
