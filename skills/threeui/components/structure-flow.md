# Structure Flow

**Category:** Three.js · **Import:** `StructureFlowCollection` · **Catalogue route:** `/three-js/structure-flow` (live at https://threeui.com/three-js/structure-flow)

Thirteen authored Three.js field studies collected as one family, spanning particle domes, horizons, orbital systems, matrices, topology, fluid fields, embers, and vortexes.

Preview screenshot: `../previews/structure-flow.jpg` (captured from a local run; read it to see the look).

## Use it

```tsx
import { StructureFlowCollection } from "@designcodeio/threeui/components/StructureFlowCollection";
import "@designcodeio/threeui/style.css";

<StructureFlowCollection />
```

## How it works

- **Runtime:** Three.js r128–r160
- **Interaction:** Variant-specific pointer, motion, geometry, opacity, mask, and palette controls
- **Render passes:** 1–2 Three.js scene, point-cloud, or ShaderMaterial passes
- **Assets:** No external assets

## Variants (13)

| Variant | How to get it | What it is |
|---|---|---|
| Structure Flow (`structure-flow`) | props `{"variant":"structure-flow"}` | A masked white particle dome drifting across a dark field. |
| Emerald Horizon (`emerald-horizon`) | props `{"variant":"emerald-horizon"}`, or own component `EmeraldHorizonBackground` | A deep emerald shader glow rising from an organic moving horizon. |
| Orbital Sphere (`orbital-sphere`) | props `{"variant":"orbital-sphere"}`, or own component `OrbitalSphereBackground` | A violet particle synthesis sphere with encrypted orbital rings and luminous data nodes. |
| Dot Matrix (`dot-matrix`) | props `{"variant":"dot-matrix"}`, or own component `DotMatrixBackground` | A cyan breathing dot matrix with radial depth fade and smoothed pointer drift. |
| Expanse Field (`expanse-field`) | props `{"variant":"expanse-field"}`, or own component `ExpanseField` | A full-screen ShaderMaterial expanse isolated from its original editorial layout. |
| Logic Core (`logic-core`) | props `{"variant":"logic-core"}`, or own component `LogicCoreField` | An isometric platform, illuminated logic core, and orbiting nodes. |
| Dimensional Field (`dimensional-field`) | props `{"variant":"dimensional-field"}`, or own component `DimensionalField` | Dimensional architecture composed from two authored ShaderMaterials. |
| Data Field (`data-field`) | props `{"variant":"data-field"}`, or own component `DataField` | A global-data Three.js network visual isolated from its dashboard frame. |
| Topology Field (`topology-field`) | props `{"variant":"topology-field"}`, or own component `TopologyField` | A rotating topology graph with connected nodes and rhythmic point pulses. |
| Nebula (`nebula`) | props `{"variant":"nebula"}`, or own component `NebulaBackground` | An indigo FBM nebula with pointer drift, breathing light, and vignette. |
| Fluid Field (`fluid-field`) | props `{"variant":"fluid-field"}`, or own component `FluidFieldBackground` | A blue-violet animated fluid ShaderMaterial. |
| Ember Storm (`ember-storm`) | props `{"variant":"ember-storm"}`, or own component `EmberStorm` | A 12,000-particle ember vortex with additive heat grading and flicker. |
| Flux Vortex (`flux-vortex`) | props `{"variant":"flux-vortex"}`, or own component `FluxVortex` | A blooming particle vortex with spiral filaments and post-process glow. |

## Controls (pass as props)

| Prop | Label | Values | Default |
|---|---|---|---|
| `speed` | Speed | 0 to 3 (step 0.01) | `1` |
| `pointSize` | Point size | 0.02 to 0.2 (step 0.005) | `0.08` |
| `opacity` | Opacity | 0.05 to 1 (step 0.01) | `0.4` |
| `maskStart` | Mask start | 0 to 0.45 (step 0.01) | `0.2` |
| `maskSolid` | Mask solid | 0.3 to 0.8 (step 0.01) | `0.5` |

## Props contract

| Name | Type | Value |
|---|---|---|
| `renderer` | variant | Three.js r128–r160 |
| `variants` | fixed | 13 field studies |
| `controls` | adaptive | Renderer-specific |
| `assets` | fixed | None |

**Originally built from:** Axiom-Structure-Flow (2).html — Three.js background

## Source files (in the ThreeUI repo)

- `src/shaders/structure-flow/StructureFlowCollection.tsx`
- `src/shaders/structure-flow/structureFlowRenderer.ts`
- `src/shaders/structure-flow/StructureFlowBackground.tsx`
- `src/shaders/emerald-horizon/EmeraldHorizonBackground.tsx`
- `src/shaders/orbital-sphere/OrbitalSphereBackground.tsx`
- `src/shaders/dot-matrix/DotMatrixBackground.tsx`
- `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- `src/shaders/neuform-isolated/NeuformCraftEffects.tsx`
- `src/shaders/neuform-isolated/NeuformBatchEffects.tsx`

## Variant source files

- Emerald Horizon: `src/shaders/emerald-horizon/emeraldHorizonShaders.ts`
- Emerald Horizon: `src/shaders/emerald-horizon/EmeraldHorizonBackground.tsx`
- Orbital Sphere: `src/shaders/orbital-sphere/orbitalSphereRenderer.ts`
- Orbital Sphere: `src/shaders/orbital-sphere/OrbitalSphereBackground.tsx`
- Dot Matrix: `src/shaders/dot-matrix/dotMatrixShaders.ts`
- Dot Matrix: `src/shaders/dot-matrix/DotMatrixBackground.tsx`
- Expanse Field: `src/shaders/neuform-isolated/sources/digital-expanse.html`
- Expanse Field: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Logic Core: `src/shaders/neuform-isolated/sources/platform-core.html`
- Logic Core: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Dimensional Field: `src/shaders/neuform-isolated/sources/vanguard-dimensional.html`
- Dimensional Field: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Data Field: `src/shaders/neuform-isolated/sources/vertex-9.html`
- Data Field: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Topology Field: `src/shaders/neuform-isolated/sources/nexus-topology.html`
- Topology Field: `src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx`
- Nebula: `src/shaders/neuform-isolated/sources/julian-vance-nebula.html`
- Nebula: `src/shaders/neuform-isolated/NeuformCraftEffects.tsx`
- Fluid Field: `src/shaders/neuform-isolated/sources/aura-ui-fluid.html`
- Fluid Field: `src/shaders/neuform-isolated/NeuformCraftEffects.tsx`
- Ember Storm: `src/shaders/neuform-isolated/sources/aeonix-ember-storm.html`
- Ember Storm: `src/shaders/neuform-isolated/NeuformCraftEffects.tsx`
- Flux Vortex: `src/shaders/neuform-isolated/sources/flux-vortex.html`
- Flux Vortex: `src/shaders/neuform-isolated/NeuformBatchEffects.tsx`

**Tags:** threejs, three.js, 3d, webgl, shader, particles, dome, monochrome, background, drift, horizon, orbital, matrix, expanse, logic core, dimensional, data, topology, nebula, fluid, embers, vortex, collection, variants
