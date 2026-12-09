import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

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
  { t: "AI agents", d: "Assistants that answer enquiries, qualify leads and hand the good ones to a person, at any hour." },
  { t: "Workflow automation", d: "Repetitive tasks mapped, then replaced with triggered flows across the tools a team already uses." },
  { t: "Full-stack products", d: "Next.js apps with real databases, logins, dashboards and imports. Built to be used every day, not demoed once." },
  { t: "3D on the web", d: "Interactive Three.js scenes that react to the cursor, and still run smoothly on a phone." },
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
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
document.querySelectorAll('[data-site="name"]').forEach((el) => (el.textContent = SITE.name));
document.querySelectorAll('[data-site="email"]').forEach((el) => (el.textContent = SITE.email));
document.getElementById("mail-btn").href = "mailto:" + SITE.email;
document.getElementById("links").innerHTML = SITE.links.map((l) => `<li><a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`).join("");
document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("turn-steps").innerHTML = SKILLS.map((s) => `<li><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join("");
document.getElementById("turn-dots").innerHTML = SKILLS.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("");
document.getElementById("built").innerHTML = BUILT.map(([b, d]) => `<li><b>${esc(b)}:</b> ${esc(d)}</li>`).join("");
document.getElementById("stack").innerHTML = STACK.map((s) => `<li>${esc(s)}</li>`).join("");

// split the about paragraph into words so they can light up one by one
{
  const p = document.getElementById("about-text");
  p.innerHTML = p.textContent.trim().split(/\s+/).map((w) => `<span class="w">${esc(w)}</span>`).join(" ");
}

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (reduced) document.documentElement.classList.add("rm");

/* ---------- hero background: a slow drifting amber network ---------- */
{
  const canvas = document.querySelector(".hero-field");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, dots = [], running = true, raf = 0;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const resize = () => {
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * DPR; canvas.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const n = Math.round(Math.min(70, (W * H) / 22000));
    dots = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .12, vy: (Math.random() - .5) * .12, r: Math.random() * 1.4 + .4 }));
    if (reduced) draw();
  };
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    for (const d of dots) {
      if (!reduced) { d.x += d.vx; d.y += d.vy; if (d.x < 0 || d.x > W) d.vx *= -1; if (d.y < 0 || d.y > H) d.vy *= -1; }
    }
    ctx.lineWidth = 0.6;
    for (let i = 0; i < dots.length; i++) for (let j = i + 1; j < dots.length; j++) {
      const a = dots[i], b = dots[j], dx = a.x - b.x, dy = a.y - b.y, dd = dx * dx + dy * dy;
      if (dd < 16000) { ctx.strokeStyle = `rgba(245,145,58,${0.13 * (1 - dd / 16000)})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    }
    for (const d of dots) { ctx.fillStyle = "rgba(255,179,107,.55)"; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283); ctx.fill(); }
  };
  const loop = () => { if (!running) return; draw(); raf = requestAnimationFrame(loop); };
  const heroObs = new IntersectionObserver(([e]) => { running = e.isIntersecting && !reduced; cancelAnimationFrame(raf); if (running) loop(); });
  heroObs.observe(document.querySelector(".hero"));
  const ro = new ResizeObserver(resize); ro.observe(canvas);
}

/* ---------- the robot: blink, follow the cursor, drift ---------- */
{
  const tilt = document.querySelector(".robot-tilt");
  const lids = document.querySelectorAll(".eye i");
  if (!reduced) {
    const blink = () => {
      gsap.timeline().to(lids, { scaleY: 1, duration: 0.09, ease: "power2.in" }).to(lids, { scaleY: 0, duration: 0.16, ease: "power2.out" });
      gsap.delayedCall(2.5 + Math.random() * 4, blink);
    };
    gsap.delayedCall(1.8, blink);
    gsap.to(tilt, { y: -12, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
    const rx = gsap.quickTo(tilt, "rotationX", { duration: 1.2, ease: "power3.out" });
    const ry = gsap.quickTo(tilt, "rotationY", { duration: 1.2, ease: "power3.out" });
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
      ry(nx * 10); rx(-ny * 6);
    }, { passive: true });
  }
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
    if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: 0, duration: 1.4 }); }
  }));

  // hero entrance
  gsap.from(".robot", { opacity: 0, scale: 0.94, duration: 2, ease: "power3.out" });
  gsap.from(".hero-copy > *", { opacity: 0, y: 28, duration: 1.2, stagger: 0.1, delay: 0.5, ease: "power3.out" });

  // the robot drifts back and dims as you leave the hero
  gsap.to(".hero-stage", { yPercent: -12, opacity: 0.25, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".scroll-cue", { opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "15% top", scrub: true } });
  gsap.to(".hero-copy", { y: -60, opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "40% top", end: "bottom top", scrub: true } });

  // about: words light up as you read
  const words = gsap.utils.toArray(".about-text .w");
  ScrollTrigger.create({
    trigger: ".about", start: "top 75%", end: "bottom 45%", scrub: true,
    onUpdate: (st) => { const n = Math.round(st.progress * words.length); words.forEach((w, i) => (w.style.opacity = i < n ? 1 : 0.18)); },
  });

  // the special moment: pin the stage and turn the robot through five views
  const views = gsap.utils.toArray(".tv");
  const steps = gsap.utils.toArray(".turn-steps li");
  const dots = gsap.utils.toArray(".turn-dots i");
  let current = 0;
  const show = (i) => {
    if (i === current) return;
    const dir = i > current ? 1 : -1;
    gsap.to(views[current], { opacity: 0, scale: 0.98, duration: 0.35, overwrite: true });
    gsap.fromTo(views[i], { opacity: 0, scale: 1.02 }, { opacity: 1, scale: 1, duration: 0.45, overwrite: true });
    gsap.to(steps[current], { opacity: 0, y: -18 * dir, duration: 0.3, overwrite: true });
    gsap.fromTo(steps[i], { opacity: 0, y: 18 * dir }, { opacity: 1, y: 0, duration: 0.5, delay: 0.1, overwrite: true, ease: "power3.out" });
    dots.forEach((d, k) => d.classList.toggle("on", k === i));
    current = i;
  };
  ScrollTrigger.create({
    trigger: ".turn-pin", start: "top top", end: () => "+=" + window.innerHeight * 3.2, pin: true, scrub: true,
    onUpdate: (st) => show(Math.min(views.length - 1, Math.floor(st.progress * views.length))),
  });

  // case study: screenshots float at different speeds
  document.querySelectorAll(".shot").forEach((el) => {
    gsap.fromTo(el, { y: 90 * +el.dataset.speed * 10 }, { y: -90 * +el.dataset.speed * 10, ease: "none", scrollTrigger: { trigger: ".case", start: "top bottom", end: "bottom top", scrub: true } });
  });
  gsap.from(".slot", { opacity: 0, y: 40, stagger: 0.12, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".more", start: "top 85%" } });
  gsap.from(".contact-bot", { opacity: 0, x: -40, duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: ".contact", start: "top 70%" } });

  window.addEventListener("load", () => ScrollTrigger.refresh());
}
