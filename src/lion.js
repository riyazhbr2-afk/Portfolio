// Kai the lion, built from the original full-body artwork.
//
// The body is a relief mesh pushed out by a depth map, so it has real parallax as the camera
// and the lion move. The head (mane and face) is projected onto a dome and turns on the neck
// toward the cursor. The eyes behind the sunglasses are separate lens layers whose picture
// slides inside fixed lens outlines, so the eyes look where the cursor is, and a glint moves
// across the glass. The tail is its own piece and swishes. A soft shadow grounds the feet.
//
// The holographic orb over the open paw changes its icon for each skill.
import * as THREE from "three";

const PX = 3.2 / 1025;             // world units per pixel of the 864x1152 artwork (the lion is 3.2 units tall)
const ORIGIN = [437, 1090];        // art pixel at the lion's local (0, 0): between the feet, on the floor
const BODY = [110, 74, 755, 1099];
const HEAD = { cx: 447, cy: 245, r: 168, box: [253, 51, 641, 400], depth: 0.75 };
const PIVOT = [425, 392];          // neck
const LENS = { L: [338, 196, 400, 254], R: [420, 194, 492, 254] };
const TAIL = { box: [556, 742, 760, 905], pivot: [566, 842] };
const ORB_AT = [705, 430];         // over the open paw

const wx = (px) => (px - ORIGIN[0]) * PX;
const wy = (py) => (ORIGIN[1] - py) * PX;
const domeZ = (px, py) => {
  const d2 = (px - HEAD.cx) ** 2 + (py - HEAD.cy) ** 2;
  return d2 < HEAD.r ** 2 ? Math.sqrt(HEAD.r ** 2 - d2) * PX * HEAD.depth : 0;
};

function loadImage(src) {
  return new Promise((res, rej) => { const i = new Image(); i.decoding = "async"; i.onload = () => res(i); i.onerror = rej; i.src = src; });
}
function texFrom(img, srgb = true) {
  const t = new THREE.Texture(img); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t;
}
// alpha lookup so hover and click only count on the lion's pixels, not the empty corners
function alphaReader(img, scale = 0.25) {
  const w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data;
  return (u, v) => d[(Math.min(h - 1, Math.floor((1 - v) * h)) * w + Math.min(w - 1, Math.floor(u * w))) * 4 + 3] / 255;
}
const artMat = (map) => new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, opacity: 0, toneMapped: false });
// a flat plane covering an art-pixel box
const boxPlane = ([x0, y0, x1, y1], sx = 1, sy = 1) => new THREE.PlaneGeometry((x1 - x0) * PX, (y1 - y0) * PX, sx, sy);
const boxCentre = ([x0, y0, x1, y1]) => [(x0 + x1) / 2, (y0 + y1) / 2];

