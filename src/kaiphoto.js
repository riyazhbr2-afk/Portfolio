// Kai, made from the hero artwork so he looks exactly like it.
//
// The lion is one continuous surface with real depth: a dense grid displaced by a depth map
// (mane, face, muzzle and nose forward of the body; the raised paw toward the camera). The head
// and neck bend toward the cursor inside the vertex shader with weights that fade through the
// collar, so nothing comes apart. The eyes move behind the tinted lenses and blink in the
// fragment shader; he breathes; a holographic orb floats over his open paw with one icon per skill.
import * as THREE from "three";

const CW = 710, CH = 670;                    // the artwork's size in pixels
const PX = 0.0033;                           // world units per pixel
const OX = 305;                              // pixel column of the body's centre line
const P = (x, y, z = 0) => [(x - OX) * PX, (CH - y) * PX, z];
const ORB_AT = P(592, 340, 0.8);
const EYES = [[271.7, 190], [370, 196.7]];   // iris centres, pixels
const PIVOT = P(310, 300, 0.22);    // inside the skull, so the head turns about its own centre
const SPINE = P(300, 670, 0.2);     // the body turns about its spine            // the base of the neck

const vert = /* glsl */ `
  uniform sampler2D depthMap; uniform float depthScale;
  uniform float yaw, pitch, roll, breath, bodyYaw; uniform vec3 pivot, spine, refCam;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec2 px = vec2(uv.x * ${CW}.0, (1.0 - uv.y) * ${CH}.0);
    // push the point toward the camera along its own line of sight, so from the resting camera
    // the lion looks exactly like the picture and the depth only shows as he or the camera moves
    float z = texture2D(depthMap, uv).r * depthScale;
    vec3 p = refCam + (position - refCam) * ((refCam.z - z) / refCam.z);
    // how much of the head's turn this point follows: all of the head and mane, fading out through the collar
    float w = 1.0 - smoothstep(410.0, 500.0, px.y);
    w *= 1.0 - smoothstep(250.0, 330.0, abs(px.x - 305.0));
    // breathing lifts the chest and shoulders a little
    float body = smoothstep(380.0, 470.0, px.y) * (1.0 - smoothstep(560.0, 670.0, px.y));
    p.y += breath * body * 0.006;
    vec3 q = p - pivot;
    float a = yaw * w, b = pitch * w, c = roll * w;
    q = vec3(q.x * cos(a) + q.z * sin(a), q.y, -q.x * sin(a) + q.z * cos(a));
    q = vec3(q.x, q.y * cos(b) - q.z * sin(b), q.y * sin(b) + q.z * cos(b));
    q = vec3(q.x * cos(c) - q.y * sin(c), q.x * sin(c) + q.y * cos(c), q.z);
    p = q + pivot;
    // the whole body turns a little about the spine, carrying the head with it
    vec3 r = p - spine; float e = bodyYaw;
    r = vec3(r.x * cos(e) + r.z * sin(e), r.y, -r.x * sin(e) + r.z * cos(e));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(r + spine, 1.0);
  }`;
const frag = /* glsl */ `
  uniform sampler2D map; uniform vec2 eye; uniform float blink, opacity;
  varying vec2 vUv;
  vec2 eyeWarp(vec2 px, vec2 c) {
    vec2 d = (px - c) / vec2(27.0, 18.0);
    float m = 1.0 - smoothstep(0.55, 1.0, length(d));
    px -= vec2(eye.x * 4.5, -eye.y * 2.5) * m;                 // the iris follows the look
    float top = c.y - 16.0;
    px.y = mix(px.y, top + (px.y - top) * (1.0 - blink), m);   // the upper lid closes
    return px;
  }
  void main() {
    vec2 px = vec2(vUv.x * ${CW}.0, (1.0 - vUv.y) * ${CH}.0);
    px = eyeWarp(px, vec2(${EYES[0][0]}, ${EYES[0][1]}));
    px = eyeWarp(px, vec2(${EYES[1][0]}, ${EYES[1][1]}));
    vec4 c = texture2D(map, vec2(px.x / ${CW}.0, 1.0 - px.y / ${CH}.0));
    c.a *= smoothstep(0.0, 46.0, ${CH}.0 - px.y) * opacity;   // fade out at the waist
    if (c.a < 0.01) discard;
    gl_FragColor = c;
  }`;

