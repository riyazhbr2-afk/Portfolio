# Landscape

**Category:** Three.js · **Import:** `LandscapeScene` · **Catalogue route:** `/three-js/landscape` (live at https://threeui.com/three-js/landscape)

A tower-free procedural terrain whose light, sky, fog, stars, rain, lightning, snow, grass, and stones move through seven authored environment states.

Preview screenshot: `../previews/landscape.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { LandscapeScene } from "@designcodeio/threeui/components/LandscapeScene";
import "@designcodeio/threeui/style.css";

<LandscapeScene />
```

## How it works

- **Runtime:** Three.js r149
- **Interaction:** Pointer parallax, drag-to-orbit, wheel and pinch zoom, with cross-fading time and weather systems
- **Render passes:** 1 live Three.js render with a polar heightfield, instanced grass and stones, gradient sky, stars, and layered weather
- **Assets:** No external scene assets — the exact self-contained source carries its runtime and procedural systems

## Variants (7)

| Variant | How to get it | What it is |
|---|---|---|
| Sunrise (`sunrise`) | props `{"variant":"sunrise"}` | Low amber light crossing the grass and distant ridges under the source's warm morning sky. |
| Noon (`noon`) | props `{"variant":"noon"}` | Clear cool daylight with the terrain, moisture colours, stones, and grass at their most legible. |
| Sunset (`sunset`) | props `{"variant":"sunset"}` | The ridges and grass settle into long warm light beneath a deepening six-stop sky. |
| Night (`night`) | props `{"variant":"night"}` | Moonlit terrain beneath 39,200 stars constrained to the landscape camera's visible band. |
| Rain (`rain`) | props `{"variant":"rain"}` | Rain draws in the fog, darkens the ground into puddles, and throws small splashes across the field. |
| Storm (`storm`) | props `{"variant":"storm"}` | A dense sideways downpour over sunset light, with close fog and multi-stroke lightning flashes. |
| Snow (`snow`) | props `{"variant":"snow"}` | Wind-driven snow settles across the terrain, stones, and grass while a blizzard tightens the horizon. |

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | sandbox | Three.js r149 |
| `variant` | choice | Sunrise / Noon / Sunset / Night / Rain / Storm / Snow |
| `structure` | fixed | Tower-free terrain, grass, stones, sky, stars, and weather |
| `time` | choice | Morning / Noon / Sunset / Night |
| `weather` | choice | Clear / Rain / Storm / Snow |
| `camera` | pointer | Orbit + parallax + zoom |
| `pixelRatio` | adaptive | ≤ 2 |
| `assets` | fixed | No external scene assets |

## Source files (in the ThreeUI repo)

- `src/shaders/japanese-tower/Towers.html — exact upstream self-contained source`
- `scripts/generate-landscape.mjs — deterministic tower-free presentation adapter`
- `src/shaders/landscape/LandscapeScene.tsx`
- `public/landscape.html — generated scene-only package asset`

Files under `public/` are runtime assets: copy them into the app's `public/` at the same paths, or from `node_modules/@designcodeio/threeui/lib-dist/assets/`, or override `sourceUrl` / `assetBaseUrl`.

**Tags:** threejs, three.js, 3d, webgl, shader, landscape, terrain, heightfield, polar grid, grass, stones, sky, stars, time of day, sunrise, noon, sunset, night, weather, clear, rain, storm, lightning, snow, blizzard, fog, procedural, pointer, orbit, interactive, variants
