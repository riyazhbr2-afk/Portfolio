# Wireframe Forms

**Category:** UI Elements · **Import:** `WireframeForms` · **Catalogue route:** `/ui-elements/wireframe-forms` (live at https://threeui.com/ui-elements/wireframe-forms)

A family of rotating wireframe forms, with the cube, crossed cylinders, and nested sphere isolated as individual variants.

Preview screenshot: `../previews/wireframe-forms.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { WireframeForms } from "@designcodeio/threeui/components/WireframeForms";
import "@designcodeio/threeui/style.css";

<WireframeForms />
```

## How it works

- **Runtime:** Canvas 2D
- **Interaction:** Three selectable shape variants with customizable speed, size, length, density, opacity, and palette
- **Render passes:** 1 isolated source pass
- **Assets:** No owned binary assets

## Variants (3)

| Variant | How to get it | What it is |
|---|---|---|
| Cube (`cube`) | props `{"variant":"cube"}` | The prismatic cube study isolated as a single rotating wireframe form. |
| Cylinders (`cylinders`) | props `{"variant":"cylinders"}` | The crossed logic cylinders isolated as a single rotating wireframe form. |
| Sphere (`sphere`) | props `{"variant":"sphere"}` | The nested icosahedral sphere isolated as a single rotating wireframe form. |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `mode` | Mode | `dark`, `light` | `dark` |
| `speed` | Speed | 0 to 3 (step 0.01) | `3` |
| `size` | Size | 0.35 to 2.5 (step 0.01) | `1` |
| `length` | Length | 0.35 to 2.5 (step 0.01) | `1` |
| `density` | Density | 0.25 to 2.5 (step 0.01) | `1` |
| `opacity` | Opacity | 0.05 to 1 (step 0.01) | `0.35` |
| `hue` | Hue | -180 to 180 (step 1) | `0` |
| `saturation` | Saturation | 0 to 2 (step 0.01) | `1` |
| `brightness` | Brightness | 0.35 to 1.65 (step 0.01) | `1` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `source` | fixed | Exact Neuform HTML |
| `focus` | host | Effect-only sandbox |
| `mode` | optional | dark \| light |
| `speed` | number | 1 |
| `size` | number | 1 |
| `length` | number | 1 |
| `density` | number | 1 |
| `opacity` | number | 1 |
| `palette` | optional | Final-frame grade |
| `assets` | fixed | No owned binary assets |
| `variant` | choice | Cube \| Cylinders \| Sphere |

## Source files (in the ThreeUI repo)

- `src/shaders/neuform-isolated/sources/wireframe-forms.html`
- `src/shaders/neuform-isolated/NeuformBatchEffects.tsx`

**Tags:** canvas, canvas2d, ui, wireframe, 3d, cube, cylinders, sphere, rotating, geometry, variants
