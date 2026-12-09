# Portfolio

A one-page portfolio for an AI product builder. The Kinetix AI robot is the main character.

- **Hero:** the robot, large, with blinking eyes and a glowing orb. It follows the mouse.
- **Skills:** a pinned section where the robot turns through five views, each introducing one skill.
- **Featured work:** the Kinetix AI case study, with real screenshots.
- **Contact:** a contact section.

Built with Vite, GSAP with ScrollTrigger, and Lenis. With "reduce motion" on, everything stays still and the turnaround shows as a row.

## Edit your details

Open `src/main.js`. The `SITE` block at the top holds your name, email and links. The skills and the Kinetix "What I built" list are just below it.

The two "Open slot" project cards are in `index.html`.

## Run and build

```bash
npm install
npm run dev      # local preview
npm run build    # static site in dist/
```

To deploy, import the repo in Vercel or Netlify. Vite is detected automatically, and the output folder is `dist`.

The `claude-skills` branch is separate. It holds Claude's skills and memory, not the site.
