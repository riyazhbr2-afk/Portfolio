// The persistent 3D stage behind the page: the penthouse studio, with Kai the lion standing in
// it. As you scroll, the camera and the lion move through the room: centre stage in the hero,
// off to one side for each section after it. The room is sharp in the hero; further down it
// softens behind a light ivory veil, still recognisable but out of focus.
import * as THREE from "three";
import { createKai } from "./kai3d.js";
import { createFloaters } from "./floaters.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createRoom, fromPlan, PANO_ROT } from "./room3d.js";
import { createWall } from "./wall.js";

const IVORY = "#f3ede2";

// Where things are for each section: camera, look-at point, the lion's place in the room (x, z),
// its turn (ry), how veiled and blurred the room is, which part of the photo is centred, and how big Kai is.
// Kai is shown waist up: his faded lower edge is kept at the bottom of the screen, `sink` lowers
// it further (negative raises it, on phones, so he sits above the copy). Phones get their own framing.
// the hero frames Kai close, from the hips up, as in the reference picture: the logo wall and the reception desk
// behind him on the left, the atrium's balconies and desks on the right (plan metres)
const P = (x, y, z) => fromPlan(x, y, z).toArray();
const HERO_D = { cam: P(-0.51, -1.92, 1.2), look: P(-1.88, 2.88, 1.99) };   // chest height, looking up a little, as in the reference
const HERO_M = { cam: P(-0.47, -2.12, 1.3), look: P(-2.59, 2.41, 1.3) };   // Kai on the right, the logo beside his head on the left
const SHOTS = {
  hero:    { ...HERO_D, lion: [0, 0, 0], sink: 0, ry: 0, veil: 0, blur: 0, fx: 0.5, size: 1, full: 1, fov: 38 },
  about:   { cam: [-0.2, 2.2, 5.4], look: [-0.3, 2.1, -1], lion: [-1.9, 0, -0.6], sink: 0, ry: 0.16, veil: 0.12, blur: 0.3, fx: 0.42, size: 1, full: 1, fov: 40 },
  skills:  { cam: [0, 2.2, 5.4], look: [0, 2.1, 0], lion: [-1.9, 0, -0.4], sink: 0.2, ry: 0.16, veil: 0.03, blur: 0.04, fx: 0.55, size: 1, full: 1, fov: 62 },
  work:    { cam: [0, 2.3, 6], look: [0, 2.1, -2], lion: [-1.9, 0, -0.4], sink: 0.1, ry: 0.16, veil: 0.16, blur: 0.45, fx: 0.62, size: 1, full: 1, fov: 40 },
  contact: { cam: [0.2, 2.2, 5.4], look: [0.1, 2.1, 0], lion: [-1.9, 0, -0.2], sink: 0, ry: 0.16, veil: 0.1, blur: 0.25, fx: 0.4, size: 1, full: 1, fov: 40 },
};
const SHOTS_M = {
  hero:    { ...HERO_M, lion: [0, 0, 0], sink: 0, ry: 0, veil: 0, blur: 0, fx: 0.48, size: 1, full: 1, fov: 70 },
  about:   { cam: [0, 2.3, 7.7], look: [0, 2.3, -1], lion: [0, 0, -1.3], sink: -0.62, ry: 0, veil: 0.14, blur: 0.4, fx: 0.4, size: 1, full: 1, fov: 42 },
  skills:  { cam: [0, 2.3, 7.7], look: [0, 2.3, 0], lion: [-0.1, 0, -1.3], sink: -0.62, ry: 0.12, veil: 0.04, blur: 0.06, fx: 0.55, size: 1, full: 1, fov: 66 },
  work:    { cam: [0, 2.3, 7.9], look: [0, 2.3, -2], lion: [0, 0, -1.4], sink: -0.62, ry: 0, veil: 0.16, blur: 0.5, fx: 0.62, size: 1, full: 1, fov: 42 },
  contact: { cam: [0, 2.3, 7.7], look: [0, 2.3, 0], lion: [-0.1, 0, -1.4], sink: -0.95, ry: 0, veil: 0.1, blur: 0.3, fx: 0.45, size: 1, full: 1, fov: 42 },
};
const KEYS = ["hero", "about", "skills", "work", "contact"];

