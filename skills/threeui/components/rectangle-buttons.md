# Rectangle Buttons

**Category:** Buttons · **Import:** `RectangleButtons` · **Catalogue route:** `/buttons/rectangle-buttons` (live at https://threeui.com/buttons/rectangle-buttons)

Twenty-two authored rectangle-button and animated CTA treatments collected into one family.

Preview screenshot: `../previews/rectangle-buttons.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { RectangleButtons } from "@designcodeio/threeui/components/RectangleButtons";
import "@designcodeio/threeui/style.css";

<RectangleButtons />
```

## How it works

- **Runtime:** DOM + CSS
- **Interaction:** Variant selection with authored hover, focus, motion, and palette behavior
- **Render passes:** 1 selected DOM/CSS button composition
- **Assets:** 5 local SF Pro font subsets + 1 authored remote portrait reference

## Variants (22)

| Variant | How to get it | What it is |
|---|---|---|
| Dark Glass (`dark-pill`) | props `{}` | A deep charcoal glass rectangle with a softly revolving inner highlight and restrained metallic type. |
| Launch Button (`launch-button`) | props `{"variant":"launch-button"}`, or own component `LaunchButton` | A warm amber launch control with tactile depth, a soft aura, and a compact lightning icon. |
| Dot Border Button (`dot-border-button`) | props `{"variant":"dot-border-button"}`, or own component `DotBorderButton` | A bright creation CTA framed by four corner dots and sequentially drawn dashed border segments. |
| Floating Dots CTA (`floating-dots-cta`) | props `{"variant":"floating-dots-cta"}`, or own component `FloatingDotsCta` | A saturated blue CTA with a glass highlight and a continuous stream of floating light points. |
| Sliding Text CTA (`sliding-text-cta`) | props `{"variant":"sliding-text-cta"}`, or own component `SlidingTextCta` | A dark rectangle CTA whose label slides, blurs, and resolves into a crisp duplicate on hover. |
| Gradient Beam CTA (`gradient-beam-cta`) | props `{"variant":"gradient-beam-cta"}`, or own component `GradientBeamCta` | A dark builder CTA with a rotating orange edge beam, drifting dot texture, and responsive glow. |
| Gradient Pill Button (`gradient-pill-button`) | props `{"variant":"gradient-pill-button"}`, or own component `GradientPillButton` | A restrained metallic lesson control with a masked gradient edge, soft elevation, and arrow icon. |
| Generate Button (`generate-button`) | props `{"variant":"generate-button"}`, or own component `GenerateButton` | A glossy generate control with prismatic borders, animated lettering, and an illuminated sparkle icon. |
| Glassmorphism CTA (`glassmorphism-cta`) | props `{"variant":"glassmorphism-cta"}`, or own component `GlassmorphismCta` | A glass CTA with a revolving highlight, advisor portrait, and a glowing generative-action icon. |
| Spinning Border Button (`spinning-border-button`) | props `{"variant":"spinning-border-button"}`, or own component `SpinningBorderButton` | A compact graphite CTA that replaces its static edge with a rotating white border beam on hover. |
| Gradient CTA (`gradient-cta`) | props `{"variant":"gradient-cta"}`, or own component `GradientCta` | A sunlit amber CTA with inset highlights, deep elevation, and a rising hover sheen. |
| Lumen CTA (`lumen-cta`) | props `{"variant":"lumen-cta"}`, or own component `LumenCta` | The authored six-stop violet gradient pill with its inner highlight, cast glow, and trailing open ring. |
| Lumen CTA Ghost (`lumen-cta-ghost`) | props `{"variant":"lumen-cta-ghost"}` | The authored sibling pill with the same geometry, a blurred glass fill, and a hairline outline. |
| Trochil Signal (`trochil-signal`) | props `{"variant":"trochil-signal"}` | The selected Trochil request-access treatment: a restrained black technical rectangle with a fine lit edge and passing warm signal sheen. |
| Attune Thermal (`attune-thermal`) | props `{"variant":"attune-thermal"}` | The selected Attune primary action with a compact orange thermal gradient, inset highlight, grounded glow, and chevron. |
| Tideform Outline (`tideform-outline`) | props `{"variant":"tideform-outline"}` | The selected Tideform action: a square technical outline with tracked mono type, warm hover state, and a long directional arrow. |
| Understory Arrow Pill (`understory-arrow-pill`) | props `{"variant":"understory-arrow-pill"}` | The selected Understory action with a violet capsule surface and an inset paper-toned circular arrow endcap. |
| Meridian Keycap Primary (`meridian-keycap-primary`) | props `{"variant":"meridian-keycap-primary"}` | The selected Meridian primary action rebuilt as a blue illuminated keycap with a physical base, LED, and pressed hover travel. |
| Meridian Keycap Secondary (`meridian-keycap-secondary`) | props `{"variant":"meridian-keycap-secondary"}` | The selected Meridian secondary action using the same tactile keycap geometry in its graphite night-side treatment. |
| Halvorsen Arrow Pill (`halvorsen-arrow-pill`) | props `{"variant":"halvorsen-arrow-pill"}` | The selected Halvorsen action: the shared editorial arrow-pill structure recut as a bone-white capsule with a black inset arrow disc. |
| Aster Glass Access (`aster-glass-access`) | props `{"variant":"aster-glass-access"}` | The compact Aster navigation action with a translucent smoke surface, masked crystalline edge, top sheen, and restrained hover lift. |
| Aster Glass Arrow (`aster-glass-arrow`) | props `{"variant":"aster-glass-arrow"}` | The Aster primary CTA using the same glass material with a bordered inset chip and a directional arrow that advances on hover. |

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
| `renderer` | host | React DOM + scoped CSS |
| `source` | fixed | Owner-selected reference HTML |
| `theme` | fixed | Dark |
| `layout` | responsive | Container-relative 16:9 composition |
| `motion` | adaptive | Reduced-motion safe |
| `assets` | owned | Local fonts and illustrations |
| `variants` | fixed | Dark Glass + Launch + Dot Border + Floating Dots + Sliding Text + Gradient Beam + Gradient Pill + Generate + Glassmorphism + Spinning Border + Gradient + Lumen CTA + Lumen CTA Ghost + Trochil Signal + Attune Thermal + Tideform Outline + Understory Arrow Pill + Meridian Keycap Primary + Meridian Keycap Secondary + Halvorsen Arrow Pill + Aster Glass Access + Aster Glass Arrow |

**Originally built from:** remote-control.html — shared button treatment; halftone-bloom.html — Aster glass access and arrow CTA treatments

## Source files (in the ThreeUI repo)

- `src/shaders/rectangle-buttons/RectangleButtons.tsx`
- `src/shaders/section-elements/SectionElements.tsx`
- `src/shaders/section-elements/section-elements.css`
- `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- `src/shaders/neuform-isolated/sources/launch-button.html`
- `src/shaders/neuform-isolated/sources/dot-border-button.html`
- `src/shaders/neuform-isolated/sources/floating-dots-cta.html`
- `src/shaders/neuform-isolated/sources/sliding-text-cta.html`
- `src/shaders/neuform-isolated/sources/gradient-beam-cta.html`
- `src/shaders/neuform-isolated/sources/gradient-pill-button.html`
- `src/shaders/neuform-isolated/sources/generate-button.html`
- `src/shaders/neuform-isolated/sources/glassmorphism-cta.html`
- `src/shaders/neuform-isolated/sources/spinning-border-button.html`
- `src/shaders/neuform-isolated/sources/gradient-cta.html`
- `src/shaders/lumen-cta/LumenCta.tsx`
- `src/shaders/lumen-cta/lumen-cta.css`
- `src/shaders/lumen-cta/sources/lumen.html`

## Variant source files

- Sliding Text CTA: `src/shaders/neuform-isolated/sources/sliding-text-cta.html`
- Sliding Text CTA: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Floating Dots CTA: `src/shaders/neuform-isolated/sources/floating-dots-cta.html`
- Floating Dots CTA: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Launch Button: `src/shaders/neuform-isolated/sources/launch-button.html`
- Launch Button: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Dot Border Button: `src/shaders/neuform-isolated/sources/dot-border-button.html`
- Dot Border Button: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Gradient CTA: `src/shaders/neuform-isolated/sources/gradient-cta.html`
- Gradient CTA: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Spinning Border Button: `src/shaders/neuform-isolated/sources/spinning-border-button.html`
- Spinning Border Button: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Glassmorphism CTA: `src/shaders/neuform-isolated/sources/glassmorphism-cta.html`
- Glassmorphism CTA: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Generate Button: `src/shaders/neuform-isolated/sources/generate-button.html`
- Generate Button: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Gradient Pill Button: `src/shaders/neuform-isolated/sources/gradient-pill-button.html`
- Gradient Pill Button: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Gradient Beam CTA: `src/shaders/neuform-isolated/sources/gradient-beam-cta.html`
- Gradient Beam CTA: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Lumen CTA: `src/shaders/lumen-cta/LumenCta.tsx`
- Lumen CTA: `src/shaders/lumen-cta/lumen-cta.css`
- Lumen CTA: `src/shaders/lumen-cta/sources/lumen.html`

**Tags:** css, dom, button, cta, rectangle, rectangular, glass, glassmorphism, dark glass, gradient border, inset arrow chip, halftone bloom, aster, dot border, technical outline, launch, amber, tactile, keycap, arrow pill, trochil, attune, tideform, understory, meridian, halvorsen, hover, focus, press, light mode, dark mode, animated, variants, dark pill legacy
