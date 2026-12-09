# Article Headings

**Category:** Text Animation · **Import:** `TextAnimationCollection` · **Catalogue route:** `/text-animation/article-headings` (live at https://threeui.com/text-animation/article-headings)

Three expressive text treatments collected in one family: a chromatic intro, a particle wordmark, and an audio-reactive identity lockup.

Preview screenshot: `../previews/article-headings.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { TextAnimationCollection } from "@designcodeio/threeui/components/TextAnimationCollection";
import "@designcodeio/threeui/style.css";

<TextAnimationCollection />
```

## How it works

- **Runtime:** DOM/CSS + Canvas 2D
- **Interaction:** Authored text motion with responsive presentation, reduced-motion handling, and synchronized light/dark mode
- **Render passes:** Variant-dependent DOM/CSS or one to two Canvas 2D passes
- **Assets:** Exact embedded Fragment Mono font; all other sources and marks are bundled inline

## Variants (4)

| Variant | How to get it | What it is |
|---|---|---|
| Intro Text (`threeui-intro`) | props `{"variant":"threeui-intro"}`, or own component `ThreeUIIntro` | The opening chromatic ThreeUI wordmark assembly, isolated to its first authored beat. |
| Particle Wordmark (`particle-wordmark`) | props `{"variant":"particle-wordmark"}`, or own component `ParticleWordmark` | The Shaders wordmark materializes through a seeded field of drifting dots and squares. |
| Audio Wordmark (`audio-wordmark`) | props `{"variant":"audio-wordmark"}`, or own component `AudioWordmark` | Animated circular audio-bar fields paired with a compact ThreeUI wordmark and icon lockup. |
| Neon Typography (`neon-sign`) | own component `NeonTypography` | Hand-shaped neon lettering animated with a slow typographic breath and recurring electrical flicker — tubing geometry, electrodes, and bloom on a neutral field. |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `mode` | Mode | `dark`, `light` | `dark` |
| `duration` | Duration | 150 to 1600 (step 10) | `560` |
| `stagger` | Stagger | 0 to 500 (step 10) | `140` |
| `scrambleLength` | Scramble length | 1 to 20 (step 1) | `10` |
| `preserveChance` | Preserve | 0 to 1 (step 0.01) | `0.3` |
| `tailChance` | Tail noise | 0 to 1 (step 0.01) | `0.18` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | variant | DOM/CSS or Canvas 2D |
| `variants` | fixed | Intro \| Particle \| Audio |
| `mode` | optional | dark \| light |
| `motion` | adaptive | Reduced-motion aware |
| `assets` | bundled | Fragment Mono + inline source documents |

**Originally built from:** ascii-page-transition-v1.html — article headings and decode lifecycle

## Source files (in the ThreeUI repo)

- `src/shaders/article-headings/TextAnimationCollection.tsx`
- `src/shaders/article-headings/articleHeadingDecode.ts`
- `src/shaders/article-headings/ArticleHeadings.tsx`
- `src/shaders/neuform-isolated/sources/glassblown-neon.html`
- `src/shaders/neuform-isolated/sources/creator-studio-intro.html`
- `src/shaders/neuform-isolated/sources/epilude-footer.html`
- `src/shaders/neuform-isolated/sources/audio-wordmark.html`
- `src/shaders/neuform-isolated/NeuformCraftEffects.tsx`
- `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- `src/shaders/fonts/fragment-mono.woff2`

## Variant source files

- Intro Text: `src/shaders/neuform-isolated/sources/creator-studio-intro.html`
- Intro Text: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Particle Wordmark: `src/shaders/neuform-isolated/sources/epilude-footer.html`
- Particle Wordmark: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Audio Wordmark: `src/shaders/neuform-isolated/sources/audio-wordmark.html`
- Audio Wordmark: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Neon Typography: `src/shaders/neuform-isolated/sources/glassblown-neon.html`
- Neon Typography: `src/shaders/neuform-isolated/NeuformCraftEffects.tsx`

**Tags:** css, dom, canvas, canvas2d, typography, text animation, scramble, decode, heading, noise, editorial, neon, intro, particles, wordmark, audio, visualizer, light mode, dark mode, animated, variants
