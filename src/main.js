import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { initStage } from "./stage.js";

/* ================================================================
   EDIT ME: your details. Everything marked here shows on the site.
   ================================================================ */
const SITE = {
  name: "Your name",              // TODO: your name
  email: "you@example.com",       // TODO: the email to show
  links: [                        // TODO: your profiles (remove any you don't use)
    { label: "LinkedIn", href: "https://www.linkedin.com/" },
    { label: "GitHub", href: "https://github.com/riyazhbr2-afk" },
    { label: "X", href: "https://x.com/" },
  ],
};

const SKILLS = [
  { t: "AI agents", d: "Assistants like Kai that answer enquiries, qualify leads and hand the good ones to a person, at any hour." },
  { t: "Workflow automation", d: "Repetitive tasks mapped, then replaced with triggered flows across the tools a team already uses." },
  { t: "Full-stack products", d: "Next.js apps with real databases, logins, dashboards and imports. Built to be used every day, not demoed once." },
  { t: "3D on the web", d: "Interactive Three.js scenes, like this one, that react to the cursor and still run smoothly on a phone." },
  { t: "Growth systems", d: "Lead capture, CRM and reporting joined up, so every enquiry is tracked from first touch to won deal." },
];
const BUILT = [
  ["A cursor-reactive 3D hero", "a ribbon K sculpture and a live network of system nodes in React Three Fiber, with lighter tiers for phones and a still poster when 3D isn't available."],
  ["The automation audit funnel", "a form that saves each request, emails the team and posts to a webhook, and succeeds if any one of those works."],
  ["A team desk CRM", "overview, searchable enquiries, a drag-and-drop pipeline from New to Won, owners, follow-ups and a full activity timeline."],
  ["Lead import and a lead webhook", "CSV and Excel import with column matching and duplicate handling, plus an endpoint that takes leads from ad platforms."],
];
const STACK = ["Next.js", "React 19", "React Three Fiber", "Tailwind CSS", "Postgres", "Drizzle", "Vercel"];

/* ---------- fill content ---------- */
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
document.querySelectorAll('[data-site="name"]').forEach((el) => (el.textContent = SITE.name));
document.querySelectorAll('[data-site="email"]').forEach((el) => (el.textContent = SITE.email));
$("#mail-btn").href = "mailto:" + SITE.email;
$("#links").innerHTML = SITE.links.map((l) => `<li><a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`).join("");
$("#year").textContent = new Date().getFullYear();
$("#turn-steps").innerHTML = SKILLS.map((s) => `<li><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join("");
$("#turn-dots").innerHTML = SKILLS.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("");
$("#built").innerHTML = BUILT.map(([b, d]) => `<li><b>${esc(b)}:</b> ${esc(d)}</li>`).join("");
$("#stack").innerHTML = STACK.map((s) => `<li>${esc(s)}</li>`).join("");
{
  const p = $("#about-text");
  p.innerHTML = p.textContent.trim().split(/\s+/).map((w) => `<span class="w">${esc(w)}</span>`).join(" ");
}

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobile = window.matchMedia("(pointer: coarse)").matches || innerWidth < 760;
const root = document.documentElement;
if (reduced) root.classList.add("rm");

/* ---------- 3D stage ---------- */
const stage = initStage($("#stage"), { reduced, mobile });
if (!stage) root.classList.add("no3d");
else {
  root.classList.add("has3d");
  stage.renderOnce();
  requestAnimationFrame(() => $("#loader").classList.add("done"));
  // only render while a see-through section is on screen
  const visible = new Set();
  const seeObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
    stage.state.visible = visible.size > 0;
    visible.size ? stage.start() : stage.stop();
  });
  document.querySelectorAll(".see").forEach((s) => seeObs.observe(s));
}
if (!stage) $("#loader").classList.add("done");

// the hint fades after the first move
window.addEventListener("pointermove", () => $("#hint").classList.add("seen"), { once: true, passive: true });

/* ---------- 3D tilt on cards and screenshots ---------- */
if (!reduced && !mobile) {
  document.querySelectorAll(".tilt").forEach((el) => {
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3.out" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.6, ease: "power3.out" });
    gsap.set(el, { transformPerspective: 1100 });
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 12); rx(-((e.clientY - r.top) / r.height - 0.5) * 9);
    });
    el.addEventListener("pointerleave", () => { rx(0); ry(0); });
  });
}

/* ---------- scroll choreography ---------- */
if (!reduced) {
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ lerp: 0.09 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const target = document.querySelector(a.getAttribute("href"));
    if (target) { e.preventDefault(); lenis.scrollTo(target, { duration: 1.4 }); }
  }));

  gsap.from(".hero-copy > *, .hero-side", { opacity: 0, y: 30, duration: 1.2, stagger: 0.12, delay: 0.4, ease: "power3.out" });
  gsap.to(".hero-copy, .hero-side, .hint", { opacity: 0, y: -40, ease: "none", scrollTrigger: { trigger: ".hero", start: "30% top", end: "80% top", scrub: true } });

  // about: words light up as you read
  const words = gsap.utils.toArray(".about-text .w");
  ScrollTrigger.create({
    trigger: ".about", start: "top 75%", end: "bottom 45%", scrub: true,
    onUpdate: (st) => { const n = Math.round(st.progress * words.length); words.forEach((w, i) => (w.style.opacity = i < n ? 1 : 0.2)); },
  });

  // the 3D camera: hero shot -> full body for skills -> contact shot
  if (stage) {
    ScrollTrigger.create({ trigger: ".about", start: "top bottom", end: "bottom top", scrub: true, onUpdate: (st) => (stage.state.p1 = st.progress) });
    ScrollTrigger.create({ trigger: "#contact", start: "top bottom", end: "top 25%", scrub: true, refreshPriority: -1, onUpdate: (st) => (stage.state.p3 = st.progress), onEnter: () => setTimeout(() => stage.wave(), 500) });
  }

  // skills: pin, turn Kai a full circle, step through the five skills
  const steps = gsap.utils.toArray(".turn-steps li");
  const dots = gsap.utils.toArray(".turn-dots i");
  const views = gsap.utils.toArray(".tv");
  let current = 0;
  const show = (i) => {
    if (i === current) return;
    const dir = i > current ? 1 : -1;
    gsap.to(steps[current], { opacity: 0, y: -18 * dir, duration: 0.3, overwrite: true });
    gsap.fromTo(steps[i], { opacity: 0, y: 18 * dir }, { opacity: 1, y: 0, duration: 0.5, delay: 0.1, overwrite: true, ease: "power3.out" });
    if (!stage) { gsap.to(views[current], { opacity: 0, duration: 0.35 }); gsap.to(views[i], { opacity: 1, duration: 0.45 }); }
    dots.forEach((d, k) => d.classList.toggle("on", k === i));
    current = i;
  };
  ScrollTrigger.create({
    trigger: ".turn-pin", start: "top top", end: () => "+=" + innerHeight * 3.2, pin: true, scrub: true,
    onUpdate: (st) => { if (stage) stage.state.turn = st.progress; show(Math.min(steps.length - 1, Math.floor(st.progress * steps.length))); },
  });

  gsap.from(".slot", { opacity: 0, y: 40, stagger: 0.12, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".more", start: "top 85%" } });
  gsap.from(".shot", { opacity: 0, y: 60, rotationX: 12, stagger: 0.15, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: ".case", start: "top 75%" } });
  window.addEventListener("load", () => ScrollTrigger.refresh());
}
