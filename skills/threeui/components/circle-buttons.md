# Circle Buttons

**Category:** Buttons · **Import:** `CircleButtons` · **Catalogue route:** `/buttons/circle-buttons` (live at https://threeui.com/buttons/circle-buttons)

Three compact circular icon controls using the exact Dark Glass, Launch, and Dot Border material systems.

Preview screenshot: `../previews/circle-buttons.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { CircleButtons } from "@designcodeio/threeui/components/CircleButtons";
import "@designcodeio/threeui/style.css";

<CircleButtons />
```

## How it works

- **Runtime:** DOM + CSS
- **Interaction:** Source-faithful hover and press behavior, focus-visible ring, reduced-motion fallback, and adaptive light/dark palette
- **Render passes:** 1 layered DOM/CSS circle composition
- **Assets:** Inline SVG icons; no external runtime assets

## Variants (3)

| Variant | How to get it | What it is |
|---|---|---|
| Play (`play`) | props `{}` | The Dark Glass rectangle reduced to a compact circle with its original charcoal surface, masked edge, and moving conic light. |
| Plus (`plus`) | props `{"variant":"plus"}` | The Launch rectangle's exact amber gradient, 4px base, soft aura, and 2px pressed state around a centered plus glyph. |
| Mail (`mail`) | props `{"variant":"mail"}` | The Dot Border rectangle's transparent face, blue hover fill, four moving corner dots, and sequential dashed frame around a mail glyph. |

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
| `renderer` | host | Semantic button + scoped layered CSS |
| `variants` | fixed | Play + Plus + Mail |
| `materials` | fixed | Dark Glass + Launch + Dot Border |
| `size` | responsive | 56–72px diameter |
| `theme` | adaptive | Dark (default) \| Light |
| `interaction` | adaptive | Hover \| Focus \| Press \| Disabled \| Reduced motion |
| `assets` | embedded | Three inline SVG icons |

## Source files (in the ThreeUI repo)

- `src/shaders/circle-buttons/CircleButtons.tsx`
- `src/shaders/circle-buttons/circle-buttons.css`

**Tags:** css, dom, button, icon button, circle, circular, round, play, video, media control, plus, add, create, mail, email, send, glass, glassmorphism, amber, gold, dot border, dashed border, tactile, hover, focus, press, disabled, reduced motion, light mode, dark mode, responsive, animated, variants
