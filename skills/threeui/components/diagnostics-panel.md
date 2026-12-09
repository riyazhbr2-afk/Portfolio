# Diagnostics Panel

**Category:** UI Elements · **Import:** `DiagnosticsPanel` · **Catalogue route:** `/ui-elements/diagnostics-panel` (live at https://threeui.com/ui-elements/diagnostics-panel)

Three diagnostic illustration variants — layered planes, node cubes, and a flowing mesh — each isolated without page chrome or copy.

Preview screenshot: `../previews/diagnostics-panel.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { DiagnosticsPanel } from "@designcodeio/threeui/components/DiagnosticsPanel";
import "@designcodeio/threeui/style.css";

<DiagnosticsPanel />
```

## How it works

- **Runtime:** Canvas 2D
- **Interaction:** Variant selection plus customizable speed, size, opacity, and palette
- **Render passes:** 1 active isolated Canvas 2D illustration
- **Assets:** No owned binary assets

## Variants (3)

| Variant | How to get it | What it is |
|---|---|---|
| Layered Planes (`layers`) | props `{"variant":"layers"}` | Five floating isometric planes with a highlighted top layer and a cropped scan-line core. |
| Node Cubes (`nodes`) | props `{"variant":"nodes"}` | Five synchronized wireframe cubes forming a softly animated diagnostic node cluster. |
| Flowing Mesh (`flow`) | props `{"variant":"flow"}` | An isometric wire mesh that continuously ripples around a focused central peak. |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `mode` | Mode | `dark`, `light` | `dark` |
| `speed` | Speed | 0 to 3 (step 0.01) | `1` |
| `size` | Size | 0.35 to 2.5 (step 0.01) | `1` |
| `opacity` | Opacity | 0.05 to 1 (step 0.01) | `1` |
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

## Source files (in the ThreeUI repo)

- `src/shaders/neuform-isolated/sources/diagnostics-panel.html`
- `src/shaders/neuform-isolated/NeuformBatchEffects.tsx`

**Tags:** canvas, canvas2d, ui, dashboard, diagnostics, diagrams, layers, nodes, cube, mesh, illustration
