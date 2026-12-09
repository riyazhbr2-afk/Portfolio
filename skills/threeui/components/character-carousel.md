# Character Carousel

**Category:** UI Elements · **Import:** `CharacterCarousel` · **Catalogue route:** `/ui-elements/character-carousel` (live at https://threeui.com/ui-elements/character-carousel)

Two authored editorial character-card carousels collected as a light filmstrip and a dark responsive wave.

Preview screenshot: `../previews/character-carousel.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { CharacterCarousel } from "@designcodeio/threeui/components/CharacterCarousel";
import "@designcodeio/threeui/style.css";

<CharacterCarousel />
```

## How it works

- **Runtime:** DOM + CSS
- **Interaction:** Pointer focus, wheel and arrow navigation, card selection, idle drift, responsive orientation, scale, speed, opacity, and palette
- **Render passes:** 1 selected responsive DOM/CSS card composition
- **Assets:** 4 embedded authored portrait JPEGs shared by both exact source documents

## Variants (2)

| Variant | How to get it | What it is |
|---|---|---|
| Filmstrip (`character-filmstrip`) | props `{"variant":"filmstrip"}`, or own component `CharacterFilmstrip` | A warm editorial card deck with framed portraits, numbered identity footers, paper grain, and a deep looping perspective rail. |
| Wave (`character-wave`) | props `{"variant":"wave"}`, or own component `CharacterWave` | A dark dimensional card wave with colored profile tiles, responsive horizontal-to-vertical motion, and orientation toggling. |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `speed` | Speed | 0 to 2.5 (step 0.01) | `1` |
| `scale` | Scale | 0.7 to 1.3 (step 0.01) | `1` |
| `opacity` | Opacity | 0.1 to 1 (step 0.01) | `1` |
| `hue` | Hue | -180 to 180 (step 1) | `0` |
| `saturation` | Saturation | 0 to 2 (step 0.01) | `1` |
| `brightness` | Brightness | 0.35 to 1.65 (step 0.01) | `1` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | host | Sandboxed authored DOM/CSS documents |
| `variant` | prop | "filmstrip" \| "wave" |
| `interaction` | input | pointer + wheel + keyboard + card focus |
| `lifecycle` | host | responsive + visibility-aware + reduced motion |

**Originally built from:** character-filmstrip.html — complete authored light filmstrip; character-wave.html — complete authored dark wave

## Source files (in the ThreeUI repo)

- `src/shaders/character-carousel/sources/character-filmstrip.html`
- `src/shaders/character-carousel/sources/character-wave.html`
- `src/shaders/character-carousel/CharacterCarousel.tsx`

## Variant source files

- Character Filmstrip: `src/shaders/character-carousel/sources/character-filmstrip.html`
- Character Filmstrip: `src/shaders/character-carousel/CharacterCarousel.tsx`
- Character Wave: `src/shaders/character-carousel/sources/character-wave.html`
- Character Wave: `src/shaders/character-carousel/CharacterCarousel.tsx`

**Tags:** css, dom, ui, carousel, filmstrip, wave, cards, portraits, characters, profiles, editorial, perspective, 3d, light mode, dark mode, pointer, wheel, keyboard, responsive, interactive, animated, variants
