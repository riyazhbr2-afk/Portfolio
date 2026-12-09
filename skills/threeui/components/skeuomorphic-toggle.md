# Skeuomorphic Toggle

**Category:** UI Elements · **Import:** `SkeuomorphicToggleCollection` · **Catalogue route:** `/ui-elements/skeuomorphic-toggle` (live at https://threeui.com/ui-elements/skeuomorphic-toggle)

Four takes on one switch: the preserved tactile skeuomorphic export plus flat modern, Three.js glass, and shader-lit treatments, each matching light and dark appearances automatically.

Preview screenshot: `../previews/skeuomorphic-toggle.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { SkeuomorphicToggleCollection } from "@designcodeio/threeui/components/SkeuomorphicToggleCollection";
import "@designcodeio/threeui/style.css";

<SkeuomorphicToggleCollection />
```

## How it works

- **Runtime:** DOM/CSS + Three.js + Raw WebGL
- **Interaction:** Click or keyboard switching, pointer-lit 3D variants, automatic site/system appearance with explicit light and dark overrides, plus customizable speed, size, opacity, and palette
- **Render passes:** 1 selected toggle pass
- **Assets:** No owned binary assets

## Variants (4)

| Variant | How to get it | What it is |
|---|---|---|
| Skeuomorphic (`skeuomorphic-toggle`) | props `{}` | The preserved packaged export: a tactile pill with an inset track and a raised sliding thumb. |
| Modern (`modern`) | props `{"variant":"modern"}` | A flat, hairline-edged switch with a stretching knob, a check-to-dash mark, and one soft accent pool. |
| Glass (`glass`) | props `{"variant":"glass"}` | An Apple-style Three.js capsule in transmissive glass, refracting a drifting colour field around a lit core. |
| Shader (`shader`) | props `{"variant":"shader"}` | A raw-WebGL switch drawn entirely in one fragment pass: plasma interior, streaming sparks, chromatic bloom, and a pointer-lit thumb. |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `mode` | Mode | `auto`, `dark`, `light` | `auto` |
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
| `mode` | optional | auto \| dark \| light |
| `speed` | number | 1 |
| `size` | number | 1 |
| `length` | number | 1 |
| `density` | number | 1 |
| `opacity` | number | 1 |
| `palette` | optional | Final-frame grade |
| `assets` | fixed | No owned binary assets |

## Source files (in the ThreeUI repo)

- `src/shaders/neuform-isolated/sources/skeuomorphic-toggle.html`
- `src/shaders/neuform-isolated/NeuformBatchEffects.tsx`
- `src/shaders/skeuomorphic-toggle/SkeuomorphicToggleCollection.tsx`
- `src/shaders/skeuomorphic-toggle/ModernToggle.tsx`
- `src/shaders/skeuomorphic-toggle/GlassToggle.tsx`
- `src/shaders/skeuomorphic-toggle/glassToggleScene.ts`
- `src/shaders/skeuomorphic-toggle/ShaderToggle.tsx`
- `src/shaders/skeuomorphic-toggle/shaderToggleScene.ts`
- `src/shaders/skeuomorphic-toggle/shaderToggleGlsl.ts`
- `src/shaders/skeuomorphic-toggle/toggleMode.ts`

**Tags:** css, dom, ui, toggle, switch, skeuomorphic, light mode, dark mode, interactive, control