// "What we build": as the section scrolls, Kai walks to a different spot of the studio for each skill and the
// camera glides with him. Each stop (plan metres): where Kai stands (k), what the camera looks across to (f),
// how far back the camera is (d) and how far to his right it aims (s), so he stays on the left with the words on
// the right (phones centre him above the words). h / lh: camera and aim height (world units).
// What we build happens in front of the studio's video wall, which switches to each skill as Kai presents it.
// Stops are in world units around the wall: the camera faces the wall square on (WALL_N is its facing), Kai stands
// whole on the floor in front of it, a little to the left. cd/ct: camera distance from the wall and sideways shift,
// ch: camera height, ly: aim height, kd/kt: Kai's distance from the wall and sideways shift (+ = screen left).
const WALL_C = new THREE.Vector3(-0.21, 0, -17.2), WALL_N = new THREE.Vector3(0.73, 0, 0.68).normalize();
const WALL_T = new THREE.Vector3(-WALL_N.z, 0, WALL_N.x);
const TOUR = [
  { cd: 8.6, ct: -2.4, ch: -0.5, ly: 3.4, kd: 1.4, kt: 3.0 },    // AI agents
  { cd: 8.8, ct: -2.9, ch: -0.3, ly: 3.5, kd: 1.6, kt: 2.7 },    // automation
  { cd: 8.4, ct: -2.2, ch: -0.6, ly: 3.3, kd: 1.3, kt: 3.2 },    // full-stack
  { cd: 8.6, ct: -3.1, ch: -0.8, ly: 3.7, kd: 1.4, kt: 2.9 },    // 3D on the web: low, looking up
  { cd: 8.9, ct: -2.6, ch: 0.0, ly: 3.2, kd: 1.6, kt: 3.1 },     // growth
];
const TOUR_M = { kd: 2.0, kt: 0.55, ch: -0.6, ly: 3.7 };    // phones: Kai nearer the camera, in front of the wall's lower left
const wallStop = (st, narrow) => {
  const kd = narrow ? TOUR_M.kd : st.kd, kt = narrow ? TOUR_M.kt : st.kt;
  const cam = WALL_C.clone().addScaledVector(WALL_N, st.cd).addScaledVector(WALL_T, st.ct * (narrow ? 0.45 : 1)).setY(narrow ? TOUR_M.ch + st.ch * 0.3 : st.ch);
  const look = WALL_C.clone().addScaledVector(WALL_T, narrow ? st.ct * 0.2 : st.ct * 0.4 + 1.1).setY(narrow ? TOUR_M.ly : st.ly);   // desktop: the wall right of centre, Kai on the left
  const lion = WALL_C.clone().addScaledVector(WALL_N, kd).addScaledVector(WALL_T, kt);
  const face = Math.atan2(cam.x - lion.x, cam.z - lion.z);
  return { cam, look, lion, face: face - 0.35 };    // turned a little toward the wall he is presenting
};
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const tourStop = (st, narrow) => {
  const K = fromPlan(st.k[0], st.k[1]).setY(0), F = fromPlan(st.f[0], st.f[1]).setY(0);
  const dir = F.clone().sub(K).normalize(), right = new THREE.Vector3(-dir.z, 0, dir.x);
  const d = (narrow ? st.nd || 1.33 : 1) * st.d * 2, side = narrow ? 0 : st.s * 2;
  const cam = K.clone().addScaledVector(dir, -d).addScaledVector(right, side).setY(narrow ? st.h + 0.1 : st.h);
  const look = K.clone().addScaledVector(dir, 2).addScaledVector(right, side).setY(narrow ? (st.nlh ?? st.lh + 0.2) : st.lh);
  const face = Math.atan2(cam.x - K.x, cam.z - K.z);
  return { cam, look, lion: K, face: wrapA(face + (narrow ? 0 : 0.18)) };
};
// the other sections get a spot of their own too, so scrolling the page is a walk through the studio
const SPOTS = {
  about:   { k: [-0.6, 0.3], f: [3.8, 8.6], d: 4.3, s: 1.6, h: 1.0, lh: 0.9, nd: 1.6, nlh: -1.6 },    // across to the tree, the lounge and the pods
  work:    { k: [-1.2, 1.4], f: [-0.6, 9.0], d: 4.4, s: 2.1, h: 1.0, lh: 0.9, nd: 1.6, nlh: -1.6 },   // the desks, the screens and people at work
  contact: { k: [-1.5, 0.8], f: [-6.2, 7.2], d: 4.3, s: 1.6, h: 1.0, lh: 1.2, nd: 1.9, nlh: -2.3 },   // back to the Kinetix AI sign and the video wall
};
const spotCache = new Map();
const spotShot = (base, key, narrow) => {
  const id = key + narrow;
  if (!spotCache.has(id)) { const a = tourStop(SPOTS[key], narrow); spotCache.set(id, { ...base, cam: a.cam.toArray(), look: a.look.toArray(), lion: a.lion.toArray(), ry: a.face }); }
  return spotCache.get(id);
};
// t runs 0..4 with the scroll; Kai holds at each stop, then walks to the next one
const tourShot = (base, t, narrow) => {
  const n = TOUR.length, i = Math.max(0, Math.min(n - 2, Math.floor(t))), raw = Math.max(0, Math.min(1, t - i));
  const f = raw * raw * (3 - 2 * raw);
  const a = wallStop(TOUR[i], narrow), b = wallStop(TOUR[i + 1], narrow);
  const lion = a.lion.clone().lerp(b.lion, f);
  // while walking he faces where he is going, and turns back to the camera as he arrives
  const walkYaw = Math.atan2(b.lion.x - a.lion.x, b.lion.z - a.lion.z);
  let face = a.face + wrapA(b.face - a.face) * f;
  face += wrapA(walkYaw - face) * Math.sin(Math.PI * f) * 0.85;
  return { ...base, cam: a.cam.clone().lerp(b.cam, f).toArray(), look: a.look.clone().lerp(b.look, f).toArray(), lion: lion.toArray(), ry: wrapA(face) };
};

