# Brand Orbs

**Category:** UI Elements · **Import:** `BrandOrbs` · **Catalogue route:** `/ui-elements/brand-orbs` (live at https://threeui.com/ui-elements/brand-orbs)

Twenty-three animated brand marks rebuilt as small and medium dimensional dot orbs for AI status, product activity, and compact loading states.

Preview screenshot: `../previews/brand-orbs.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { BrandOrbs } from "@designcodeio/threeui/components/BrandOrbs";
import "@designcodeio/threeui/style.css";

<BrandOrbs />
```

## How it works

- **Runtime:** Canvas 2D
- **Interaction:** Twenty-three variants, small and medium presets, dark-first theme, speed, pause, reduced motion, visibility pause, and deterministic restart
- **Render passes:** 1 transparent Canvas 2D dot-lattice pass
- **Assets:** Embedded vector paths and procedural geometry; no external runtime assets

## Variants (23)

| Variant | How to get it | What it is |
|---|---|---|
| Claude Code (`claude`) | props `{}` | A warm radial spark burst that expands and contracts around a bright core. |
| OpenAI (`openai`) | props `{"variant":"openai"}` | An interlocking six-loop bloom traced as a rotating monochrome dot lattice. |
| Codex (`codex`) | props `{"variant":"codex"}` | A rounded command-prompt mark that breathes as a dimensional prompt blob. |
| Cursor (`cursor`) | props `{"variant":"cursor"}` | The Cursor arrow and frame resolved in dots with a timed click ripple. |
| Gemini (`gemini`) | props `{"variant":"gemini"}` | A four-point Gemini twinkle with orbiting light and a soft central pulse. |
| Figma (`figma`) | props `{"variant":"figma"}` | Five dot swatches morph through the familiar stacked Figma silhouette. |
| Framer (`framer`) | props `{"variant":"framer"}` | The folded Framer F rendered as shifting blue dot bands. |
| React (`react`) | props `{"variant":"react"}` | Three luminous electron ellipses orbit a bright React nucleus. |
| Swift (`swift`) | props `{"variant":"swift"}` | The Swift bird silhouette sweeps through a warm coral dot field. |
| DesignCode (`designcode`) | props `{"variant":"designcode"}` | The DesignCode monogram travels through a dense spherical dot field. |
| Aura (`aura`) | props `{"variant":"aura"}` | Aura's native asymmetric dot field carries an expanding halo of light. |
| DreamCut (`dreamcut`) | props `{"variant":"dreamcut"}` | Six tapered petals open, breathe, and rotate as a DreamCut bloom. |
| UI (`ui`) | props `{"variant":"ui"}` | A paneled interface window assembles from cool blue dot segments. |
| UX (`ux`) | props `{"variant":"ux"}` | A warm journey curve connects three pulsing experience nodes. |
| CSS (`css`) | props `{"variant":"css"}` | The CSS lettermark emerges as a purple scan moving through a rounded field. |
| iOS (`ios`) | props `{"variant":"ios"}` | The iOS wordmark is sampled into an even monochrome dot matrix. |
| Neuform (`neuform`) | props `{"variant":"neuform"}` | Eight directional Neuform chevrons rotate around a precise center. |
| GitHub (`github`) | props `{"variant":"github"}` | The Octocat silhouette appears as negative space inside a luminous orb. |
| X (`x`) | props `{"variant":"x"}` | The X mark is swept by a rotating highlight around its diagonal strokes. |
| Instagram (`instagram`) | props `{"variant":"instagram"}` | The Instagram camera mark glows through a violet-to-orange dot gradient. |
| Threads (`threads`) | props `{"variant":"threads"}` | The Threads loop is traced by an angular highlight sweep. |
| LinkedIn (`linkedin`) | props `{"variant":"linkedin"}` | The LinkedIn mark scans across a blue rounded-square field. |
| Email (`email`) | props `{"variant":"email"}` | A dimensional dotted envelope opens and sends a traveling signal. |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `size` | Size | `small`, `medium` | `medium` |
| `mode` | Mode | `dark`, `light` | `dark` |
| `speed` | Speed | 0.25 to 2 (step 0.05) | `1` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | host | Sandboxed authored Canvas 2D engine |
| `variants` | fixed | 23 brand marks |
| `size` | fixed | Small 20px \| Medium 56px (default) |
| `theme` | adaptive | Dark (default) \| Light |
| `motion` | adaptive | Speed \| Pause \| Reduced motion \| Visibility |
| `assets` | embedded | Vector paths + procedural dots |

**Originally built from:** brand-orbs-v2.html — complete authored specimen library

## Source files (in the ThreeUI repo)

- `src/shaders/brand-orbs/sources/brand-orbs-v2.html`
- `src/shaders/brand-orbs/BrandOrbs.tsx`

**Tags:** canvas, canvas2d, ui, loading, loader, status, spinner, agent, thinking, orb, dots, particles, brand, logo, claude, anthropic, openai, chatgpt, codex, cursor, gemini, google, figma, framer, react, swift, apple, designcode, aura, dreamcut, ux, css, ios, neuform, github, x, twitter, instagram, threads, meta, linkedin, email, small, 20px, medium, 56px, light mode, dark mode, dark default, reduced motion, animated, variants
