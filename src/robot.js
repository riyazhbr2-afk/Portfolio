// Kai, built from the original Kinetix AI artwork rather than approximated with primitives.
//
// Half-body (hero and contact): the hero illustration is cut into layers. The body is a
// relief mesh pushed out by a depth map, so it has real parallax. The helmet is projected
// onto a dome, so it turns like a real head. The eyes and brows are separate pieces over a
// repainted visor, so they can track the cursor, blink and smile.
//
// Full body (skills turnaround): the five model-sheet views, cross-faded as Kai turns.
import * as THREE from "three";

const PX = 3.9 / 1024;            // world units per pixel of the 1024px hero art
const ORIGIN = [480, 1024];       // art pixel that sits at Kai's local (0, 0): centre of the helmet, bottom edge
const HEAD = { cx: 480, cy: 348, r: 246, crop: [203, 98, 731, 600], depth: 0.85 };
const PIVOT = [480, 575];         // neck pivot, in art pixels
const FEATURES = {               // crop boxes [x0, y0, x1, y1] of eyes and brows
  eyeL: [415, 343, 520, 470], eyeR: [606, 351, 688, 472],
  browL: [406, 297, 520, 350], browR: [618, 308, 700, 360],
};
const ORB_AT = [850, 500];        // where the orb floats, over the raised hand

const wx = (px) => (px - ORIGIN[0]) * PX;
const wy = (py) => (ORIGIN[1] - py) * PX;
const domeZ = (px, py) => {
  const d2 = (px - HEAD.cx) ** 2 + (py - HEAD.cy) ** 2;
  return d2 < HEAD.r ** 2 ? Math.sqrt(HEAD.r ** 2 - d2) * PX * HEAD.depth : 0;
};

function loadImage(src) {
  return new Promise((res, rej) => { const i = new Image(); i.decoding = "async"; i.onload = () => res(i); i.onerror = rej; i.src = src; });
}
function texFrom(img) {
  const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t;
}
// alpha lookup so hover and click only count on Kai's pixels, not the empty corners
function alphaReader(img, scale = 0.25) {
  const w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data;
  return (u, v) => d[(Math.min(h - 1, Math.floor((1 - v) * h)) * w + Math.min(w - 1, Math.floor(u * w))) * 4 + 3] / 255;
}
const artMat = (map) => new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, opacity: 0, toneMapped: false });

