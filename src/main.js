import gsap from "gsap";
import { initCursor } from "./cursor.js";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { initStage } from "./stage.js";
import { initChat } from "./chat.js";

/* ================================================================
   EDIT ME: your details. Everything marked here shows on the site.
   ================================================================ */
const SITE = {
  name: "Kinetix AI",
  phone: "+91 73489 90242",       // shown as written; the links use the digits
  links: [
    { label: "GitHub", href: "https://github.com/riyazhbr2-afk" },
  ],
};

const SKILLS = [
  { t: "AI agents", d: "Assistants like Kai that answer enquiries, qualify leads and hand the good ones to a person, at any hour." },
  { t: "Workflow automation", d: "Repetitive tasks mapped, then replaced with triggered flows across the tools a team already uses." },
  { t: "Full-stack products", d: "Next.js apps with databases, logins, dashboards and imports. Built to be used every day, not demoed once." },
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
const tel = SITE.phone.replace(/[^\d+]/g, "");
document.querySelectorAll('[data-site="phone"]').forEach((el) => { el.textContent = SITE.phone; el.href = "tel:" + tel; });
$("#wa-btn").href = "https://wa.me/" + tel.replace("+", "") + "?text=" + encodeURIComponent("Hi, I saw your portfolio and would like to talk about automating some work.");
$("#links").innerHTML = SITE.links.map((l) => `<li><a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`).join("");
$("#year").textContent = new Date().getFullYear();
$("#turn-steps").innerHTML = SKILLS.map((s) => `<li><h3>${s.t.split(" ").map((w) => `<span class="tm"><span class="tw">${esc(w)}</span></span>`).join(" ")}</h3><p>${esc(s.d)}</p></li>`).join("");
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
let stage = null;
try { stage = initStage($("#stage"), { reduced, mobile }); } catch (e) { console.error(e); stage = null; }
// if the 3D can't run (no WebGL, out of graphics memory, errors, or nothing drawn in time), the page carries on
// with the still picture of Kai in the studio: never a dark or empty screen
const fail3d = () => {
  if (root.classList.contains("no3d")) return;
  root.classList.add("no3d"); root.classList.remove("intro-on", "has3d");
  try { stage && stage.stop3d(); } catch (e) {}
  const intro = document.querySelector("#intro"); if (intro) intro.remove();
  document.querySelectorAll(".hidden-bld, .bld, .building").forEach((el) => el.classList.remove("hidden-bld", "bld", "building"));
  try { sessionStorage.setItem("kai-intro", "1"); } catch (e) {}
  try { lenis && lenis.start(); } catch (e) {}
};
$("#stage").addEventListener("webglcontextlost", fail3d);
window.addEventListener("stage-fail", fail3d);
if (!stage) root.classList.add("no3d");
else {
  root.classList.add("has3d");
  try { stage.renderOnce(); } catch (e) { console.error(e); }
  // the poster gives way once the studio and Kai are drawing (during the intro, the intro decides);
  // the poster shows meanwhile, so a slow download is fine; only if nothing is drawn within 25 s, switch to the still picture for good
  const t1 = performance.now();
  const watch = setInterval(() => {
    if (root.classList.contains("no3d")) return clearInterval(watch);
    if (stage.health.good >= 3 && !root.classList.contains("intro-on")) root.classList.add("live3d");
    if (root.classList.contains("live3d")) clearInterval(watch);
    else if (performance.now() - t1 > 25000) { clearInterval(watch); fail3d(); }
  }, 250);
  requestAnimationFrame(() => $("#loader").classList.add("done"));
  // the studio stays faintly behind every section, so the stage always renders
  stage.start();
}
if (!stage) $("#loader").classList.add("done");

// the hint fades after the first move; touch screens get touch wording
if (matchMedia("(hover: none)").matches) $("#hint").textContent = "Touch the screen and Kai looks. Tap Kai to say hi.";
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
let lenis = null;
const heroIn = () => {
  if (reduced) return;
  gsap.from(".hero-copy > *, .hero-side", { opacity: 0, y: 30, duration: 1.2, stagger: 0.12, delay: 0.2, ease: "power3.out" });
  gsap.from(".top", { opacity: 0, y: -16, duration: 1, delay: 0.1, ease: "power3.out" });
};
if (!reduced) {
  gsap.registerPlugin(ScrollTrigger);
  lenis = new Lenis({ lerp: 0.09 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const target = document.querySelector(a.getAttribute("href"));
    if (target) { e.preventDefault(); lenis.scrollTo(target, { duration: 1.4 }); }
  }));

  // hero: the copy drifts up and away as you leave
  gsap.to(".hero-copy, .hero-side, .hint", { opacity: 0, y: -50, ease: "none", scrollTrigger: { trigger: ".hero", start: "25% top", end: "75% top", scrub: true } });

  // a reveal that plays as a block scrolls in, and rewinds if you scroll back above it
  const reveal = (targets, vars, trigger, start = "top 82%") => gsap.from(targets, {
    opacity: 0, y: 40, duration: 1, ease: "power3.out", ...vars,
    scrollTrigger: { trigger: trigger || targets, start, toggleActions: "play none none reverse" },
  });

  // about: the paragraph rises in, then the words light up as you read
  reveal(".about-text", { y: 60, duration: 1.2 }, ".about");
  const words = gsap.utils.toArray(".about-text .w");
  ScrollTrigger.create({
    trigger: ".about", start: "top 75%", end: "bottom 45%", scrub: true,
    onUpdate: (st) => { const n = Math.round(st.progress * words.length); words.forEach((w, i) => (w.style.opacity = i < n ? 1 : 0.2)); },
  });

  // skills: the heading slides in, then the section pins and steps through the five skills
  reveal(".turn-head > *", { x: -40, y: 0, stagger: 0.12 }, "#skills", "top 75%");
  const steps = gsap.utils.toArray(".turn-steps li");
  const dots = gsap.utils.toArray(".turn-dots i");
  let current = 0;
  // each skill comes in word by word from under a mask, its line after it; the old one lifts away
  const show = (i) => {
    if (i === current) return;
    const dir = i > current ? 1 : -1, old = steps[current], nu = steps[i];
    gsap.to(old, { opacity: 0, y: -24 * dir, duration: 0.35, ease: "power2.in", overwrite: true });
    gsap.set(nu, { opacity: 1, y: 0 });
    gsap.fromTo(nu.querySelectorAll(".tw"), { yPercent: 110 * dir }, { yPercent: 0, duration: 0.7, stagger: 0.07, delay: 0.15, ease: "power3.out", overwrite: true });
    gsap.fromTo(nu.querySelector("p"), { opacity: 0, y: 16 * dir }, { opacity: 1, y: 0, duration: 0.6, delay: 0.35, ease: "power3.out", overwrite: true });
    current = i;
    if (stage) stage.state.step = i;
  };
  // the scroll drives Kai's walk through the studio: he holds at each skill, then walks to the next
  ScrollTrigger.create({
    trigger: ".turn-pin", start: "top top", end: () => "+=" + innerHeight * 4.6, pin: true, scrub: true,
    onEnter: () => stage && (stage.state.step = current), onEnterBack: () => stage && (stage.state.step = current),
    onUpdate: (st) => {
      const n = steps.length, u = Math.max(0, Math.min(n - 1, st.progress * n - 0.5)), i = Math.floor(u);
      const t = Math.min(n - 1, i + Math.max(0, Math.min(1, (u - i - 0.2) / 0.6)));
      if (stage) stage.state.tour = t;
      dots.forEach((d, k) => d.style.setProperty("--fill", Math.max(0, Math.min(1, t + 1 - k)).toFixed(3)));
      show(Math.round(t));
    },
  });

  // work: heading, case copy line by line, the list, the stack pills, then the screenshots float at different speeds
  reveal("#work-title", { y: 50 }, "#work");
  reveal(".case-copy > *", { stagger: 0.08 }, ".case");
  reveal(".case .built li", { x: -24, y: 0, stagger: 0.08 }, ".case .built", "top 85%");
  reveal(".stack li", { y: 0, scale: 0.8, stagger: 0.05, duration: 0.6, ease: "back.out(2)" }, ".stack", "top 90%");
  reveal(".shot", { y: 80, rotationX: 14, transformPerspective: 900, stagger: 0.15, duration: 1.2 }, ".case-shots", "top 80%");
  gsap.utils.toArray(".shot").forEach((el, i) => gsap.to(el, { yPercent: -10 - i * 12, ease: "none", scrollTrigger: { trigger: ".case", start: "top bottom", end: "bottom top", scrub: true } }));
  // the hospital projects: the screen tips up out of the page, the phone and stills follow, then the copy
  gsap.utils.toArray(".proj").forEach((p) => {
    const flip = p.classList.contains("flip") ? -1 : 1;
    // the screen holds a video: browsers draw video on its own layer, so it is revealed with a wipe, never moved
    reveal(p.querySelector(".screen"), { y: 0, clipPath: "inset(0% 0% 100% 0% round 16px)", duration: 1.3, ease: "power3.inOut" }, p, "top 78%");
    if (p.querySelector(".phone")) reveal(p.querySelector(".phone"), { y: 120, x: 40, rotation: 6, duration: 1.1, delay: 0.25, force3D: false }, p, "top 78%");
    reveal(p.querySelectorAll(".thumbs img"), { y: 60, stagger: 0.12, delay: 0.2, force3D: false }, p, "top 70%");
    reveal(p.querySelectorAll(".proj-copy > *:not(ul)"), { stagger: 0.08 }, p, "top 75%");
    reveal(p.querySelectorAll(".built li"), { x: -24, y: 0, stagger: 0.08 }, p.querySelector(".built"), "top 88%");
    const ph = p.querySelector(".phone");
    if (ph) gsap.to(ph, { y: -70, ease: "none", force3D: false, scrollTrigger: { trigger: p, start: "top bottom", end: "bottom top", scrub: true } });
  });

  // contact: the big line rises, then the button and links
  reveal(".contact h2", { y: 70, duration: 1.2 }, "#contact", "top 70%");
  reveal(".contact-sub, .contact-addr", { stagger: 0.1 }, "#contact", "top 62%");
  reveal("#mail-btn", { y: 0, scale: 0.85, duration: 0.8, ease: "back.out(2)" }, "#contact", "top 60%");
  reveal(".links li", { y: 20, stagger: 0.08 }, "#contact", "top 58%");
  if (stage) ScrollTrigger.create({ trigger: "#contact", start: "top 40%", onEnter: () => stage.wave() });
  reveal(".foot > *", { y: 20, stagger: 0.1, duration: 0.8 }, ".foot", "top 98%");
  window.addEventListener("load", () => ScrollTrigger.refresh());
}

