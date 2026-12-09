// The persistent 3D stage behind the page: Kai, a warm ivory studio, floating objects that
// dodge the cursor, an orange node network, and scroll-driven camera moves.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { createRobot } from "./robot.js";

const IVORY = "#f3ede2";

export function initStage(canvas, { reduced, mobile }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  } catch (e) { return null; }
  if (!renderer.getContext()) return null;
  const DPR = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
  renderer.setPixelRatio(DPR);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(IVORY);
  scene.fog = new THREE.Fog(IVORY, 9, 26);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);

  /* ---------- light ---------- */
  scene.add(new THREE.HemisphereLight("#fff6ea", "#d8cdb9", 0.9));
  const key = new THREE.DirectionalLight("#fff1dc", 2.4);
  key.position.set(3.5, 6, 4.5); key.castShadow = true;
  key.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 6, bottom: -2, near: 1, far: 20 });
  key.shadow.radius = 6; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  scene.add(key);
  const rim = new THREE.PointLight("#ff8a2a", 14, 9, 2); rim.position.set(-2.4, 2.8, -2.2); scene.add(rim);
  const rim2 = new THREE.PointLight("#ffc48a", 6, 8, 2); rim2.position.set(2.6, 1.4, -1.8); scene.add(rim2);

  /* ---------- floor: shadow catcher, turntable rings ---------- */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: "#3a2a18", opacity: 0.22 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2.2, 96), new THREE.MeshStandardMaterial({ color: "#e8dfcf", roughness: 0.9 }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.002; disc.receiveShadow = true; scene.add(disc);
  const rings = new THREE.Group(); scene.add(rings);
  [2.2, 2.6, 3.4, 4.6].forEach((r, i) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + (i ? 0.008 : 0.025), 160), new THREE.MeshBasicMaterial({ color: i ? "#cdbfa6" : "#f07d22", transparent: true, opacity: i ? 0.8 : 0.9 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.004; rings.add(ring);
  });
  const ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.002, 0.12), new THREE.MeshBasicMaterial({ color: "#b9a98e" }), 72);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2; m4.makeRotationY(-a).setPosition(Math.cos(a) * 2.85, 0.005, Math.sin(a) * 2.85); ticks.setMatrixAt(i, m4); }
  rings.add(ticks);

  /* ---------- Kai ---------- */
  const kai = createRobot(); scene.add(kai);
  const K = kai.userData;

  /* ---------- floating objects that dodge the cursor ---------- */
  const mats = {
    ink: new THREE.MeshPhysicalMaterial({ color: "#121318", roughness: 0.2, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.1 }),
    orange: new THREE.MeshPhysicalMaterial({ color: "#f07d22", roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
    ivory: new THREE.MeshPhysicalMaterial({ color: "#efe7d8", roughness: 0.3, clearcoat: 0.8 }),
    glass: new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.05, transmission: 1, thickness: 0.6, ior: 1.45, clearcoat: 1 }),
  };
  const geos = [
    new RoundedBoxGeometry(0.55, 0.55, 0.55, 5, 0.12), new THREE.TorusGeometry(0.32, 0.12, 24, 64), new THREE.SphereGeometry(0.3, 48, 32),
    new THREE.IcosahedronGeometry(0.34, 0), new THREE.CapsuleGeometry(0.14, 0.4, 8, 24), new THREE.TorusKnotGeometry(0.22, 0.07, 128, 16),
  ];
  const spots = [
    [-3.6, 3.2, -2.2, 0, "ink"], [3.8, 3.6, -2.8, 1, "orange"], [-2.6, 0.9, 0.6, 2, "glass"], [3.0, 1.0, 0.8, 0, "ivory"],
    [-5.2, 1.9, -4.5, 5, "orange"], [5.6, 2.4, -4, 3, "ink"], [-1.9, 4.3, -3.4, 4, "orange"], [2.0, 4.4, -2.4, 2, "ink"],
    [-4.4, 0.5, -1.4, 3, "ivory"], [4.7, 0.6, -1.0, 4, "ink"], [0.2, 5.0, -5.5, 1, "ivory"], [-6.5, 3.8, -7, 0, "orange"],
  ].slice(0, mobile ? 8 : 12);
  const floaters = spots.map(([x, y, z, g, m], i) => {
    const o = new THREE.Mesh(geos[g], mats[m]); o.castShadow = true; o.receiveShadow = true;
    o.position.set(x, y, z); o.userData = { home: new THREE.Vector3(x, y, z), vel: new THREE.Vector3(), spin: new THREE.Vector3((i % 3) * 0.2 + 0.1, 0.25, 0.1), phase: i * 1.7, floater: true };
    o.scale.setScalar(0.8 + ((i * 37) % 10) / 20);
    scene.add(o); return o;
  });

  /* ---------- node network behind Kai ---------- */
  const N = mobile ? 46 : 80;
  const nodePos = new Float32Array(N * 3), nodeBase = [];
  for (let i = 0; i < N; i++) {
    const th = Math.random() * Math.PI * 2, ph = Math.acos(1 - Math.random() * 1.1), r = 5.5 + Math.random() * 2.5;
    const v = new THREE.Vector3(Math.sin(ph) * Math.cos(th) * r * 1.4, 1.6 + Math.cos(ph) * r * 0.7, -Math.abs(Math.sin(ph) * Math.sin(th) * r) - 2.5);
    nodeBase.push(v); nodePos.set([v.x, v.y, v.z], i * 3);
  }
  const ng = new THREE.BufferGeometry(); ng.setAttribute("position", new THREE.BufferAttribute(nodePos, 3));
  const net = new THREE.Group(); scene.add(net);
  net.add(new THREE.Points(ng, new THREE.PointsMaterial({ color: "#f07d22", size: 0.07, transparent: true, opacity: 0.85 })));
  const MAXL = N * 6, linePos = new Float32Array(MAXL * 6), lineCol = new Float32Array(MAXL * 6);
  const lg = new THREE.BufferGeometry();
  lg.setAttribute("position", new THREE.BufferAttribute(linePos, 3)); lg.setAttribute("color", new THREE.BufferAttribute(lineCol, 3));
  const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55 }));
  net.add(lines);
  const cA = new THREE.Color("#e9dfcf"), cB = new THREE.Color("#f07d22");

  /* ---------- pointer ---------- */
  const pointer = { x: 0, y: 0, has: false, last: 0, sx: -1e4, sy: -1e4 };
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  window.addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = -(e.clientY / innerHeight) * 2 + 1;
    pointer.sx = e.clientX; pointer.sy = e.clientY; pointer.has = true; pointer.last = performance.now();
  }, { passive: true });
  const isUI = (el) => el && el.closest("a,button,input,textarea,select,label,.hero-copy,.turn-steps,.contact-copy");
  let hoverKai = false;
  window.addEventListener("click", (e) => {
    if (!state.visible || isUI(e.target)) return;
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
    if (K.hit(ray)) { K.wave(); K.setHappy(true); setTimeout(() => K.setHappy(hoverKai), 1600); return; }
    const hit = ray.intersectObjects(floaters, false)[0];
    if (!hit) return;
    if (hit.object.userData.floater) { hit.object.userData.vel.add(new THREE.Vector3((Math.random() - 0.5) * 3, 3, (Math.random() - 0.5) * 2)); hit.object.userData.spin.multiplyScalar(-6); }
  });

  /* ---------- scroll-driven shots ---------- */
  // each shot: camera position, look-at point, Kai x offset, Kai turn
  const SHOTS = {
    hero:    { cam: [0, 2.1, 6.7], look: [0, 2.0, 0], kx: 0, fov: 32 },
    heroM:   { cam: [0, 1.3, 10.4], look: [0, 1.05, 0], kx: 0, fov: 38 },
    skills:  { cam: [0.4, 2.1, 10.2], look: [0, 1.85, 0], kx: -1.35, fov: 32 },
    skillsM: { cam: [0, 1.7, 9.8], look: [0, 1.5, 0], kx: 0, fov: 38 },
    contact: { cam: [0.6, 2.0, 8.2], look: [0, 1.9, 0], kx: -1.6, fov: 32 },
    contactM:{ cam: [0, 1.0, 11], look: [0, 0.6, 0], kx: 0, fov: 38 },
  };
  const state = { p1: 0, turn: 0, p3: 0, visible: true, skillsActive: false };
  const lerpArr = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const ease = (t) => t * t * (3 - 2 * t);
  const cur = { cam: new THREE.Vector3(...SHOTS.hero.cam), look: new THREE.Vector3(...SHOTS.hero.look), kx: 0, fov: 32 };

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas); resize();

  /* ---------- loop ---------- */
  const clock = new THREE.Clock();
  let turnAngle = 0;
  const v3 = new THREE.Vector3(), proj = new THREE.Vector3();
  const frame = () => {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    const narrow = canvas.clientWidth < 760;
    const H = narrow ? SHOTS.heroM : SHOTS.hero, S = narrow ? SHOTS.skillsM : SHOTS.skills, C = narrow ? SHOTS.contactM : SHOTS.contact;
    const a = ease(state.p1), c = ease(state.p3);
    const pick = (k) => lerpArr(lerpArr(k === "kx" ? [H.kx] : k === "fov" ? [H.fov] : H[k], k === "kx" ? [S.kx] : k === "fov" ? [S.fov] : S[k], a), k === "kx" ? [C.kx] : k === "fov" ? [C.fov] : C[k], c);
    const k = 1 - Math.exp(-6 * dt);
    cur.cam.lerp(v3.set(...pick("cam")), k); cur.look.lerp(proj.set(...pick("look")), k);
    cur.kx += (pick("kx")[0] - cur.kx) * k; cur.fov += (pick("fov")[0] - cur.fov) * k;
    // gentle parallax on the camera from the cursor
    const px = pointer.has && !reduced ? pointer.x : 0, py = pointer.has && !reduced ? pointer.y : 0;
    camera.position.set(cur.cam.x + px * 0.35, cur.cam.y + py * 0.18, cur.cam.z);
    camera.fov = cur.fov; camera.updateProjectionMatrix(); camera.lookAt(cur.look);

    // Kai: position, scroll turn, and where to look
    kai.position.x = cur.kx;
    // half-body in the hero and contact, full-body turnaround in the skills section
    const cl = (x) => Math.min(1, Math.max(0, x));
    const bust = Math.max(1 - cl((a - 0.15) / 0.5), cl((c - 0.25) / 0.5));
    turnAngle += (state.turn * Math.PI * 2 * (1 - c) - turnAngle) * (1 - Math.exp(-8 * dt));
    K.setMode(bust, turnAngle);
    let lx = 0, ly = 0;
    const idle = !pointer.has || performance.now() - pointer.last > 3500;
    if (idle && !reduced) { lx = Math.sin(t * 0.5) * 0.5; ly = Math.sin(t * 0.37) * 0.25; }
    else if (pointer.has) {
      // aim at the cursor relative to Kai's head on screen
      K.head.getWorldPosition(proj); proj.project(camera);
      lx = THREE.MathUtils.clamp((pointer.x - proj.x) * 1.4, -1, 1); ly = THREE.MathUtils.clamp((pointer.y - proj.y) * 1.6, -1, 1);
    }
    K.look(lx * bust, ly * bust);
    K.update(dt, reduced);

    // hover on Kai
    if (pointer.has) {
      ndc.set(pointer.x, pointer.y); ray.setFromCamera(ndc, camera);
      const h = K.hit(ray);
      if (h !== hoverKai) { hoverKai = h; K.setHappy(h); document.body.classList.toggle("kai-hover", h); }
    }

    // floaters: bob, spin, and dodge the cursor in screen space
    for (const o of floaters) {
      const u = o.userData;
      if (!reduced) {
        o.getWorldPosition(proj); proj.project(camera);
        const sx = (proj.x + 1) / 2 * innerWidth, sy = (1 - proj.y) / 2 * innerHeight;
        const dx = sx - pointer.sx, dy = sy - pointer.sy, d2 = dx * dx + dy * dy, R = 220;
        if (d2 < R * R) { const f = (1 - Math.sqrt(d2) / R) * 9 * dt; u.vel.x += (dx / Math.sqrt(d2 + 1)) * f; u.vel.y -= (dy / Math.sqrt(d2 + 1)) * f; }
        u.vel.x += (u.home.x - o.position.x) * 2.2 * dt; u.vel.y += (u.home.y + Math.sin(t * 0.8 + u.phase) * 0.18 - o.position.y) * 2.2 * dt; u.vel.z += (u.home.z - o.position.z) * 2.2 * dt;
        u.vel.multiplyScalar(1 - 2.6 * dt); o.position.addScaledVector(u.vel, dt);
        o.rotation.x += u.spin.x * dt; o.rotation.y += u.spin.y * dt; o.rotation.z += u.spin.z * dt;
        u.spin.lerp(v3.set(0.15, 0.25, 0.1), dt * 0.8);
      }
    }

    // network: drift, lean toward the cursor, link nearby nodes
    if (!reduced) {
      net.rotation.y += (px * 0.12 - net.rotation.y) * dt * 2; net.rotation.x += (-py * 0.06 - net.rotation.x) * dt * 2;
      for (let i = 0; i < N; i++) { const b = nodeBase[i]; nodePos[i * 3 + 1] = b.y + Math.sin(t * 0.6 + i) * 0.12; nodePos[i * 3] = b.x + Math.cos(t * 0.4 + i * 1.3) * 0.12; }
      ng.attributes.position.needsUpdate = true;
    }
    let n = 0;
    for (let i = 0; i < N && n < MAXL; i++) for (let j = i + 1; j < N && n < MAXL; j++) {
      const ax = nodePos[i * 3], ay = nodePos[i * 3 + 1], az = nodePos[i * 3 + 2], bx = nodePos[j * 3], by = nodePos[j * 3 + 1], bz = nodePos[j * 3 + 2];
      const d = (ax - bx) ** 2 + (ay - by) ** 2 + (az - bz) ** 2;
      if (d < 4.2) {
        const w = 1 - d / 4.2, col = cA.clone().lerp(cB, w);
        linePos.set([ax, ay, az, bx, by, bz], n * 6); lineCol.set([col.r, col.g, col.b, col.r, col.g, col.b], n * 6); n++;
      }
    }
    lg.setDrawRange(0, n * 2); lg.attributes.position.needsUpdate = true; lg.attributes.color.needsUpdate = true;
    rings.rotation.y = turnAngle * 0.5 + (reduced ? 0 : t * 0.03);

    renderer.render(scene, camera);
  };
  let raf = 0;
  const loop = () => { frame(); raf = requestAnimationFrame(loop); };
  const api = {
    state,
    start() { if (!raf) { clock.getDelta(); loop(); } },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    renderOnce() { frame(); },
    wave() { K.wave(); },
  };
  return api;
}
