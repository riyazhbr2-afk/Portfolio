# Woven Cloth

**Category:** Three.js · **Import:** `WovenCloth` · **Catalogue route:** `/three-js/woven-cloth` (live at https://threeui.com/three-js/woven-cloth)

A Three.js woven-cloth simulation with Woven Cloth typography printed into its procedural textile so every letter deforms with the fabric, and three companion cloths woven around the same Verlet sheet.

Preview screenshot: `../previews/woven-cloth.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { WovenCloth } from "@designcodeio/threeui/components/WovenCloth";
import "@designcodeio/threeui/style.css";

<WovenCloth />
```

## How it works

- **Runtime:** Three.js r160
- **Interaction:** Variant selection; typography deforms with the authored textile motion + optional final-frame palette
- **Render passes:** 1 Three.js cloth scene pass per variant, plus a bright-pass bloom on the iridescent silk
- **Assets:** No owned binary assets

## Variants (4)

| Variant | How to get it | What it is |
|---|---|---|
| Woven Cloth (`woven-cloth`) | props `{}` | The packaged Neuform export, untouched: an ivory banner with a crimson hem and the Woven Cloth wordmark printed into the weave, pinned along its top edge. |
| Iridescent Silk (`iridescent`) | props `{"variant":"iridescent"}` | A five-harness satin under a painted studio environment: a thin-film interference layer whose thickness sweeps one full order across the width, so the colour travels o… |
| Atelier Flag (`atelier`) | props `{"variant":"atelier"}` | The same sheet cut and sewn: three linen panels joined by flat-felled seams and topstitching, an indigo heading tape on the hoist with brass grommets and a mast, hemme… |
| Washi Noren (`washi`) | props `{"variant":"washi"}` | An indigo-dyed kozo noren on a wooden rod, backlit through a shoji: laid and chain lines from the papermaking screen, a torn deckle edge cut by an alpha mask, and slit… |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `hue` | Hue | -180 to 180 (step 1) | `0` |
| `saturation` | Saturation | 0 to 2 (step 0.01) | `1` |
| `brightness` | Brightness | 0.35 to 1.65 (step 0.01) | `1` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `source` | fixed | Exact Neuform HTML for the base cloth |
| `variant` | optional | Woven Cloth \| Iridescent Silk \| Atelier Flag \| Washi Noren |
| `companions` | original | Three first-party documents; the packaged export is untouched |
| `focus` | host | Effect-only sandbox |
| `palette` | optional | Final-frame grade |
| `assets` | fixed | No owned binary assets |

## Source files (in the ThreeUI repo)

- `src/shaders/woven-cloth/WovenCloth.tsx`
- `src/shaders/neuform-isolated/NeuformCraftEffects.tsx`
- `src/shaders/neuform-isolated/sources/lumina-weavers-cloth.html`
- `src/shaders/woven-cloth/woven-cloth-iridescent.html`
- `src/shaders/woven-cloth/woven-cloth-atelier.html`
- `src/shaders/woven-cloth/woven-cloth-washi.html`

**Tags:** threejs, three.js, 3d, webgl, glsl, shader, cloth, fabric, textile, typography, deformation, simulation, procedural, animated