/* ---------- 3D intro: lights on. Plays once per visit over the live stage ----------
   The studio is dark at dawn. Each pendant lamp that clicks on builds a piece of the page (logo,
   menu, greeting), sunrise brings the headline, and as Kai lifts his paw and the orb forms, the
   rest arrives. Each piece appears as a frosted block and sharpens into place. */
{
  const intro = $("#intro");
  const PIECES = [".top .mark", ".top nav", ".hero-hi", "#hero-title", ".hero-side p", ".hero-cta .btn-amber", ".hero-cta .btn-ghost", "#hint"]
    .map((q) => document.querySelector(q)).filter(Boolean);
  let done = false, built = 0;
  const buildNext = () => {
    const el = PIECES[built++]; if (!el) return;
    el.classList.add("building"); el.classList.remove("hidden-bld");
    setTimeout(() => el.classList.remove("bld"), 260);           // a beat as a frosted block, then it resolves
    setTimeout(() => el.classList.remove("building"), 1400);
  };
  const finish = () => {
    if (done) return; done = true;
    while (built < PIECES.length) buildNext();
    intro.classList.add("out");
    root.classList.remove("intro-on");
    try { window.speechSynthesis && setTimeout(() => window.speechSynthesis.cancel(), 2500); } catch (e) {}
    if (lenis) lenis.start();
    try { sessionStorage.setItem("kai-intro", "1"); } catch (e) {}
    setTimeout(() => intro.remove(), 900);
  };
  let seen = false;
  try { seen = sessionStorage.getItem("kai-intro") === "1"; } catch (e) {}
  if (reduced || seen || !intro || !stage) { intro && intro.remove(); heroIn(); }
  else {
    root.classList.add("intro-on");
    if (lenis) lenis.stop();
    PIECES.forEach((el) => el.classList.add("bld", "hidden-bld"));
    const bar = $("#intro-progress"), beats = stage.INTRO_BEATS, lines = stage.INTRO_LINES, cut = stage.INTRO_CUT;
    const lineEl = $("#intro-line"), sayEl = $("#intro-say"), soundBtn = $("#intro-sound"), canvas = $("#stage");
    // his lines: captions always; spoken aloud too once the visitor turns the sound on (browsers only allow speech after a tap)
    let sound = false, lineI = -1, smeared = false;
    const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
    const voice = () => {
      const vs = synth ? synth.getVoices().filter((v) => /^en/i.test(v.lang)) : [];
      return vs.find((v) => /daniel|alex|aaron|arthur|google uk english male|male/i.test(v.name)) || vs[0] || null;
    };
    const speak = (text) => {
      if (!sound || !synth) return;
      synth.cancel(); const u = new SpeechSynthesisUtterance(text);
      const v = voice(); if (v) u.voice = v; u.rate = 1.02; u.pitch = 0.85; synth.speak(u);
    };
    if (!synth) soundBtn.remove();
    else soundBtn.addEventListener("click", () => {
      sound = !sound; soundBtn.setAttribute("aria-pressed", String(sound)); soundBtn.textContent = sound ? "Sound off" : "Sound on";
      if (!sound) synth.cancel(); else if (lineI >= 0 && lineEl.classList.contains("on")) speak(lines[lineI][2]);
    });
    stage.intro((t, total) => {
      if (t > 0) intro.classList.add("live");                     // playing: the spinner goes, Sound on appears
      bar.style.width = (t / total) * 100 + "%";
      intro.classList.toggle("late", t > cut);                     // the page is building: the buttons step aside
      // captions
      const i = lines.findIndex((l) => t >= l[0] && t < l[1]);
      if (i !== lineI) {
        if (i >= 0) { sayEl.textContent = lines[i][2]; lineEl.classList.add("on"); speak(lines[i][2]); }
        else lineEl.classList.remove("on");
        lineI = i;
      }
      // the smear across the cut into the page
      if (!smeared && t >= cut - 0.28) { smeared = true; canvas.classList.add("smear"); setTimeout(() => canvas.classList.remove("smear"), 700); }
      while (!done && built < PIECES.length && t >= beats[built]) buildNext();
    }).then(finish);
    $("#intro-skip").addEventListener("click", () => stage.skipIntro());
    window.addEventListener("keydown", (e) => { if (e.key === "Escape") stage.skipIntro(); });
    // the intro plays once the studio and Kai have loaded (up to 15 s on a slow connection, with the
    // spinner showing) AND the device draws them smoothly; a device that can't, after 3 s of trying,
    // goes straight to the hero. Once it is playing it is never cut short: the safety net then waits
    // for its full length. (finish() doesn't depend on the render loop, so the hero appears even if 3D stalls)
    const t0 = performance.now(), total = (stage.INTRO_TOTAL || 14) * 1000;
    let readyAt = 0, started = false;
    const skipNow = () => { if (!done) { stage.skipIntro(); finish(); } };
    const gate = setInterval(() => {
      if (done || root.classList.contains("no3d")) return clearInterval(gate);
      const now = performance.now(), h = stage.health;
      if (stage.introReady && window.__introHold) { clearInterval(gate); root.classList.add("live3d"); return; }   // test hook
      if (stage.introReady && !readyAt) readyAt = now;
      if (readyAt && ((h.good >= 12 && h.ms < 70) || window.__introForce)) {   // (__introForce: a test hook)
        clearInterval(gate); started = true; root.classList.add("live3d"); stage.playIntro();
        setTimeout(skipNow, total + 5000);               // the intro's own length plus a margin
        return;
      }
      if ((readyAt && now - readyAt > 3000) || (!readyAt && now - t0 > 15000)) { clearInterval(gate); skipNow(); }
    }, 200);
    setTimeout(() => { if (!started && !window.__introHold) skipNow(); }, 20000);   // never stuck on the spinner
  }
}

/* ---------- project walkthrough clips: play only while on screen ---------- */
{
  const clips = document.querySelectorAll("video.loop");
  if (reduced) clips.forEach((v) => { v.controls = true; });          // no autoplay: the poster shows, and play is one tap away
  else {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) { if (v.preload === "none") v.preload = "auto"; v.play().catch(() => {}); }
      else v.pause();
    }), { threshold: 0.35 });
    clips.forEach((v) => io.observe(v));
  }
}

initChat();   // "Ask Kai": appears only where the page can ask Claude
initCursor({ reduced });
