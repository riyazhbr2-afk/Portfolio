# Memory

## Website-building setup

Source: Joanna Stoffregen's guide "9 Claude skills for websites that don't look AI-made".

- **Skills reinstalled automatically:** the cloud environment's setup script runs `install.sh` from the `claude-skills` branch of github.com/riyazhbr2-afk/Portfolio at the start of every new session. It installs these into `~/.claude/skills/`:
  - Designers: `frontend-design`, `design-taste-frontend` (Taste), `impeccable`, and `ui-ux-pro-max` with its siblings.
  - Animators: GSAP skills (`gsap-*`), Emil Kowalski's skills (`animate`, `emil-design-eng`…), Three.js skills (`threejs-*`).
  - Library: Meng To's skills (~263, e.g. `no-ai-design-slop`).
  - `unslop` (heydamir/unslop): turns AI-looking UI into a designed interface; use it for site reviews.
  - The custom `threeui` skill.
  - `premium-hero-system`: the user's saved "Premium Hero System" playbook (20 AI tells audit, 6-step hero rebuild, copy rules). Use it to audit or rebuild heroes.
  - Extra tools: `reverse-engineer-anything` (REA; its MCP server isn't installed), `ponytail` (+5: lean, minimal-change coding), `hallmark` (design for new pages only), `humanizer` (removes AI tells from writing), `last30days` (recent research across Reddit, X, YouTube…), `scrapling` (web scraping; needs `pip install scrapling`), `diagram-design` (editorial diagrams), `onyx-ai` (set up and use Onyx, the self-hosted AI chat platform).
- **To add or change a skill for good**, update that branch: put the skill in `skills/`, or add an install line to `install.sh`. Anything installed only in a session is lost when the session ends.
- **ThreeUI** is a React package, not a skill. The `threeui` skill holds its Community catalogue: 43 components and 104 variants, each with a reference page and a preview screenshot.
  - Use the skill to choose a ThreeUI section, then install it with `npm install @designcodeio/threeui three`.
  - For the source or the live catalogue: `git clone --depth 1 https://github.com/MengTo/threeui`, then `npm install && npm run dev`. Thumbnails need threeui.com, but the component pages render locally.
- **Network in this cloud environment:** it blocks impeccable.style and threeui.com. Install Impeccable from GitHub with `npx skills add pbakaus/impeccable`.
- **I often work from my phone:** do the setup and the fixes yourself rather than giving me terminal steps.

## How I like websites built

From the guide's starter prompt:

1. Ask for or use a reference site I love. Study its feel (fonts, colours, spacing, motion) without copying its content or brand.
2. Write a short design plan first: one display font and one body font, 4–6 colours, the layout of each section, and the ONE special moment. Wait for my OK.
3. Build with GSAP for scroll animation and smooth scrolling. Use Three.js or a ThreeUI component for 3D.
4. Rules:
   - real images or clear placeholders
   - no made-up logos, numbers or reviews
   - animation only where it adds something
   - respect reduced motion
   - must look good on a phone
5. Finish with an Impeccable review, fix what it finds, and show screenshots at desktop and phone width.
