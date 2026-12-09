# Sylva Living World

**Category:** Three.js · **Import:** `SylvaLivingWorldScene` · **Catalogue route:** `/three-js/sylva-living-world` (live at https://threeui.com/three-js/sylva-living-world)

The original procedural moss-root world with pale flowers, ferns, drifting pollen, scan light, and a landing butterfly.

Preview screenshot: `../previews/sylva-living-world.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { SylvaLivingWorldScene } from "@designcodeio/threeui/components/SylvaLivingWorldScene";
import "@designcodeio/threeui/style.css";

<SylvaLivingWorldScene />
```

## How it works

- **Runtime:** Three.js r149
- **Interaction:** Pointer-driven moss parting, camera parallax, pollen trails, scan-light entrance, and butterfly flight
- **Render passes:** 1 live Three.js scene render with procedural ShaderMaterials, CanvasTextures, and instancing
- **Assets:** No binary assets — the canonical HTML and local MIT Three.js runtime are carried as source

## Variants (1)

| Variant | How to get it | What it is |
|---|---|---|
| Living Green (`living-green`) | props `{"variant":"living-green"}` | The original procedural moss-root world with pale flowers, ferns, drifting pollen, scan light, and a landing butterfly. |

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | sandbox | Three.js r149 |
| `variant` | fixed | Living Green |
| `scene` | fixed | Moss roots |
| `presentation` | fixed | Scene only; source page UI removed |
| `interaction` | pointer | Moss response + pollen + parallax |
| `motion` | adaptive | Visibility + reduced motion |
| `pixelRatio` | adaptive | ≤ 2 |
| `assets` | fixed | No binary scene assets |

## Source files (in the ThreeUI repo)

- `src/shaders/sylva-living-world/SylvaLivingWorldScene.tsx`
- `src/shaders/sylva-living-world/sources/inner-green-3d.html`
- `src/shaders/sylva-living-world/sources/inner-green-assets/three.min.js`

**Tags:** threejs, three.js, 3d, webgl, glsl, shader, procedural, moss, roots, arch, ridge, forest, nature, green, ferns, flowers, sakura, cherry blossom, cherry tree, tree, branches, bark, grove, silhouette, backlit, petals, falling petals, maple, autumn, fall, leaves, red, amber, sequoia, redwood, conifer, needles, fog, mist, sunset, sky, pink, peach, pollen, butterfly, instancing, canvas texture, pointer, parallax, interactive, scan light, scene only, responsive, reduced motion, variants