export function initStage(canvas, { reduced, mobile }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: false, powerPreference: mobile ? "default" : "high-performance" });   // phones: less graphics memory
  } catch (e) { return null; }
  const gl = renderer.getContext();
  if (!gl || !renderer.capabilities.isWebGL2) return null;
  let DPR = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75);
  renderer.setPixelRatio(DPR);

  const room = createRoom(renderer, { mobile, ivory: IVORY, reduced });
  const wall = createWall("img/", { mobile });   // the video wall's live screens for What we build
  const scene = new THREE.Scene();          // the sharp layer: the lion
  const camera = new THREE.PerspectiveCamera(mobile ? 36 : 34, 1, 0.1, 80);
  if (location.search.includes("debug")) window.__studio = {
    probe: () => room.probe(camera),
    lamps: () => room.lamps().map((l) => [l.name, l.p.toArray().map((x) => +x.toFixed(2))]), bounds: () => room.bounds(),
    introAt: (t) => { if (intro) { intro.run = false; intro.t = t; } },   // pin the intro at t seconds
    introState: () => intro && { t: intro.t, run: intro.run, ready: !!intro.ready },
    hideKai: (v = true) => { lion.visible = !v; },
    floaters: () => F.debug(), decals: () => room.decalInfo(),
    K: () => K, info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, progs: renderer.info.programs.map((p) => p.name + ":" + p.cacheKey.slice(0, 40)) }),
    fur: () => K.furShells.map((m) => [m.visible, m.geometry.index.count, !!m.parent, m.material.type]).slice(0, 2).concat([K.furShells.length]),
    kaiPose: () => ({ yaw: +lion.rotation.y.toFixed(2), at: lion.position.toArray().map((x) => +x.toFixed(2)), cam: camera.position.toArray().map((x) => +x.toFixed(2)) }),
    // what the pointer at (x, y) will be over once the eased camera has settled there
    hitAt: (x, y) => { const c = camera.clone(); const k = Math.min(1, (cur.cam.distanceTo(cur.lion) / 5.4) ** 2); c.position.set(cur.cam.x + x * PAR_X * k, cur.cam.y + y * PAR_Y * k, cur.cam.z); c.lookAt(cur.look); return room.hitTest(c, x, y); },
  };
  // Kai is lit and reflected by the studio itself: a Cycles panorama taken from his spot (a neutral room until it loads)
  { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); }
  scene.environmentRotation.set(0, PANO_ROT, 0);
  new THREE.TextureLoader().load(`img/studio/pano${mobile ? "-m" : ""}.jpg`, (t) => {
    t.colorSpace = THREE.SRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping;
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose();
  });
  scene.environmentIntensity = 0.65;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;   // a filmic roll-off that keeps his colours true
  const noShadow = location.search.includes("noshadow");
  renderer.shadowMap.enabled = !mobile && !noShadow; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const qp = new URLSearchParams(location.search);   // (fur / furlen: only for testing)
  const lion = createKai("img/", { fur: qp.has("fur") ? +qp.get("fur") : mobile ? 5 : 12, furLen: qp.has("furlen") ? +qp.get("furlen") : 0.014, shadows: !mobile && !noShadow }); scene.add(lion);
  const K = lion.userData;
  const F = createFloaters(); lion.add(F.group);   // gears, chat, funnel, bolt and pipeline around him on the landing page
  let floatShow = 0, hoverFloat = null;

  /* ---------- pointer ---------- */
  const pointer = { x: 0, y: 0, has: false, last: 0 };
  const par = { x: 0, y: 0 }, PAR_X = 0.6, PAR_Y = 0.28;     // eased pointer, and how far it moves the camera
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
    room.click(camera, ndc.x, ndc.y);                  // every click sends a ripple of light through the studio
    const f = F.pick(ray); if (f) { F.click(f); return; }
    if (K.orbHit(ray)) { K.orbPoke(); return; }
    if (K.hit(ray)) { K.wave(); K.setHappy(true); setTimeout(() => K.setHappy(hoverKai), 1600); }
  });

  /* ---------- scroll-driven shots ---------- */
  const state = { step: -1, tour: 0 };
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const els = {
    hero: document.querySelector("#hero"), about: document.querySelector(".about"), skills: document.querySelector("#skills"),
    work: document.querySelector("#work"), contact: document.querySelector("#contact"),
  };
  // how much of the viewport a section covers (0..1)
  const cover = (el) => { if (!el) return 0; const r = el.getBoundingClientRect(); return clamp01((Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / innerHeight); };
  // the shot is a blend of the sections on screen, weighted by how much of the screen each one fills
  const blend = (set) => {
    const w = KEYS.map((k) => { const c = cover(els[k]); return c * c * (3 - 2 * c); });
    let sum = w.reduce((a, b) => a + b, 0);
    if (sum < 1e-4) { w[w.length - 1] = 1; sum = 1; }        // past the contact (the footer): keep the last shot
    const out = { cam: [0, 0, 0], look: [0, 0, 0], lion: [0, 0, 0], ry: 0, veil: 0, blur: 0, fx: 0, sink: 0, size: 1, full: 0, fov: 0 };
    out.size = 0;
    KEYS.forEach((k, i) => {
      const s = set[k], f = w[i] / sum;
      for (const p of ["cam", "look", "lion"]) for (let j = 0; j < 3; j++) out[p][j] += s[p][j] * f;
      for (const p of ["ry", "veil", "blur", "fx", "sink", "size", "full", "fov"]) out[p] += s[p] * f;
    });
    out.hero = cover(els.hero); out.skills = cover(els.skills);
    return out;
  };
  const cur = { cam: new THREE.Vector3(...SHOTS.hero.cam), look: new THREE.Vector3(...SHOTS.hero.look), lion: new THREE.Vector3(), ry: 0, veil: 0, blur: 0.12, fx: 0.5, sink: 0, size: 1, full: 1, fov: mobile ? 70 : 38 };
  let first = true;

  /* ---------- intro: Kai introduces himself and Kinetix AI, in the studio.
     Inspired by the user's two films: the studio starts dark and its lamps click on (the lion film);
     Kai stands whole in the room, waves, presents toward the Kinetix AI sign and the video wall,
     then walks up to his place (the reel's presenter by her desk); the view smears into the page
     and the page builds itself. main.js shows his lines as captions (and speaks them, with sound on). ---------- */
  const LAMP_AT = [0.45, 0.85, 1.25];   // each pendant clicks on
  const SUN = [1.0, 2.4];               // the daylight comes up
  const WAVE = 1.9, PRESENT = [4.4, 7.6], WALK = [7.7, 11.2], CUT = 11.6;
  const ORB = [10.8, 11.5];             // the orb forms beside him as he arrives
  const INTRO = CUT + 1.6;              // seconds
  const LINES = [
    [1.95, 4.2, "Hi, I'm Kai."],
    [4.45, 5.9, "Welcome to Kinetix AI."],
    [5.9, 8.6, "We build AI agents and automations that take the busywork off businesses."],
    [8.8, 11.0, "Let me show you around."],
  ];
  // where he starts (in front of the sign, beside the desks) and where he ends (his mark in the hero).
  // Positions come from the studio's plan, in metres.
  const P1 = fromPlan(0.25, 3.2).setY(0), P2 = new THREE.Vector3(0, 0, 0);
  const plan = (x, y, z) => fromPlan(x, y, z).toArray();
  // camera shots, [position, look-at] for wide and narrow screens: they open on the reference view of the atrium
  const SH = {
    open:    { d: [plan(3.4, -3.6, 2.9), plan(-1.6, 8.6, 2.6)], m: [plan(5.6, -3.4, 2.4), plan(-2.6, 6.6, 3.0)] },
    present: { d: [plan(2.9, 0.2, 1.75), plan(-1.6, 4.6, 2.2)], m: [plan(3.3, -0.6, 1.8), plan(-1.2, 4.4, 2.1)] },
    arrive:  { d: [HERO_D.cam, HERO_D.look], m: [HERO_M.cam, HERO_M.look] },
  };
  const lampK = (t) => t < 0 ? 0 : t < 0.07 ? 1 : t < 0.13 ? 0.3 : t < 0.19 ? 0.9 : t < 0.24 ? 0.55 : Math.min(1, 0.55 + (t - 0.24) * 3);   // a click and a flicker
  let lampsW = null;                    // the lamps in world space
  let intro = null;                     // { t, run, onTime, done }
  const ss = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const camRight = new THREE.Vector3(), orbP = new THREE.Vector3(), cA = new THREE.Vector3(), cB = new THREE.Vector3(), lA = new THREE.Vector3(), lB = new THREE.Vector3(), kpos = new THREE.Vector3();
  // the intro starts once the studio and Kai have loaded (Kai is on screen from the first second)
  let kaiLoaded = false; K.ready.then(() => { kaiLoaded = true; });
  const readyAll = () => new Promise((res) => {
    const t0 = performance.now();
    const tick = () => ((room.ready && kaiLoaded) || performance.now() - t0 > 9000 ? res() : setTimeout(tick, 100));
    tick();
  });
  // Kai's place, facing and what he does at intro time t; returns his speed (world units / s)
  const kaiAt = (t, out) => {
    const u = ss(WALK[0], WALK[1], t);
    out.lerpVectors(P1, P2, u);
    const du = (ss(WALK[0], WALK[1], t + 0.02) - ss(WALK[0], WALK[1], t - 0.02)) / 0.04;
    return du * P1.distanceTo(P2);
  };
  const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
  const endIntro = () => {
    const d = intro.done; intro = null;
    room.setDim(1); room.setLamps([]); K.setLight(1); K.setBirth(1); K.setFull(cur.full); K.gesture(null); K.setWalk(0);
    lion.userData.introYaw = null; scene.environmentIntensity = 0.65; first = true; d && d();
  };
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    room.resize(w * DPR, h * DPR);
  };
  new ResizeObserver(resize).observe(canvas); resize();

  /* ---------- loop ---------- */
  const clock = new THREE.Clock();
  const v3 = new THREE.Vector3(), proj = new THREE.Vector3(), prevLion = new THREE.Vector3();
  const aimPlane = new THREE.Plane(), aimP = new THREE.Vector3();
  const frame = () => {
    // fades use real time (so slow devices aren't left half-way); motion uses a capped step
    const rawDt = Math.min(clock.getDelta(), 0.5), dt = Math.min(rawDt, 0.05), t = clock.elapsedTime;
    const narrow = canvas.clientWidth < 760;
    const set = narrow ? SHOTS_M : SHOTS;
    const S = blend({ ...set, about: spotShot(set.about, "about", narrow), work: spotShot(set.work, "work", narrow), contact: spotShot(set.contact, "contact", narrow),
      skills: reduced ? spotShot(set.skills, "work", narrow) : tourShot(set.skills, state.tour, narrow) });
    const k = first ? 1 : 1 - Math.exp(-4.5 * rawDt);
    first = false;
    cur.cam.lerp(v3.set(...S.cam), k); cur.look.lerp(proj.set(...S.look), k);
    prevLion.copy(cur.lion); cur.lion.lerp(v3.set(...S.lion), k);
    for (const p of ["ry", "veil", "blur", "fx", "sink", "size", "full", "fov"]) cur[p] += (S[p] - cur[p]) * k;

    // the studio is real 3D now, so the pointer moves the view through it, eased so the room drifts rather than jumps
    const kp = 1 - Math.exp(-3 * rawDt);
    const steer = pointer.has && !reduced && !intro;
    par.x += ((steer ? pointer.x : 0) - par.x) * kp;
    par.y += ((steer ? pointer.y : 0) - par.y) * kp;
    // close to Kai (the hero) the same drift would swing him across the screen, so it shrinks with the distance
    const parK = Math.min(1, (cur.cam.distanceTo(cur.lion) / 5.4) ** 2);
    camera.position.set(cur.cam.x + par.x * PAR_X * parK, cur.cam.y + par.y * PAR_Y * parK, cur.cam.z);
    camera.lookAt(cur.look);
    if (Math.abs(camera.fov - cur.fov) > 0.01) { camera.fov = cur.fov; camera.updateProjectionMatrix(); }

    // the lion walks to its place; the step bob follows how fast it is moving
    lion.position.copy(cur.lion);
    lion.rotation.y = cur.ry;
    lion.scale.setScalar(cur.size);
    // keep his faded waist at the bottom of the screen (or `sink` below / above it)
    camera.updateMatrixWorld();
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), target = -1.04 - cur.sink;
    for (let i = 0; i < 2; i++) {
      proj.set(lion.position.x, lion.position.y + K.cutHeight, lion.position.z);
      const dist = proj.distanceTo(camera.position);
      proj.project(camera);
      lion.position.y += (target - proj.y) * dist * tan;
    }
    // in the hero he stands whole on the studio floor
    if (cur.full > 0.001) lion.position.y = THREE.MathUtils.lerp(lion.position.y, -1.2 - K.feet * cur.size, cur.full);
    if (!intro) K.setFull(cur.full);
    const speed = prevLion.distanceTo(cur.lion) / Math.max(rawDt, 1e-3);
    K.setWalk(Math.min(1, speed * 0.6));
    const inSkills = S.skills > 0.6;
    K.setSkill(inSkills && state.step >= 0 ? state.step : 4);
    // the video wall shows the skill Kai is presenting while the section is on screen
    wall.set(Math.max(0, state.step), S.skills > 0.35 && !intro);
    wall.update(rawDt);
    room.setWallMap(wall.active ? wall.texture : null);

    // where the lion looks: the cursor; when idle, around the room, or at the skill text
    let lx = 0, ly = 0;
    const idle = !pointer.has || performance.now() - pointer.last > 3500;
    if (idle && inSkills) { lx = narrow ? 0 : 0.7; ly = narrow ? -0.6 : 0; }
    else if (idle && !reduced) { lx = Math.sin(t * 0.5) * 0.5; ly = Math.sin(t * 0.37) * 0.25; }
    else if (pointer.has) {
      K.head.getWorldPosition(proj); proj.project(camera);
      lx = THREE.MathUtils.clamp((pointer.x - proj.x) * 1.3, -1, 1); ly = THREE.MathUtils.clamp((pointer.y - proj.y) * 1.5, -1, 1);
    }
    if (!intro || intro.t >= CUT) K.look(lx, ly);
    K.setRef(cur.cam); K.setNarrow(narrow);

    // his gestures lean toward the words of the section that fills the screen (not in the hero or the work)
    {
      const c = { hero: cover(els.hero), about: cover(els.about), skills: cover(els.skills), work: cover(els.work), contact: cover(els.contact) };
      const best = Object.keys(c).reduce((a, b) => (c[b] > c[a] ? b : a));
      // the orb stays beside him on the landing page; as the hero scrolls away it goes into his hand
      K.setMorph(THREE.MathUtils.clamp((0.85 - c.hero) / 0.5, 0, 1));
      floatShow = window.__noFloat ? 0 : THREE.MathUtils.clamp((c.hero - 0.45) / 0.4, 0, 1);   // (__noFloat: used to take the poster picture)
      let el = null;
      if (c[best] > 0.55) {
        if (best === "about") el = document.getElementById("about-text");
        else if (best === "skills") el = (state.step >= 0 && document.querySelectorAll(".turn-steps li h3")[state.step]) || document.getElementById("skills-title");
        else if (best === "contact") el = document.getElementById("contact-title");
      }
      const r = el && el.getBoundingClientRect();
      if (r && r.width > 0 && r.bottom > 0 && r.top < innerHeight) {
        // aim at the point of the text block nearest to Kai, a little inside it
        K.head.getWorldPosition(proj); proj.project(camera);
        const hx = (proj.x + 1) / 2 * innerWidth, hy = (1 - proj.y) / 2 * innerHeight;
        const px = THREE.MathUtils.clamp(hx, r.left + 16, r.right - 16), py = THREE.MathUtils.clamp(hy, r.top + 10, r.bottom - 10);
        ndc.set(px / innerWidth * 2 - 1, -(py / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
        aimPlane.set(v3.set(0, 0, 1), -(lion.position.z + 0.6));
        if (ray.ray.intersectPlane(aimPlane, aimP)) K.pointAt(aimP); else K.pointAt(null);
      } else K.pointAt(null);
    }
    F.setNarrow(narrow);
    // the floating objects drift around the screen and keep off Kai's face, his orb and the logo
    const fShow = floatShow * (intro ? THREE.MathUtils.clamp((intro.t - CUT) / 0.8, 0, 1) : 1);
    const avoid = [];
    if (fShow > 0.01) {
      const toPx = (w, rw) => {   // a world point and a world radius, as a circle in pixels
        cA.copy(w).project(camera); cB.copy(w).addScaledVector(camRight.setFromMatrixColumn(camera.matrixWorld, 0), rw).project(camera);
        return { x: (cA.x + 1) / 2 * innerWidth, y: (1 - cA.y) / 2 * innerHeight, r: Math.abs(cB.x - cA.x) / 2 * innerWidth };
      };
      K.head.getWorldPosition(lA); lA.y += 0.12 * lion.scale.x; avoid.push({ ...toPx(lA, 0.88 * lion.scale.x), k: 1.4 });   // his face and mane
      K.orbWorld(lB); avoid.push({ ...toPx(lB, 0.34 * lion.scale.x), k: 0.8 });
      const sr = room.signRect(camera); if (sr) avoid.push({ rect: sr, k: 1.1 });
    }
    F.update(rawDt, t, { show: fShow, px: par.x, py: par.y, reduced, camera, avoid,
      pointer: { has: pointer.has, x: (pointer.x + 1) / 2 * innerWidth, y: (1 - pointer.y) / 2 * innerHeight } });

    let light = 1;
    if (intro) {
      if (intro.run) intro.t = Math.min(INTRO, intro.t + rawDt);
      const t = intro.t, before = t < CUT;
      const sun = ss(SUN[0], SUN[1], t);
      light = 0.06 + 0.94 * sun;
      if (before) {
        // ---- Kai, whole, in the room ----
        const sp = kaiAt(t, kpos);
        lion.position.set(kpos.x, -1.2 - K.feet, kpos.z); lion.scale.setScalar(1);
        const sh = narrow ? "m" : "d";
        const camAt = (name) => SH[name][sh];
        // the shots: opening wide on him and the wall, easing a little closer as he presents, then
        // following him as he walks up, ending on him whole in front of the camera
        const a0 = camAt("open"), a1 = camAt("present"), a2 = camAt("arrive");
        const k1 = ss(3.6, PRESENT[1], t), k2 = ss(WALK[0] - 0.2, WALK[1] + 0.2, t);
        cA.fromArray(a0[0]).lerp(cB.fromArray(a1[0]), k1); lA.fromArray(a0[1]).lerp(lB.fromArray(a1[1]), k1);
        cA.lerp(cB.fromArray(a2[0]), k2); lA.lerp(lB.fromArray(a2[1]), k2);
        // while he walks, the look leans on him so he stays in frame
        const follow = Math.sin(Math.PI * clamp01((t - WALK[0]) / (WALK[1] - WALK[0]))) * 0.5;
        lA.lerp(lB.set(kpos.x, 1.4, kpos.z), follow);
        camera.position.copy(cA); camera.lookAt(lA); camera.updateMatrixWorld();
        // facing: toward the camera when he greets and presents (a little turned, so his right arm opens
        // toward the sign), along his path when he walks, then square to the front as he arrives
        const toCam = yawTo(kpos, camera.position);
        const walking = t > WALK[0] - 0.15 && t < WALK[1] + 0.1;
        let yaw = t < PRESENT[0] - 0.3 ? toCam * 0.85 : t < WALK[0] - 0.15 ? toCam * 0.85 - 0.45 * ss(PRESENT[0] - 0.3, PRESENT[0] + 0.4, t) : yawTo(P1, P2);
        if (t > WALK[1] - 0.3) yaw = THREE.MathUtils.lerp(yawTo(P1, P2), 0, ss(WALK[1] - 0.3, WALK[1] + 0.35, t));
        lion.rotation.y = lion.userData.introYaw = lion.userData.introYaw == null ? yaw : THREE.MathUtils.lerp(lion.userData.introYaw, yaw, 1 - Math.exp(-6 * rawDt));
        K.setFull(1);
        K.setWalk(walking ? Math.min(1, sp / 0.6) : 0, sp);
        K.gesture(t >= WAVE && t < PRESENT[0] - 0.2 ? "wave" : t >= PRESENT[0] && t < PRESENT[1] ? "presentR" : t >= LINES[3][0] && t < WALK[0] ? "talk" : null);
        // he looks at the camera (his head turns against his body's turn)
        lion.updateMatrixWorld(true);
        K.head.getWorldPosition(orbP); const toC = yawTo(orbP, camera.position) - lion.rotation.y;
        K.look(THREE.MathUtils.clamp(toC / 0.6, -1, 1) * (walking ? 0.3 : 1), walking ? -0.1 : 0.05);
      } else {
        K.setFull(cur.full); K.gesture(null);
      }
      // the lamps: each one's pool of light on screen
      if (!lampsW || !lampsW.length) lampsW = room.lamps().filter((l) => /^globe/.test(l.name)).map((l) => l.p);
      let lampSum = 0;
      room.setLamps(lampsW.slice(0, 3).map((p, i) => {
        const s = lampK(t - LAMP_AT[i]); lampSum += s;
        proj.copy(p).project(camera);
        return [(proj.x + 1) / 2, (proj.y + 1) / 2, 0.2, s];
      }));
      // the orb forms beside him as he arrives
      const birth = ss(ORB[0], ORB[1], t);
      K.setBirth(birth);
      lion.updateMatrixWorld(true); K.orbWorld(orbP); proj.copy(orbP).project(camera);
      room.setDim(light, (proj.x + 1) / 2, (proj.y + 1) / 2, 0.22 * birth * (before ? 1 : 0));
      const kl = Math.min(1, 0.12 + lampSum * 0.1 + 0.88 * sun);
      K.setLight(kl);
      scene.environmentIntensity = 0.65 * kl;
      if (intro.onTime) intro.onTime(t, INTRO);
      if (t >= INTRO) endIntro();
    }

    K.update(dt, reduced, rawDt);

    if (pointer.has) {
      ndc.set(pointer.x, pointer.y); ray.setFromCamera(ndc, camera);
      const f = F.pick(ray);
      if (f !== hoverFloat) { hoverFloat = f; F.hover(f); }
      // the orb leans toward the cursor, and lights up when the cursor is on it
      const onOrb = !f && K.orbHit(ray);
      K.orbWorld(orbP); proj.copy(orbP).project(camera);
      K.orbLean((pointer.x - proj.x) * 1.6, (pointer.y - proj.y) * 1.6, onOrb);
      document.body.classList.toggle("orb-hover", onOrb);
      const h = !f && !onOrb && K.hit(ray);
      if (h !== hoverKai) { hoverKai = h; K.setHappy(h); document.body.classList.toggle("kai-hover", h); }
    }

    room.pointer(pointer.x, pointer.y, pointer.has && !reduced);
    room.update(t, dt, reduced);
    renderer.autoClear = true;
    // focus the lens on Kai's face; the hero is shot like a portrait, the sections a little deeper
    K.head.getWorldPosition(proj);
    room.setFocus(Math.max(1, proj.distanceTo(camera.position)), (reduced ? 0.25 : THREE.MathUtils.lerp(0.55, 0.38, S.hero)) * (1 - 0.85 * S.skills));   // the video wall stays sharp
    room.render(camera, cur.veil, cur.blur, cur.fx, rawDt);
    renderer.autoClear = false; renderer.clearDepth();
    renderer.render(scene, camera);
    renderer.autoClear = true;
    document.body.classList.toggle("on-photo", S.hero > 0.55);
  };
  // if the device can't keep up, lower the resolution (never below 0.75) instead of stuttering
  let slow = 0, samples = 0, acc = 0, lastT = performance.now();
  const adapt = () => {
    const now = performance.now(), ms = now - lastT; lastT = now;
    if (ms > 200) return;                              // tab was hidden or a long pause: ignore
    acc += ms; samples++;
    if (samples < 45) return;
    const avg = acc / samples; acc = 0; samples = 0;
    if (avg > 26 && DPR > 0.75) { if (++slow >= 2) { DPR = Math.max(0.75, DPR - 0.25); renderer.setPixelRatio(DPR); resize(); slow = 0; } }
    else slow = 0;
  };
  let raf = 0;
  // health, for main.js: frames drawn with the studio and Kai loaded, how long they take, and errors in a row
  const health = { good: 0, ms: 999, errors: 0 };
  let healthT = 0;
  // never let one bad frame stop the page: keep looping, and if the intro is playing, end it so the hero shows
  const loop = () => {
    try {
      frame(); adapt(); health.errors = 0;
      if (room.ready && kaiLoaded) {
        const now = performance.now();
        if (healthT) { const ms = Math.min(500, now - healthT); health.ms = health.good < 2 ? ms : health.ms * 0.85 + ms * 0.15; }
        healthT = now; health.good++;
      }
    } catch (e) {
      console.error(e);
      if (++health.errors >= 3) window.dispatchEvent(new Event("stage-fail"));
      if (intro) { try { endIntro(); } catch (e2) { const d = intro && intro.done; intro = null; d && d(); } }
    }
    raf = requestAnimationFrame(loop);
  };
  document.addEventListener("visibilitychange", () => {
    if (raf === -2) return;   // the 3D was switched off
    if (document.hidden) { cancelAnimationFrame(raf); raf = -1; }
    else if (raf === -1) { raf = 0; clock.getDelta(); lastT = performance.now(); loop(); }
  });
  return {
    state,
    start() { if (!raf) { clock.getDelta(); loop(); } },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    // (when the page is hidden the loop pauses and resumes by itself)
    renderOnce() { frame(); },
    // the 3D intro: dark from now on; it plays once Kai and the studio have loaded. Resolves at the end.
    intro(onTime) {
      if (reduced) return Promise.resolve();
      intro = { t: 0, run: false, onTime };
      return new Promise((res) => { intro.done = res; readyAll().then(() => { if (intro) intro.ready = true; }); });
    },
    skipIntro() { if (intro) { intro.run = true; intro.t = INTRO; } },
    // main.js starts the intro once the device draws the studio smoothly (__introHold: a test hook that holds it at the start)
    playIntro() { if (intro && intro.ready && !window.__introHold) intro.run = true; },
    get health() { return health; },
    stop3d() { cancelAnimationFrame(raf); raf = -2; },
    INTRO_LINES: LINES, INTRO_CUT: CUT, INTRO_TOTAL: INTRO,
    // when main.js builds each piece of the page: one per lamp, then the headline at sunrise, the rest as the orb forms
    INTRO_BEATS: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => CUT + 0.15 + i * 0.16),
    get introReady() { return !!(intro && intro.ready); },
    wave() { K.wave(); setTimeout(() => K.setHappy(hoverKai), 1600); },
  };
}
