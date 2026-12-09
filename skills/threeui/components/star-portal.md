# Shader Buttons

**Category:** Buttons · **Import:** `ShaderButtons` · **Catalogue route:** `/buttons/star-portal` (live at https://threeui.com/buttons/star-portal)

Six authored shader and canvas button treatments collected into one interactive family.

Preview screenshot: `../previews/star-portal.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { ShaderButtons } from "@designcodeio/threeui/components/ShaderButtons";
import "@designcodeio/threeui/style.css";

<ShaderButtons />
```

## How it works

- **Runtime:** Raw WebGL + Canvas 2D + CSS
- **Interaction:** Variant selection with authored pointer, hover, motion, and palette behavior
- **Render passes:** 1 selected shader, canvas, and CSS button composition
- **Assets:** No owned binary assets

## Variants (6)

| Variant | How to get it | What it is |
|---|---|---|
| Star Portal (`star-portal`) | props `{}` | Two drifting Canvas 2D star fields with an authored holographic pill button. |
| Ignition (`ignition-button`) | props `{"variant":"ignition-button"}`, or own component `IgnitionButton` | A raw-WebGL ambient field with a tactile ignition control. |
| Induction (`induction-button`) | props `{"variant":"induction-button"}`, or own component `InductionButton` | A kinetic ambient field paired with a raw-WebGL induction button. |
| Plasma (`plasma-button`) | props `{"variant":"plasma-button"}`, or own component `PlasmaButton` | A deep-blue laboratory field with a luminous plasma control. |
| Tactile (`tactile-button`) | props `{"variant":"tactile-button"}`, or own component `TactileButton` | A fluid ambient background with a tactile raw-WebGL button. |
| Thinking (`thinking-button`) | props `{"variant":"thinking-button"}`, or own component `ThinkingButton` | A luminous Canvas 2D trace orbiting a softly raised blue button. |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `mode` | Mode | `dark`, `light` | `dark` |
| `hue` | Hue | -180 to 180 (step 1) | `0` |
| `saturation` | Saturation | 0 to 2 (step 0.01) | `1` |
| `brightness` | Brightness | 0.35 to 1.65 (step 0.01) | `1` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `source` | fixed | Exact Neuform HTML |
| `focus` | host | Effect-only sandbox |
| `mode` | optional | dark \| light |
| `palette` | optional | Final-frame grade |
| `assets` | fixed | No owned binary assets |
| `variants` | fixed | Star Portal + Ignition + Induction + Plasma + Tactile + Thinking |

## Source files (in the ThreeUI repo)

- `src/shaders/shader-buttons/ShaderButtons.tsx`
- `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- `src/shaders/neuform-isolated/sources/imaginie-starfield.html`
- `src/shaders/neuform-isolated/sources/ignition-terminal.html`
- `src/shaders/neuform-isolated/sources/valence-core.html`
- `src/shaders/neuform-isolated/sources/aetheris-labs.html`
- `src/shaders/neuform-isolated/sources/nexus-tactile.html`
- `src/shaders/neuform-isolated/sources/thinking-button.html`

## Variant source files

- Ignition Button: `src/shaders/neuform-isolated/sources/ignition-terminal.html`
- Ignition Button: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Induction Button: `src/shaders/neuform-isolated/sources/valence-core.html`
- Induction Button: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Plasma Button: `src/shaders/neuform-isolated/sources/aetheris-labs.html`
- Plasma Button: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Tactile Button: `src/shaders/neuform-isolated/sources/nexus-tactile.html`
- Tactile Button: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Thinking Button: `src/shaders/neuform-isolated/sources/thinking-button.html`
- Thinking Button: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`

**Tags:** webgl, glsl, shader, canvas, canvas2d, css, button, shader buttons, cta, particles, stars, pill, holographic, ignition, induction, plasma, tactile, thinking, uploading, interactive, animated, variants