export function createRobot(base = "img/") {
  const robot = new THREE.Group(); robot.name = "kai";
  const bust = new THREE.Group(); robot.add(bust);       // half-body from the hero art
  const full = new THREE.Group(); robot.add(full);       // full-body turnaround
  const body = new THREE.Group(); bust.add(body);
  const head = new THREE.Group(); head.position.set(wx(PIVOT[0]), wy(PIVOT[1]), 0); body.add(head);
  const inHead = new THREE.Group(); inHead.position.set(-wx(PIVOT[0]), -wy(PIVOT[1]), 0); head.add(inHead);
  const eyeRig = new THREE.Group(); inHead.add(eyeRig);
  const hitMeshes = [];
  const mats = [];                                        // bust materials, faded together
  const fullMats = [];
  const parts = {};
  const state = { yaw: 0, pitch: 0, eyeX: 0, eyeY: 0, blink: 0, nextBlink: 2, happy: 0, hop: 0, t: 0, ready: false, bustOpacity: 1, fullOpacity: 0, turn: 0 };

  /* ---------- holographic growth orb (3D, over the raised hand) ---------- */
  const orb = new THREE.Group(); orb.position.set(wx(ORB_AT[0]), wy(ORB_AT[1]), 0.45); bust.add(orb);
  const orbMats = [];
  const lm = (c, o = 0.9) => { const m = new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false }); orbMats.push(m); return m; };
  const shell = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.34, 1)), lm("#f5861f")); orb.add(shell);
  const pm = new THREE.PointsMaterial({ color: "#ff9a3c", size: 0.045, transparent: true, toneMapped: false }); orbMats.push(pm);
  const nodes = new THREE.Points(new THREE.IcosahedronGeometry(0.34, 1), pm); orb.add(nodes);
  const chart = new THREE.Group(); orb.add(chart);
  const barMat = new THREE.MeshBasicMaterial({ color: "#f5861f", transparent: true, toneMapped: false }); orbMats.push(barMat);
  [0.09, 0.15, 0.12, 0.22].forEach((h, i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.02), barMat); b.position.set(-0.12 + i * 0.075, -0.13 + h / 2, 0); chart.add(b); });
  chart.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([[-0.17, -0.03], [-0.08, 0.03], [0.0, -0.01], [0.08, 0.08], [0.17, 0.16]].map(([x, y]) => new THREE.Vector3(x, y, 0.015))), lm("#ffb066", 1)));
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.07, 12), barMat); arrow.position.set(0.185, 0.18, 0.015); arrow.rotation.z = -0.85; chart.add(arrow);

  /* ---------- load the art ---------- */
  const files = { body: "kai/body.webp", depth: "kai/body-depth.png", head: "kai/head.webp", eyeL: "kai/eyeL.webp", eyeR: "kai/eyeR.webp", browL: "kai/browL.webp", browR: "kai/browR.webp",
    v0: "turn-front.webp", v1: "turn-three-quarter-front.webp", v2: "turn-side.webp", v3: "turn-three-quarter-back.webp", v4: "turn-back.webp" };
  const ready = Promise.all(Object.entries(files).map(([k, f]) => loadImage(base + f).then((img) => [k, img]))).then((list) => {
    const I = Object.fromEntries(list);

    // body: relief grid displaced by the depth map
    const dc = document.createElement("canvas"); dc.width = I.depth.width; dc.height = I.depth.height;
    const dg = dc.getContext("2d"); dg.drawImage(I.depth, 0, 0); const dd = dg.getImageData(0, 0, dc.width, dc.height).data;
    const depthAt = (u, v) => { const x = Math.min(dc.width - 1, Math.round(u * (dc.width - 1))), y = Math.min(dc.height - 1, Math.round((1 - v) * (dc.height - 1))); return dd[(y * dc.width + x) * 4] / 255; };
    const bg = new THREE.PlaneGeometry(1024 * PX, 1024 * PX, 140, 140);
    const bp = bg.attributes.position, buv = bg.attributes.uv;
    for (let i = 0; i < bp.count; i++) bp.setZ(i, depthAt(buv.getX(i), buv.getY(i)) * 0.42);
    bg.computeVertexNormals();
    const bodyMesh = new THREE.Mesh(bg, artMat(texFrom(I.body)));
    bodyMesh.position.set(wx(512), wy(512), -0.12); bodyMesh.castShadow = true;
    bodyMesh.userData.alpha = alphaReader(I.body); body.add(bodyMesh); hitMeshes.push(bodyMesh); mats.push(bodyMesh.material);

    // helmet: the head crop projected onto a dome around the helmet's centre
    const [x0, y0, x1, y1] = HEAD.crop, w = x1 - x0, h = y1 - y0;
    const hg = new THREE.PlaneGeometry(w * PX, h * PX, 110, 110);
    const hp = hg.attributes.position, huv = hg.attributes.uv;
    for (let i = 0; i < hp.count; i++) {
      const px = x0 + huv.getX(i) * w, py = y0 + (1 - huv.getY(i)) * h;
      hp.setXYZ(i, wx(px), wy(py), domeZ(px, py));
    }
    hg.computeVertexNormals();
    const headMesh = new THREE.Mesh(hg, artMat(texFrom(I.head)));
    headMesh.castShadow = true; headMesh.userData.alpha = alphaReader(I.head);
    // draw the helmet first so the body behind it never shows through while fading
    headMesh.renderOrder = -1; headMesh.material.alphaTest = 0.3;
    inHead.add(headMesh); hitMeshes.push(headMesh); mats.push(headMesh.material);

    // eyes and brows sit just above the dome surface
    for (const k of ["eyeL", "eyeR", "browL", "browR"]) {
      const [a, b, c, d] = FEATURES[k], cx = (a + c) / 2, cy = (b + d) / 2;
      const m = new THREE.Mesh(new THREE.PlaneGeometry((c - a) * PX, (d - b) * PX), new THREE.MeshBasicMaterial({ map: texFrom(I[k]), transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
      const g = new THREE.Group(); g.position.set(wx(cx), wy(cy), domeZ(cx, cy) + 0.012); g.add(m); g.userData.base = g.position.clone();
      m.renderOrder = 2; eyeRig.add(g); parts[k] = g; mats.push(m.material);
    }

    // full-body turnaround: two planes cross-fade between neighbouring sheet views
    const views = [0, 1, 2, 3, 4].map((i) => texFrom(I["v" + i]));
    const K2 = 3.2 / 516, FW = 270 * K2, FH = 540 * K2;
    const mk = () => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(FW, FH), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.04, opacity: 0, depthWrite: false, toneMapped: false }));
      m.position.y = FH / 2 - (540 - 528) * K2; m.castShadow = true; full.add(m); fullMats.push(m.material); return m;
    };
    const A = mk(), B = mk(); B.renderOrder = 1;
    // 8 directions: front, 3/4 front, side, 3/4 back, back, then the mirrored 3/4 back, side, 3/4 front
    const dirs = [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [3, -1], [2, -1], [1, -1]];
    full.userData.show = (angle, opacity) => {
      const f = (((angle / (Math.PI / 4)) % 8) + 8) % 8, i = Math.floor(f), j = (i + 1) % 8, mix = f - i;
      const s = mix * mix * (3 - 2 * mix);
      const [ia, sa] = dirs[i], [ib, sb] = dirs[j];
      A.material.map = views[ia]; A.scale.x = sa; A.material.opacity = opacity * (1 - s); A.material.needsUpdate = A.material.map !== A.userData.last; A.userData.last = A.material.map;
      B.material.map = views[ib]; B.scale.x = sb; B.material.opacity = opacity * s; B.material.needsUpdate = B.material.map !== B.userData.last; B.userData.last = B.material.map;
      A.visible = A.material.opacity > 0.01; B.visible = B.material.opacity > 0.01;
    };
    full.userData.show(0, 0);
    state.ready = true;
  });

  /* ---------- behaviour ---------- */
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  robot.userData = {
    head, orb, ready,
    look(x, y) { state.tx = x; state.ty = y; },          // x, y in -1..1
    setHappy(v) { state.happyT = v; },
    wave() { state.hop = 1; state.happyT = true; },       // a happy hop with a nod
    setMode(bustOpacity, turnAngle) { state.bustOpacity = bustOpacity; state.turn = turnAngle; },
    // does a ray hit Kai's pixels (not the transparent parts of the planes)?
    hit(raycaster) {
      if (state.bustOpacity < 0.5) return false;
      for (const h of raycaster.intersectObjects(hitMeshes, false)) if (h.uv && h.object.userData.alpha(h.uv.x, h.uv.y) > 0.4) return true;
      return false;
    },
    update(dt, reduced) {
      state.t += dt; const t = state.t;
      const tx = state.tx ?? 0, ty = state.ty ?? 0;
      // head and neck: yaw and pitch toward the cursor, eyes lead
      state.yaw = damp(state.yaw, tx * 0.36, 5, dt);
      state.pitch = damp(state.pitch, -ty * 0.24, 5, dt);
      head.rotation.set(state.pitch, state.yaw, -state.yaw * 0.12);
      body.rotation.y = damp(body.rotation.y, tx * 0.1, 3, dt);
      body.rotation.x = damp(body.rotation.x, -ty * 0.03, 3, dt);
      state.eyeX = damp(state.eyeX, tx, 9, dt); state.eyeY = damp(state.eyeY, ty, 9, dt);
      if (!reduced) {
        state.nextBlink -= dt;
        if (state.nextBlink < 0) { state.blink = 1; state.nextBlink = 2.4 + Math.random() * 3.5; }
        state.blink = Math.max(0, state.blink - dt * 7);
      }
      const open = 1 - Math.sin(Math.min(1, state.blink) * Math.PI) * 0.9;
      state.happy = damp(state.happy, state.happyT ? 1 : 0, 8, dt);
      for (const k of ["eyeL", "eyeR"]) {
        const g = parts[k]; if (!g) continue;
        g.position.copy(g.userData.base); g.position.x += state.eyeX * 0.03; g.position.y += state.eyeY * 0.03 + state.happy * 0.012;
        g.scale.set(1 + state.happy * 0.05, open * (1 - state.happy * 0.42), 1);
      }
      for (const k of ["browL", "browR"]) {
        const g = parts[k]; if (!g) continue;
        g.position.copy(g.userData.base); g.position.x += state.eyeX * 0.022; g.position.y += state.eyeY * 0.02 + state.happy * 0.05 - (1 - open) * 0.02;
        g.rotation.z = (k === "browL" ? 1 : -1) * state.happy * 0.12;
      }
      // breathing, and a hop when clicked
      if (state.hop > 0) state.hop = Math.max(0, state.hop - dt * 1.4);
      const hop = Math.sin((1 - state.hop) * Math.PI) * (state.hop > 0 ? 1 : 0);
      if (!reduced) {
        body.position.y = Math.sin(t * 1.6) * 0.012 + hop * 0.12;
        head.rotation.x += Math.sin(t * 1.6 + 0.6) * 0.012 - hop * 0.12;
      }
      // orb bobs over the palm and spins
      orb.position.y = wy(ORB_AT[1]) + (reduced ? 0 : Math.sin(t * 2) * 0.04) + hop * 0.15;
      if (!reduced) { shell.rotation.y += dt * (0.5 + state.happy * 1.5); nodes.rotation.y = shell.rotation.y; shell.rotation.x = Math.sin(t * 0.4) * 0.3; nodes.rotation.x = shell.rotation.x; }
      // fade between the half-body and the full-body turnaround
      if (state.ready) {
        const fadeIn = Math.min(1, (state.fadeT = (state.fadeT || 0) + dt * 2));
        const bo = state.bustOpacity * fadeIn;
        mats.forEach((m) => (m.opacity = bo)); orbMats.forEach((m) => (m.opacity = bo * 0.95));
        bust.visible = bo > 0.01;
        full.userData.show(state.turn, (1 - state.bustOpacity) * fadeIn);
        full.visible = state.bustOpacity < 0.99;
      }
    },
  };
  return robot;
}
