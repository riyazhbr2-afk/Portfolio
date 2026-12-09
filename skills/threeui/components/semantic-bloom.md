# Semantic Bloom

**Category:** Text Animation · **Import:** `SemanticBloom` · **Catalogue route:** `/text-animation/semantic-bloom` (live at https://threeui.com/text-animation/semantic-bloom)

A customizable Codex wordmark that draws a viscous particle organism toward its letters, illuminating the text as the network searches and reconnects.

Preview screenshot: `../previews/semantic-bloom.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { SemanticBloom } from "@designcodeio/threeui/components/SemanticBloom";
import "@designcodeio/threeui/style.css";

<SemanticBloom />
```

## How it works

- **Runtime:** Canvas 2D + DOM/CSS
- **Interaction:** Pointer attraction, live text and size controls, synchronized light/dark mode, visibility pausing, and reduced-motion still frame
- **Render passes:** 1 filtered Canvas 2D particle network over a DOM wordmark
- **Assets:** No external assets

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `mode` | Mode | `dark`, `light` | `dark` |
| `text` | Text | text | `"Codex"` |
| `size` | Text size | 0.55 to 1.6 (step 0.01) | `1` |
| `opacity` | Opacity | 0.1 to 1 (step 0.01) | `1` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `source` | fixed | Exact owner-selected HTML |
| `focus` | host | Centered semantic wordmark |
| `text` | optional | Codex |
| `mode` | optional | dark \| light |
| `size` | optional | 0.55–1.6 |
| `motion` | adaptive | Pointer + reduced-motion still |
| `assets` | fixed | None |

**Originally built from:** design-f0ebbe02-7d8a-41fd-9041-a1124185c27b.html — complete Organic Semantic Explorer source

## Source files (in the ThreeUI repo)

- `src/shaders/semantic-bloom/sources/design-f0ebbe02-7d8a-41fd-9041-a1124185c27b.html`
- `src/shaders/semantic-bloom/SemanticBloom.tsx`

**Tags:** canvas, canvas2d, css, dom, typography, text animation, wordmark, codex, organic, semantic, liquid, gooey, particles, network, pointer, interactive, light mode, dark mode, custom text
