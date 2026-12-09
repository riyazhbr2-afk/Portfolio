# Uplink Loader

**Category:** CSS · **Import:** `UplinkLoader` · **Catalogue route:** `/css/uplink-loader` (live at https://threeui.com/css/uplink-loader)

A cinematic secure-uplink loader with stepped progress, illuminated telemetry ticks, neon readouts, technical corner markers, mirrored side rails, scanlines, and procedural grain.

Preview screenshot: `../previews/uplink-loader.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { UplinkLoader } from "@designcodeio/threeui/components/UplinkLoader";
import "@designcodeio/threeui/style.css";

<UplinkLoader />
```

## How it works

- **Runtime:** DOM + CSS + JavaScript
- **Interaction:** Autonomous stepped progress sequence with phase labels, completion hold, and reset glitch
- **Render passes:** 1 DOM/CSS loader composition
- **Assets:** No owned binary assets

## Props contract

| Name | Type | Value |
|---|---|---|
| `source` | fixed | Exact owner-selected HTML |
| `renderer` | sandbox | DOM + CSS + JavaScript |
| `layout` | responsive | 1200 × 800 stage scaled to fit |
| `motion` | autonomous | Stepped progress + completion hold + reset |
| `assets` | fixed | No owned binary assets |

## Source files (in the ThreeUI repo)

- `src/shaders/uplink-loader/uplink-loader.html`
- `src/shaders/uplink-loader/UplinkLoader.tsx`

**Tags:** css, dom, javascript, ui, loading, loader, progress, uplink, telemetry, technical, sci-fi, terminal, green, neon, scanlines, grain, animated, dark mode, responsive
