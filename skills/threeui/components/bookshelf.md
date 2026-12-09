# Bookshelf

**Category:** Three.js · **Import:** `BookshelfScene` · **Catalogue route:** `/three-js/bookshelf` (live at https://threeui.com/three-js/bookshelf)

The exact seven-volume Bookshelf collection with its authored room, carousel shelf, individual cover artwork, foil, pages, inspection, opening, and page-turn system.

Preview screenshot: `../previews/bookshelf.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { BookshelfScene } from "@designcodeio/threeui/components/BookshelfScene";
import "@designcodeio/threeui/style.css";

<BookshelfScene />
```

## How it works

- **Runtime:** Three.js r165
- **Interaction:** Shelf navigation, volume selection, click-to-inspect, cover drag, paginated leaf drag, orbit, pan, and reset
- **Render passes:** 1 live scene render + PMREM environment bake
- **Assets:** 2 exact embedded owned atlases — cover artwork and walnut texture

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | host | Three.js r165 |
| `collection` | fixed | 7 authored volumes |
| `environment` | precompute | PMREM room |
| `interaction` | pointer | Inspect + cover + pages |
| `pixelRatio` | adaptive | ≤ 2 |
| `assets` | embedded | 2 exact owned atlases |

**Originally built from:** complete-shelf/index.html — exact seven volumes, seven cover crops, and complete renderer

## Source files (in the ThreeUI repo)

- `src/shaders/bookshelf/bookshelfRenderer.js`
- `src/shaders/bookshelf/BookshelfScene.tsx`

**Tags:** threejs, three.js, 3d, webgl, books, bookshelf, carousel, room, interaction, page turn, covers, product showcase