export function createKai(base = "img/kai/") {
  const kai = new THREE.Group(); kai.name = "kai";
  const loader = new THREE.TextureLoader();
  const load = (f) => new Promise((res, rej) => loader.load(base + f, res, undefined, rej));
  const uni = {
    map: { value: null }, depthMap: { value: null }, depthScale: { value: 320 * PX },
    yaw: { value: 0 }, bodyYaw: { value: 0 }, spine: { value: new THREE.Vector3(...SPINE) }, refCam: { value: new THREE.Vector3(0, 1.2, 5.5) }, pitch: { value: 0 }, roll: { value: 0 }, breath: { value: 0 },
    pivot: { value: new THREE.Vector3(...PIVOT) }, eye: { value: new THREE.Vector2() }, blink: { value: 0 }, opacity: { value: 1 },
  };
  const mat = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false });
  const geo = new THREE.PlaneGeometry(CW * PX, CH * PX, 178, 168);
  geo.translate(((CW / 2) - OX) * PX, (CH / 2) * PX, 0);
  const body = new THREE.Mesh(geo, mat); body.visible = false; body.frustumCulled = false; kai.add(body);
  const head = new THREE.Object3D(); head.position.set(...P(305, 200, 0.4)); kai.add(head);   // where the face is (for aiming the look)

  // alpha for hit-testing: kept on the CPU at a quarter size
  let alpha = null, depthPx = null, aw = 0, ah = 0;
  const plane = new THREE.Plane(), hitP = new THREE.Vector3(), inv = new THREE.Matrix4(), ro = new THREE.Ray();
  const ready = Promise.all([load("kai.webp"), load("kai-depth.png")]).then(([map, depth]) => {
    map.colorSpace = THREE.NoColorSpace; map.anisotropy = 4; depth.colorSpace = THREE.NoColorSpace;
    uni.map.value = map; uni.depthMap.value = depth; body.visible = true;
    const c = document.createElement("canvas"); aw = c.width = CW >> 2; ah = c.height = CH >> 2;
    const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(map.image, 0, 0, aw, ah);
    alpha = g.getImageData(0, 0, aw, ah).data;
    g.clearRect(0, 0, aw, ah); g.drawImage(depth.image, 0, 0, aw, ah);
    depthPx = g.getImageData(0, 0, aw, ah).data;
  }).catch(() => {});

  /* ---------- holographic orb over the open paw ---------- */
  const orb = new THREE.Group(); orb.position.set(...ORB_AT); kai.add(orb);
  const orbMats = [];
  const lm = (c, o = 0.9) => { const m = new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false }); orbMats.push(m); return m; };
  const R0 = 0.2;
  const shell = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(R0, 1)), lm("#f5861f")); orb.add(shell);
  const pm = new THREE.PointsMaterial({ color: "#ff9a3c", size: 0.035, transparent: true, toneMapped: false }); orbMats.push(pm);
  const nodes = new THREE.Points(new THREE.IcosahedronGeometry(R0, 1), pm); orb.add(nodes);
  const barMat = new THREE.MeshBasicMaterial({ color: "#f5861f", transparent: true, toneMapped: false }); orbMats.push(barMat);
  const icons = new THREE.Group(); icons.scale.setScalar(0.72); orb.add(icons);
  const chart = new THREE.Group();
  [0.09, 0.15, 0.12, 0.22].forEach((h, i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.02), barMat); b.position.set(-0.12 + i * 0.075, -0.13 + h / 2, 0); chart.add(b); });
  chart.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([[-0.17, -0.03], [-0.08, 0.03], [0.0, -0.01], [0.08, 0.08], [0.17, 0.16]].map(([x, y]) => new THREE.Vector3(x, y, 0.015))), lm("#ffb066", 1)));
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.07, 12), barMat); arrow.position.set(0.185, 0.18, 0.015); arrow.rotation.z = -0.85; chart.add(arrow);
  const tube = (pts, closed = false, r = 0.011) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z = 0.015]) => new THREE.Vector3(x, y, z)), closed, "catmullrom", 0), Math.max(8, pts.length * 4), r, 6, closed), barMat);
  const arc = (r, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * (i / n); return [Math.cos(a) * r, Math.sin(a) * r]; });
  const agents = new THREE.Group();
  { const bub = [], r = 0.045, W2 = 0.17, H2 = 0.11;
    for (const [cx, cy, a0] of [[W2 - r, H2 - r, 0], [-W2 + r, H2 - r, Math.PI / 2], [-W2 + r, -H2 + r, Math.PI], [W2 - r, -H2 + r, Math.PI * 1.5]]) arc(r, a0, a0 + Math.PI / 2, 5).forEach(([x, y]) => bub.push([cx + x, cy + y + 0.03]));
    agents.add(tube(bub, true)); agents.add(tube([[-0.1, -0.08], [-0.13, -0.16], [-0.03, -0.08]]));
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
    for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) if (v[a].reduce((n, c, k) => n + (c !== v[b][k] ? 1 : 0), 0) === 1) cube.add(tube([v[a], v[b]], false, 0.01)); }
  const iconList = [agents, flow, stack, cube, chart];
  iconList.forEach((g, i) => { icons.add(g); g.scale.setScalar(i === 4 ? 1 : 0.001); });



  /* ---------- behaviour ---------- */
  let orbY = ORB_AT[1];
  const st = { by: 0, yaw: 0, pitch: 0, ex: 0, ey: 0, blink: 0, nextBlink: 2.5, happy: 0, hop: 0, t: 0, walk: 0, skill: 4 };
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  const isOrb = (o) => { for (let p = o; p; p = p.parent) if (p === orb) return true; return false; };
  kai.userData = {
    head, orb, ready, cutHeight: 0,
    look(x, y) { st.tx = x; st.ty = y; },
    setHappy(v) { st.happyT = v; },
    wave() { st.hop = 1; },
    setMode(o) { uni.opacity.value = o; },
    setWalk(v) { st.walkT = v; },
    setSkill(i) { st.skill = i; },
    // the camera's resting place (world), without the pointer sway: the view the picture was taken from
    setRef(v) { uni.refCam.value.copy(v).sub(kai.position); if (uni.refCam.value.z < 1) uni.refCam.value.z = 1; },
    // a hit only counts on the lion's visible pixels, not the transparent corners of his picture
    hit(ray) {
      if (!alpha) return false;
      // march the ray into the lion's local space and refine against his depth twice
      body.updateMatrixWorld(); inv.copy(body.matrixWorld).invert(); ro.copy(ray.ray).applyMatrix4(inv);
      let z = 0, x = 0, y = 0;
      for (let i = 0; i < 1; i++) {        // at rest the lion projects exactly onto his picture plane
        plane.set(new THREE.Vector3(0, 0, 1), -z);
        if (!ro.intersectPlane(plane, hitP)) return false;
        const u = hitP.x / PX + OX, v = CH - hitP.y / PX;
        if (u < 0 || v < 0 || u >= CW || v >= CH) return false;
        x = Math.floor(u / 4); y = Math.floor(v / 4);
        z = depthPx[(y * aw + x) * 4] / 255 * uni.depthScale.value;
      }
      return alpha[(y * aw + x) * 4 + 3] > 120;
    },
    update(dt, reduced, realDt = dt) {
      if (window.__kaiPose) reduced = true;
      st.t += dt; let t = st.t, tx = st.tx ?? 0, ty = st.ty ?? 0;
      const f = window.__kaiPose;                         // test hook: ?debug pages can pin the look
      if (f) { tx = f[0]; ty = f[1]; dt = 10; }
      // the head leads, the eyes lead the head
      st.yaw = damp(st.yaw, tx * 0.2, 3.5, dt); st.pitch = damp(st.pitch, -ty * 0.1, 3.5, dt);
      st.ex = damp(st.ex, tx, 9, dt); st.ey = damp(st.ey, ty, 9, dt);
      if (st.hop > 0) st.hop = Math.max(0, st.hop - dt * 1.4);
      const nod = st.hop > 0 ? Math.sin((1 - st.hop) * Math.PI * 2) * 0.06 : 0;
      st.by = damp(st.by, tx * 0.09, 2.5, dt); uni.bodyYaw.value = st.by;
      uni.yaw.value = st.yaw; uni.pitch.value = st.pitch + nod; uni.roll.value = -st.yaw * 0.06;
      uni.eye.value.set(st.ex, st.ey);
      if (!reduced) {
        st.nextBlink -= dt; if (st.nextBlink < 0) { st.blink = 1; st.nextBlink = 2.8 + Math.random() * 3.5; }
        st.blink = Math.max(0, st.blink - dt * 6.5);
        uni.blink.value = Math.sin(Math.min(1, st.blink) * Math.PI) * 0.92;
        uni.breath.value = Math.sin(t * 1.6);
      } else { uni.blink.value = 0; uni.breath.value = 0; }
      st.walk = damp(st.walk, st.walkT ?? 0, 6, realDt);
      st.happy = damp(st.happy, st.happyT ? 1 : 0, 8, dt);
      body.position.y = reduced ? 0 : Math.abs(Math.sin(t * 7)) * 0.03 * st.walk;
      { // the orb sits on the same line of sight as the picture's orb, then turns with the body
        const R = uni.refCam.value, k = (R.z - ORB_AT[2]) / R.z;
        const bx = R.x + (ORB_AT[0] - R.x) * k, by = R.y + (ORB_AT[1] - R.y) * k;
        const dx = bx - SPINE[0], dz = ORB_AT[2] - SPINE[2], c = Math.cos(st.by), n = Math.sin(st.by);
        orb.position.x = SPINE[0] + dx * c + dz * n; orb.position.z = SPINE[2] - dx * n + dz * c; orbY = by;
        orb.scale.setScalar(1.05 * k); }
      orb.position.y = orbY + (reduced ? 0 : Math.sin(t * 2) * 0.025) + (st.hop > 0 ? Math.sin((1 - st.hop) * Math.PI) * 0.06 : 0);
      if (!reduced) { shell.rotation.y += dt * (0.5 + st.happy * 1.5); nodes.rotation.y = shell.rotation.y; shell.rotation.x = Math.sin(t * 0.4) * 0.3; nodes.rotation.x = shell.rotation.x; }
      for (const m of orbMats) m.opacity = (m.isPointsMaterial ? 1 : 0.9) * uni.opacity.value;
      iconList.forEach((g, i) => { const k = g.scale.x + ((i === st.skill ? 1 : 0.001) - g.scale.x) * (1 - Math.exp(-7 * realDt)); g.scale.setScalar(k); g.visible = k > 0.01; });
      if (!reduced) { cube.rotation.x += dt * 0.6; cube.rotation.y += dt * 0.8; flow.rotation.z -= dt * 0.5; }
    },
  };
  return kai;
}
