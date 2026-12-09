# Engraved Certificate

**Category:** UI Elements · **Import:** `EngravedCertificate` · **Catalogue route:** `/ui-elements/engraved-certificate` (live at https://threeui.com/ui-elements/engraved-certificate)

A responsive engraved certificate: plate field, dual guilloche rosettes, and a drifting harmonic pass that auto-cycles through four cam states.

Preview screenshot: `../previews/engraved-certificate.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { EngravedCertificate } from "@designcodeio/threeui/components/EngravedCertificate";
import "@designcodeio/threeui/style.css";

<EngravedCertificate />
```

## How it works

- **Runtime:** Canvas 2D + DOM/CSS
- **Interaction:** Auto-cycled cam configurations + optional final-frame palette
- **Render passes:** 3 Canvas 2D engraving passes + DOM certificate
- **Assets:** No owned binary assets

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `hue` | Hue | -180 to 180 (step 1) | `0` |
| `saturation` | Saturation | 0 to 2 (step 0.01) | `1` |
| `brightness` | Brightness | 0.35 to 1.65 (step 0.01) | `1` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `source` | fixed | Exact Neuform HTML |
| `focus` | host | Effect-only sandbox |
| `palette` | optional | Final-frame grade |
| `assets` | fixed | No owned binary assets |

## Source files (in the ThreeUI repo)

- `src/shaders/neuform-isolated/sources/kinetic-lathe-certificate.html`
- `src/shaders/neuform-isolated/NeuformCraftEffects.tsx`

**Tags:** canvas, canvas2d, css, dom, ui, certificate, guilloche, engraving, rosette, vintage, responsive