export function createLion(base = "img/") {
  const lion = new THREE.Group(); lion.name = "kai";
  const rig = new THREE.Group(); lion.add(rig);               // bob and sway while walking
  const body = new THREE.Group(); rig.add(body);
  const head = new THREE.Group(); head.position.set(wx(PIVOT[0]), wy(PIVOT[1]), 0.2); body.add(head);
  const inHead = new THREE.Group(); inHead.position.set(-wx(PIVOT[0]), -wy(PIVOT[1]), 0); head.add(inHead);
  const tail = new THREE.Group(); tail.position.set(wx(TAIL.pivot[0]), wy(TAIL.pivot[1]), -0.06); body.add(tail);
  const hitMeshes = [], mats = [], lenses = {};
  let headMat = null;
  const state = { yaw: 0, pitch: 0, eyeX: 0, eyeY: 0, happy: 0, hop: 0, t: 0, ready: false, opacity: 1, skill: 4, walk: 0 };

  /* ---------- soft contact shadow under the feet ---------- */
  const sc = document.createElement("canvas"); sc.width = sc.height = 128;
  { const g = sc.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(20,14,8,.55)"); r.addColorStop(0.55, "rgba(20,14,8,.22)"); r.addColorStop(1, "rgba(20,14,8,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); }
  const shadowMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false, opacity: 0, toneMapped: false });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.5), shadowMat);
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(0.05, 0.005, 0.05); shadow.renderOrder = -2; lion.add(shadow);

  /* ---------- holographic orb over the open paw ---------- */
  const orb = new THREE.Group(); orb.position.set(wx(ORB_AT[0]), wy(ORB_AT[1]), 0.35); body.add(orb);
  const orbMats = [];
  const lm = (c, o = 0.9) => { const m = new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false }); orbMats.push(m); return m; };
  const R0 = 0.26;
  const shell = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(R0, 1)), lm("#f5861f")); orb.add(shell);
  const pm = new THREE.PointsMaterial({ color: "#ff9a3c", size: 0.035, transparent: true, toneMapped: false }); orbMats.push(pm);
  const nodes = new THREE.Points(new THREE.IcosahedronGeometry(R0, 1), pm); orb.add(nodes);
  const barMat = new THREE.MeshBasicMaterial({ color: "#f5861f", transparent: true, toneMapped: false }); orbMats.push(barMat);
  const icons = new THREE.Group(); icons.scale.setScalar(0.76); orb.add(icons);
  const chart = new THREE.Group();
  [0.09, 0.15, 0.12, 0.22].forEach((h, i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.02), barMat); b.position.set(-0.12 + i * 0.075, -0.13 + h / 2, 0); chart.add(b); });
  chart.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([[-0.17, -0.03], [-0.08, 0.03], [0.0, -0.01], [0.08, 0.08], [0.17, 0.16]].map(([x, y]) => new THREE.Vector3(x, y, 0.015))), lm("#ffb066", 1)));
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.07, 12), barMat); arrow.position.set(0.185, 0.18, 0.015); arrow.rotation.z = -0.85; chart.add(arrow);
  // icons for the other skills: 0 agents, 1 automation, 2 full-stack, 3 3D on the web (4 is the growth chart)
  const tube = (pts, closed = false, r = 0.011) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z = 0.015]) => new THREE.Vector3(x, y, z)), closed, "catmullrom", 0), Math.max(8, pts.length * 4), r, 6, closed), barMat);
  const arc = (r, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * (i / n); return [Math.cos(a) * r, Math.sin(a) * r]; });
  const agents = new THREE.Group();
  { const bub = [], r = 0.045, W2 = 0.17, H2 = 0.11;
    for (const [cx, cy, a0] of [[W2 - r, H2 - r, 0], [-W2 + r, H2 - r, Math.PI / 2], [-W2 + r, -H2 + r, Math.PI], [W2 - r, -H2 + r, Math.PI * 1.5]]) arc(r, a0, a0 + Math.PI / 2, 5).forEach(([x, y]) => bub.push([cx + x, cy + y + 0.03]));
    agents.add(tube(bub, true));
    agents.add(tube([[-0.1, -0.08], [-0.13, -0.16], [-0.03, -0.08]]));
    for (let i = 0; i < 3; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.024, 16), barMat); d.position.set(-0.07 + i * 0.07, 0.03, 0.015); agents.add(d); } }
  const flow = new THREE.Group();
  { const r = 0.15; flow.add(tube(arc(r, 0.4, Math.PI * 2 - 0.4, 30)));
    for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * (Math.PI * 2 / 3); const n = new THREE.Mesh(new THREE.CircleGeometry(0.042, 20), barMat); n.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.02); flow.add(n); }
    const ah = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.07, 12), barMat); ah.position.set(Math.cos(0.4) * r, Math.sin(0.4) * r, 0.015); ah.rotation.z = 0.4 + Math.PI; flow.add(ah); }
  const stack = new THREE.Group();
  for (let i = 0; i < 3; i++) stack.add(tube([[-0.17, -0.06], [0, -0.13], [0.17, -0.06], [0, 0.01]].map(([x, y]) => [x, y + i * 0.085]), true, 0.01));
  const cube = new THREE.Group();
  { const h = 0.11, v = [];
    for (const x of [-h, h]) for (const y of [-h, h]) for (const z of [-h, h]) v.push([x, y, z]);
    for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) {
      if (v[a].reduce((n, c, k) => n + (c !== v[b][k] ? 1 : 0), 0) === 1) cube.add(tube([v[a], v[b]], false, 0.01));
    } }
  const iconList = [agents, flow, stack, cube, chart];
  iconList.forEach((g, i) => { icons.add(g); g.scale.setScalar(i === 4 ? 1 : 0.001); });

  /* ---------- load the art ---------- */
  const files = { body: "lion/body.webp", depth: "lion/body-depth.png", head: "lion/head.webp", tail: "lion/tail.webp",
    lensL: "lion/lensL.webp", lensR: "lion/lensR.webp", maskL: "lion/lensL-mask.png", maskR: "lion/lensR-mask.png" };
  const ready = Promise.all(Object.entries(files).map(([k, f]) => loadImage(base + f).then((img) => [k, img]))).then((list) => {
    const I = Object.fromEntries(list);

    // body: relief grid displaced by the depth map
    const dc = document.createElement("canvas"); dc.width = I.depth.width; dc.height = I.depth.height;
    const dg = dc.getContext("2d"); dg.drawImage(I.depth, 0, 0); const dd = dg.getImageData(0, 0, dc.width, dc.height).data;
    const depthAt = (u, v) => { const x = Math.min(dc.width - 1, Math.round(u * (dc.width - 1))), y = Math.min(dc.height - 1, Math.round((1 - v) * (dc.height - 1))); return dd[(y * dc.width + x) * 4] / 255; };
    const bg = boxPlane(BODY, 90, 140);
    const bp = bg.attributes.position, buv = bg.attributes.uv;
    for (let i = 0; i < bp.count; i++) bp.setZ(i, depthAt(buv.getX(i), buv.getY(i)) * 0.34);
    bg.computeVertexNormals();
    const bodyMesh = new THREE.Mesh(bg, artMat(texFrom(I.body)));
    const [bx, by] = boxCentre(BODY); bodyMesh.position.set(wx(bx), wy(by), -0.1);
    bodyMesh.userData.alpha = alphaReader(I.body); body.add(bodyMesh); hitMeshes.push(bodyMesh); mats.push(bodyMesh.material);

    // tail: swings from its root
    const tailMesh = new THREE.Mesh(boxPlane(TAIL.box), artMat(texFrom(I.tail)));
    const [tx, ty] = boxCentre(TAIL.box); tailMesh.position.set(wx(tx) - wx(TAIL.pivot[0]), wy(ty) - wy(TAIL.pivot[1]), 0);
    tail.add(tailMesh); mats.push(tailMesh.material);

    // head: the mane and face projected onto a dome
    const [x0, y0, x1, y1] = HEAD.box, w = x1 - x0, h = y1 - y0;
    const hg = new THREE.PlaneGeometry(w * PX, h * PX, 100, 90);
    const hp = hg.attributes.position, huv = hg.attributes.uv;
    for (let i = 0; i < hp.count; i++) {
      const px = x0 + huv.getX(i) * w, py = y0 + (1 - huv.getY(i)) * h;
      hp.setXYZ(i, wx(px), wy(py), domeZ(px, py));
    }
    hg.computeVertexNormals();
    const headMesh = new THREE.Mesh(hg, artMat(texFrom(I.head)));
    headMesh.userData.alpha = alphaReader(I.head);
    // drawn over the body (which carries the same head underneath), so its soft lower edge blends into the collar
    headMesh.renderOrder = 1; headMat = headMesh.material; headMat.depthTest = false; headMat.depthWrite = false;
    inHead.add(headMesh); hitMeshes.push(headMesh); mats.push(headMat);

    // lenses: the picture behind each lens slides (eyes move); the outline stays put
    const glintC = document.createElement("canvas"); glintC.width = 128; glintC.height = 32;
    { const g = glintC.getContext("2d"), gr = g.createLinearGradient(0, 0, 128, 0);
      gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.44, "rgba(255,240,220,0)"); gr.addColorStop(0.5, "rgba(255,244,230,.55)"); gr.addColorStop(0.56, "rgba(255,240,220,0)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 32); }
    for (const k of ["L", "R"]) {
      const box = LENS[k], [cx, cy] = boxCentre(box);
      const map = texFrom(I["lens" + k]); map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
      const mask = texFrom(I["mask" + k], false);
      const m = new THREE.Mesh(boxPlane(box), new THREE.MeshBasicMaterial({ map, alphaMap: mask, transparent: true, opacity: 0, depthWrite: false, depthTest: false, toneMapped: false }));
      const gt = new THREE.CanvasTexture(glintC); gt.wrapS = THREE.ClampToEdgeWrapping;
      const glint = new THREE.Mesh(boxPlane(box), new THREE.MeshBasicMaterial({ map: gt, alphaMap: mask, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, depthTest: false, toneMapped: false }));
      const g = new THREE.Group(); g.position.set(wx(cx), wy(cy), domeZ(cx, cy) + 0.012); g.add(m); glint.position.z = 0.002; g.add(glint);
      m.renderOrder = 2; glint.renderOrder = 3; inHead.add(g);
      lenses[k] = { map, glint: glint.material, mat: m.material };
      mats.push(m.material);
    }
    state.ready = true;
  });

  /* ---------- behaviour ---------- */
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  lion.userData = {
    head, orb, ready,
    look(x, y) { state.tx = x; state.ty = y; },               // x, y in -1..1
    setHappy(v) { state.happyT = v; },
    wave() { state.hop = 1; state.happyT = true; },            // a proud little bounce and nod
    setMode(opacity) { state.opacity = opacity; },
    setWalk(v) { state.walkT = v; },                           // 0..1, how fast the lion is moving through the room
    setSkill(i) { state.skill = i; },
    hit(raycaster) {
      if (state.opacity < 0.5) return false;
      for (const h of raycaster.intersectObjects(hitMeshes, false)) if (h.uv && h.object.userData.alpha(h.uv.x, h.uv.y) > 0.4) return true;
      return false;
    },
    update(dt, reduced, realDt = dt) {
      state.t += dt; const t = state.t;
      const tx = state.tx ?? 0, ty = state.ty ?? 0;
      // head and neck turn toward the cursor; the body follows a little
      state.yaw = damp(state.yaw, tx * 0.34, 5, dt);
      state.pitch = damp(state.pitch, -ty * 0.2, 5, dt);
      head.rotation.set(state.pitch, state.yaw, -state.yaw * 0.1);
      body.rotation.y = damp(body.rotation.y, tx * 0.08, 3, dt);
      // eyes: slide the picture behind each lens; the glint drifts the other way
      state.eyeX = damp(state.eyeX, tx, 9, dt); state.eyeY = damp(state.eyeY, ty, 9, dt);
      state.happy = damp(state.happy, state.happyT ? 1 : 0, 8, dt);
      for (const k of ["L", "R"]) {
        const L = lenses[k]; if (!L) continue;
        L.map.offset.set(-state.eyeX * 0.07, -state.eyeY * 0.06);
        L.glint.map.offset.x = state.eyeX * 0.35 - 0.05;
      }
      // walking: a step bob and a sway while the lion moves through the room
      state.walk = damp(state.walk, state.walkT ?? 0, 6, realDt);
      if (state.hop > 0) state.hop = Math.max(0, state.hop - dt * 1.3);
      const hop = state.hop > 0 ? Math.sin((1 - state.hop) * Math.PI) : 0;
      if (!reduced) {
        const step = t * 9;
        rig.position.y = Math.abs(Math.sin(step)) * 0.05 * state.walk + Math.sin(t * 1.6) * 0.006 + hop * 0.14;
        rig.rotation.z = Math.sin(step) * 0.025 * state.walk;
        head.rotation.x += Math.sin(t * 1.6 + 0.6) * 0.01 - hop * 0.1;
        tail.rotation.z = Math.sin(t * 1.3) * 0.14 + Math.sin(t * 3.1) * 0.04 + state.walk * Math.sin(step * 0.5) * 0.12 + state.happy * Math.sin(t * 7) * 0.12;
      }
      shadow.scale.set(1 - hop * 0.25 - state.walk * 0.05, 1, 1);
      // orb bobs over the paw and spins
      orb.position.y = wy(ORB_AT[1]) + (reduced ? 0 : Math.sin(t * 2) * 0.035) + hop * 0.1;
      if (!reduced) { shell.rotation.y += dt * (0.5 + state.happy * 1.5); nodes.rotation.y = shell.rotation.y; shell.rotation.x = Math.sin(t * 0.4) * 0.3; nodes.rotation.x = shell.rotation.x; }
      iconList.forEach((g, i) => { const k = g.scale.x + ((i === state.skill ? 1 : 0.001) - g.scale.x) * (1 - Math.exp(-7 * realDt)); g.scale.setScalar(k); g.visible = k > 0.01; });
      if (!reduced) { cube.rotation.x += dt * 0.6; cube.rotation.y += dt * 0.8; flow.rotation.z -= dt * 0.5; }
      // fade in when the art has loaded
      if (state.ready) {
        state.readyAt ??= performance.now();
        const o = state.opacity * Math.min(1, (performance.now() - state.readyAt) / 500);
        mats.forEach((m) => (m.opacity = o));
                orbMats.forEach((m) => (m.opacity = o * 0.95));
        shadowMat.opacity = o;
        for (const k of ["L", "R"]) if (lenses[k]) lenses[k].glint.opacity = o * (0.55 + state.happy * 0.45);
        lion.visible = o > 0.01;
      }
    },
  };
  return lion;
}
