// The persistent 3D stage behind the page: a blurred, sunlit AI studio with Kai in focus in
// front of it. In the hero the room is fully visible; further down an ivory veil leaves a
// faint trace of it. Kai shows in the hero, the skills and the contact, and the camera
// moves between those shots as you scroll.
import * as THREE from "three";
import { createRobot } from "./robot.js";
import { createStudio } from "./studio.js";

const IVORY = "#f3ede2";
const VEIL = 0.85;   // later sections keep about 15% of the room

export function initStage(canvas, { reduced, mobile }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  } catch (e) { return null; }
  const gl = renderer.getContext();
  if (!gl || !renderer.capabilities.isWebGL2) return null;
  const DPR = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
  renderer.setPixelRatio(DPR);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const studio = createStudio(renderer, { mobile, ivory: IVORY });
  const scene = new THREE.Scene();          // the sharp layer: Kai and the orb
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  const kai = createRobot(); scene.add(kai);
  const K = kai.userData;

  /* ---------- pointer ---------- */
  const pointer = { x: 0, y: 0, has: false, last: 0 };
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  window.addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = -(e.clientY / innerHeight) * 2 + 1;
    pointer.has = true; pointer.last = performance.now();
  }, { passive: true });
  const isUI = (el) => el && el.closest("a,button,input,textarea,select,label");
  let hoverKai = false;
  window.addEventListener("click", (e) => {
    if (isUI(e.target)) return;
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
    if (K.hit(ray)) { K.wave(); K.setHappy(true); setTimeout(() => K.setHappy(hoverKai), 1600); }
  });

  /* ---------- scroll-driven shots ---------- */
  // camera position, look-at point, and Kai's x offset; phones get their own framing
  const SHOTS = {
    hero:    { cam: [0, 2.45, 6.7], look: [0, 2.35, 0], kx: -0.28, fov: 32 },
    heroM:   { cam: [0, 1.3, 10.4], look: [0, 1.05, 0], kx: 0, fov: 38 },
    skills:  { cam: [0.5, 2.6, 7.0], look: [0.3, 2.5, 0], kx: -1.55, fov: 32 },
    skillsM: { cam: [0, 1.05, 14], look: [0, 0.9, 0], kx: 0, fov: 38 },
    contact: { cam: [0.5, 2.6, 7.0], look: [0.3, 2.5, 0], kx: -1.55, fov: 32 },
    contactM:{ cam: [0, 1.0, 11], look: [0, 0.6, 0], kx: 0, fov: 38 },
  };
  const state = { p1: 0, p3: 0, turn: 0, step: -1, visible: true };
  const lerpArr = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const ease = (t) => t * t * (3 - 2 * t);
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const cur = { cam: new THREE.Vector3(...SHOTS.hero.cam), look: new THREE.Vector3(...SHOTS.hero.look), kx: 0, fov: 32 };

  // how much of the viewport a section covers (0..1)
  const sections = { hero: document.querySelector("#hero"), skills: document.querySelector("#skills"), contact: document.querySelector("#contact") };
  const cover = (el) => { if (!el) return 0; const r = el.getBoundingClientRect(); return clamp01((Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / innerHeight); };

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    studio.resize(w * DPR, h * DPR);
  };
  new ResizeObserver(resize).observe(canvas); resize();

  /* ---------- loop ---------- */
  const clock = new THREE.Clock();
  const v3 = new THREE.Vector3(), proj = new THREE.Vector3();
  let kaiShow = 1, veil = 0;
  const frame = () => {
    // fades use real time (so slow devices aren't left half-faded); motion uses a capped step
    const rawDt = Math.min(clock.getDelta(), 0.5), dt = Math.min(rawDt, 0.05), t = clock.elapsedTime;
    const narrow = canvas.clientWidth < 760;
    const H = narrow ? SHOTS.heroM : SHOTS.hero, S = narrow ? SHOTS.skillsM : SHOTS.skills, C = narrow ? SHOTS.contactM : SHOTS.contact;
    const a = ease(state.p1), c = ease(state.p3);
    const pick = (k) => {
      const g = (s) => (k === "kx" || k === "fov" ? [s[k]] : s[k]);
      return lerpArr(lerpArr(g(H), g(S), a), g(C), c);
    };
    const k = 1 - Math.exp(-6 * dt);
    cur.cam.lerp(v3.set(...pick("cam")), k); cur.look.lerp(proj.set(...pick("look")), k);
    cur.kx += (pick("kx")[0] - cur.kx) * k; cur.fov += (pick("fov")[0] - cur.fov) * k;
    const px = pointer.has && !reduced ? pointer.x : 0, py = pointer.has && !reduced ? pointer.y : 0;
    camera.position.set(cur.cam.x + px * 0.45, cur.cam.y + py * 0.22, cur.cam.z);
    camera.fov = cur.fov; camera.updateProjectionMatrix(); camera.lookAt(cur.look);

    // Kai shows where a see-through section fills the screen; the room is veiled past the hero
    const hero = cover(sections.hero), skills = cover(sections.skills), contact = cover(sections.contact);
    const want = clamp01((reduced ? hero : Math.max(hero, skills, contact)) * 2.4 - 1.0);
    kaiShow += (want - kaiShow) * (1 - Math.exp(-10 * rawDt));
    veil += (VEIL * (1 - clamp01(hero * 1.5 - 0.3)) - veil) * (1 - Math.exp(-10 * rawDt));
    kai.position.x = cur.kx;
    K.setMode(kaiShow);
    const inSkills = a > 0.6 && c < 0.4;
    K.setSkill(inSkills && state.step >= 0 ? state.step : 4);

    // where Kai looks: the cursor, or (idle) around the room, or at the skill text
    let lx = 0, ly = 0;
    const idle = !pointer.has || performance.now() - pointer.last > 3500;
    if (idle && inSkills) { lx = narrow ? 0 : 0.6; ly = narrow ? -0.6 : 0.05; }
    else if (idle && !reduced) { lx = Math.sin(t * 0.5) * 0.5; ly = Math.sin(t * 0.37) * 0.25; }
    else if (pointer.has) {
      K.head.getWorldPosition(proj); proj.project(camera);
      lx = THREE.MathUtils.clamp((pointer.x - proj.x) * 1.4, -1, 1); ly = THREE.MathUtils.clamp((pointer.y - proj.y) * 1.6, -1, 1);
    }
    K.look(lx, ly);
    K.update(dt, reduced, rawDt);

    if (pointer.has && kaiShow > 0.5) {
      ndc.set(pointer.x, pointer.y); ray.setFromCamera(ndc, camera);
      const h = K.hit(ray);
      if (h !== hoverKai) { hoverKai = h; K.setHappy(h); document.body.classList.toggle("kai-hover", h); }
    } else if (hoverKai) { hoverKai = false; K.setHappy(false); document.body.classList.remove("kai-hover"); }

    studio.update(t, dt, reduced);
    renderer.autoClear = true;
    studio.render(camera, veil);
    renderer.autoClear = false; renderer.clearDepth();
    renderer.render(scene, camera);
    renderer.autoClear = true;
  };
  let raf = 0;
  const loop = () => { frame(); raf = requestAnimationFrame(loop); };
  return {
    state,
    start() { if (!raf) { clock.getDelta(); loop(); } },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    renderOnce() { frame(); },
    wave() { K.wave(); setTimeout(() => K.setHappy(hoverKai), 1600); },
  };
}
