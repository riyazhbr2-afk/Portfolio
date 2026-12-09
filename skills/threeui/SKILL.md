---
name: threeui
description: Pick and add ready-made ThreeUI Community components (Meng To, MIT) to a website — 43 components with 104 variants: full landing pages, 3D heroes, Three.js scenes, WebGL/canvas backgrounds, animated text, buttons, UI elements and CSS pieces. Use when building or restyling a landing page, hero, background, CTA button or animated section and a premade 3D/shader/motion section would help, when the user names a ThreeUI component (Kage, Sylva, Sketchbook, Constellation Field, Liquid Metal Button…), or asks for threeui.com / @designcodeio/threeui.
---

# ThreeUI components

ThreeUI Community is a free, open-source (MIT) library of React components from Meng To:
`@designcodeio/threeui` on npm, source at https://github.com/MengTo/threeui, browsable at https://threeui.com.

This skill holds the whole Community catalogue: **43 components, 104 variants**.

- `catalog.md`: every component in one table, by category. **Start here.**
- `components/<id>.md`: one per component, with its import, variants, every prop with its range and default, source files and runtime notes.
- `previews/<id>.jpg`: a screenshot of each component's live preview. Read it to see what the component looks like before suggesting it.

## Workflow

1. **Pick.** Read `catalog.md`, shortlist 2–4 components that fit the brief, and look at their `previews/*.jpg`. Show the user the options (name, one line, preview) and let them choose. Don't silently pick a full landing page.
2. **Read the component's reference** in `components/<id>.md` before writing code: variants, props and asset needs differ a lot between components.
3. **Install** in the user's React project (React 18–19, plus `three` as a peer dependency):
   ```bash
   npm install @designcodeio/threeui three
   ```
4. **Import** with the component subpath, which keeps the bundle small, plus the shared styles once:
   ```tsx
   import { ConstellationField } from "@designcodeio/threeui/components/ConstellationField";
   import "@designcodeio/threeui/style.css";

   <ConstellationField variant="particle-network" mode="dark" speed={0.6} hue={-20} />
   ```
   - Variants are chosen with the `variant` prop, or by importing the variant's own component when the reference lists one.
   - The reference's "Controls" table lists the catalogue's live controls, which map to props. Use them to match the site's palette, type and pace rather than leaving the defaults.
   - If a prop seems to do nothing, check the component's exported props type in `node_modules/@designcodeio/threeui/lib-dist/package-components/<Name>.d.ts`, or in the source file listed in the reference.
5. **Assets.** Components whose reference lists files under `public/`, which includes the full-HTML pages (Kage, Sketchbook, Sylva, Complete Shelf, Bestsellers and several backgrounds), load runtime files by root-relative URL. Copy what they need from `node_modules/@designcodeio/threeui/lib-dist/assets/` into the app's `public/` at the same paths, or pass `sourceUrl` / `assetBaseUrl` where the props contract offers it.
6. **Fit it in.** Size the component's container explicitly. Most fill their parent, so a hero needs a parent with a height, for example `h-[100svh]`. Replace the demo copy, brand names and logos with the user's own. Some demos show third-party brands such as Claude, OpenAI, Cursor, Codex and GitHub logos; never ship those as if they were the user's.
7. **Check.**
   - Respect `prefers-reduced-motion`: pause or swap heavy animation for a still.
   - Check a phone width.
   - Lazy-load heavy 3D below the fold, and keep one WebGL-heavy piece per screen.

## Without React

For a plain HTML site, open the component's source files listed in its reference from the repo and port the renderer.
- The repo is at `/home/user/mengto/threeui` when cloned. Otherwise: `git clone --depth 1 https://github.com/MengTo/threeui`.
- The full-HTML pages are self-contained documents under `public/` that can be embedded with an `<iframe>`.

## Seeing the catalogue live

In the repo, run `npm install && npm run dev` and open `http://localhost:5173<route>`, using the route given in each reference.
- The browse grid's thumbnails come from threeui.com, so they're blank offline. The component pages themselves render locally.

## Licence

The code is MIT. Check the repo's `ASSET-LICENSES.md` and `FONT-LICENSES.md` before shipping bundled images and fonts commercially, and keep the licence notices.
