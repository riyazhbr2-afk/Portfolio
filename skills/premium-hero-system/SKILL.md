---
name: premium-hero-system
description: Audit a website for the 20 tells that make it look AI-built, then rebuild its hero in 6 steps (monumental type, cutout over type, one key light and shadow, specs in the corners, one glass dock, one living moment) and fix the copy with a headline formula and banned words. Use when asked to make a hero or landing page look premium, expensive or less AI-made, to audit a site for AI tells, or to rewrite hero copy.
---

# Premium Hero System

Adapted from the "Premium Hero System" playbook page by the Bolidesol agency, which the user saved as a Claude artifact. This is a summary of its method, not its marketing.

Work in three passes: **audit**, **rebuild the hero**, **fix the words**. Show the audit to the user before changing a site they already approved, because several tells may be choices they asked for (see "Conflicts" below).

## 1. Audit: the 20 tells

Open the page (render it and screenshot it) and list every tell you see, with where it lives. Each one is harmless alone; five or more together make a visitor decide in half a second that the site was generated.

| # | Tell | Fix |
|---|---|---|
| 1 | Arrows on every button | Keep arrows for links that go somewhere. Buttons say the action: "Book a call" |
| 2 | Dots between words ("Swiss · Automatic · 1987") | Line break, comma or space |
| 3 | Eyebrow labels over every heading | Drop them; a clear headline needs no label |
| 4 | Cream or beige background | Commit: true white, a deep tone, or the brand colour |
| 5 | One italic word in the headline | One weight, one style; the sentence carries the emphasis |
| 6 | Sparkle icons ✦ | Delete; use the brand's own mark or nothing |
| 7 | Everything inside a card | Group with space and alignment; panels only for forms and controls |
| 8 | "Seamless", "elevate", "unlock" | Say the specific thing: what, for whom, how fast |
| 9 | Numbered sections (01, 02, 03) | Number only real sequences, like process steps |
| 10 | A pulsing "live" dot | Show real status, or remove it |
| 11 | Blurry pastel glows | One directional light, or a flat field of colour |
| 12 | The default AI serif | A typeface from the brand, not the template |
| 13 | Coloured left border on quotes | Set the quote large with a name, no bar |
| 14 | Three icon cards in a row | Show the product doing the job, or a list of real proof |
| 15 | A "New" pill above the headline | Put news in one line of the nav |
| 16 | The word "real" | Delete it and show the thing that makes it real |
| 17 | Made-up stats (99.9%, 50K+) | Provable specs: sizes, times, prices, named results |
| 18 | Two-word sentences ("Built different.") | A full sentence with a fact |
| 19 | Every section fades in on scroll | Motion for one hero moment; everything else still |
| 20 | Dither or grain textures | Real photography or clean illustration |

Score: 0–3 tells "nearly there" (fix them, then steps 1–3); 4–9 "visitors can tell" (fix copy words and glows first, then all 6 steps); 10+ "reads as AI-built" (start the hero from blank and follow the 6 steps in order).

## 2. Rebuild the hero in 6 steps

Do them in order; each works alone. Swap in the project's own sizes, fonts and colours.

**1. Monumental type.** The brand or product name in one bold face, as wide as the screen. One weight, tight tracking, nothing else in the headline. Scale reads as confidence.
```css
.hero-title { font: 600 clamp(5rem, 18vw, 16rem)/.85 var(--display); letter-spacing: -.06em; text-align: center; }
```

**2. Cutout over the type.** A cut-out photo or 3D render of the product overlaps the middle of the headline: type behind, product in front. Breaking the flat layer adds depth like a magazine cover.
```css
.hero { position: relative; }
.hero-product { position: absolute; left: 50%; top: 8%; width: min(42vw, 560px); translate: -50% 0; z-index: 2; }
```

**3. One key light and a real shadow.** Light from one corner and a grounded shadow on the floor. This replaces every blurry glow.
```css
.hero { background: radial-gradient(1100px 800px at 18% -5%, rgba(255,255,255,.16), transparent 70%), #0a0a0a; }
.hero-product { filter: drop-shadow(30px 50px 40px rgba(0,0,0,.85)); }
```

**4. Real specs in the corners.** Four short, true facts pinned to the four corners (a size, a time, a place, a price). Leave about 60% of the hero empty. Never invent a fact: if the user has none, use clear placeholders and ask.
```css
.spec { position: absolute; font: 500 15px/1.5 var(--body); }
.spec b { display: block; font-size: 30px; }
.tl { top: 6%; left: 5%; } .tr { top: 6%; right: 5%; text-align: right; }
.bl { bottom: 14%; left: 5%; } .br { bottom: 14%; right: 5%; text-align: right; }
```

**5. One frosted glass dock.** Replace the row of buttons with one dock at the bottom: product name, price or key fact, and a single action.
```css
.dock { position: absolute; bottom: 5%; left: 50%; translate: -50% 0; display: flex; gap: 24px; align-items: center;
  padding: 12px 12px 12px 28px; border-radius: 999px; background: rgba(255,255,255,.08);
  border: 1px solid rgba(255,255,255,.18); backdrop-filter: blur(22px) saturate(1.5); }
```

**6. One living moment.** One slow float and a light sweep on the product. Nothing else moves. Respect reduced motion.
```css
@keyframes float { 50% { translate: -50% -10px; } }
.hero-product { animation: float 5s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .hero-product { animation: none; } }
```

Check on a phone: the type still fills the width, the product still overlaps it, specs stack or shrink without colliding, and the dock fits with one action.

## 3. Fix the words

Swap every adjective for a fact the customer can check.

- **Headline formula:** what you do, for who, in a number they care about.
- **Delete on sight:** seamless, elevate, unlock, effortless, real, game-changing, holistic, journey, next-level, cutting-edge.
- Examples of the shape (from the playbook):
  - "Analytics that feels effortless." → "Know your numbers by 9am."
  - "Seamless hydration for every skin type." → "10% niacinamide, for skin that stings."
- Use only facts the user gave or the project contains. Never make up numbers, clients or results; ask instead.

## Conflicts with the user's own choices

The user's requests win over this system. Before applying a rule that would undo something they asked for (for example a background colour, a font, scroll animations or a 3D character they chose), list the conflict and ask. Report the audit even when you don't change those parts.
