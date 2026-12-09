# Country Towers

**Category:** Three.js · **Import:** `JapaneseTowerLandscape` · **Catalogue route:** `/three-js/japanese-tower` (live at https://threeui.com/three-js/japanese-tower)

Six country-specific towers assembling above a procedural landscape: Japanese, Chinese, Vietnamese, Thai, Khmer, and Ottoman.

Preview screenshot: `../previews/japanese-tower.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { JapaneseTowerLandscape } from "@designcodeio/threeui/components/JapaneseTowerLandscape";
import "@designcodeio/threeui/style.css";

<JapaneseTowerLandscape />
```

## How it works

- **Runtime:** Three.js r149 + Canvas 2D
- **Interaction:** Country selection, automatic 4.4-second construction, pointer orbit, hover parallax, pinch and wheel zoom, and camera reset
- **Render passes:** 1 live Three.js scene render with six authored architecture builders and procedural CanvasTexture generation
- **Assets:** 1 exact self-contained authored HTML scene with six country architectures, embedded Three.js runtime, procedural landscape, and texture set

## Variants (6)

| Variant | How to get it | What it is |
|---|---|---|
| Japan (`japan`) | props `{"country":"japan"}` | A Japanese tenshu with an ishigaki stone base, plastered storeys, and flying tiled eaves. |
| China (`china`) | props `{"country":"china"}` | A Chinese pagoda in vermilion lacquer and green glaze beneath a gilt finial. |
| Vietnam (`vietnam`) | props `{"country":"vietnam"}` | A Vietnamese tháp with seven octagonal Huế lime-wash storeys and lifted tiled eaves. |
| Thailand (`thailand`) | props `{"country":"thailand"}` | A Thai prang rising from a stepped plinth into a richly detailed gold spire. |
| Cambodia (`cambodia`) | props `{"country":"cambodia"}` | A Khmer prasat on laterite terraces with a redented sanctuary and diminishing sandstone tiers. |
| Turkey (`turkey`) | props `{"country":"turkey"}` | An Ottoman mosque with limestone ashlar, İznik tile, a lead dome, and twin pencil minarets. |

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | sandbox | Three.js r149 |
| `country` | variant | Japan / China / Vietnam / Thailand / Cambodia / Turkey |
| `structure` | fixed | Six authored procedural architectures |
| `landscape` | fixed | Terrain + mountains + grass + stones |
| `camera` | pointer | Orbit + parallax + zoom |
| `pixelRatio` | adaptive | ≤ 2 |
| `assets` | embedded | Runtime + texture set |

**Originally built from:** Towers.html — complete self-contained Three.js tower and landscape scene

## Source files (in the ThreeUI repo)

- `src/shaders/japanese-tower/Towers.html`
- `src/shaders/japanese-tower/JapaneseTowerLandscape.tsx`
- `public/japanese-tower.html — generated scene-only package asset`

Files under `public/` are runtime assets: copy them into the app's `public/` at the same paths, or from `node_modules/@designcodeio/threeui/lib-dist/assets/`, or override `sourceUrl` / `assetBaseUrl`.

**Tags:** threejs, three.js, 3d, webgl, shader, canvas, canvas2d, landscape, architecture, tower, procedural, japanese, chinese, vietnamese, thai, khmer, ottoman, japan, china, vietnam, thailand, cambodia, turkey, pagoda, tenshu, prang, prasat, mosque
