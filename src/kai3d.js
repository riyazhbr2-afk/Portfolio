// Kai as a real 3D model (generated from his turnaround sheet, cleaned up and compressed).
//
// The model is a single static mesh, so the head and neck are bent toward the cursor in the
// vertex shader: everything above the collar turns about a pivot inside the neck, with a weight
// that fades through the collar so the mane and the jacket stay joined. Normals turn with it, so
// the lighting follows the head. The upper body turns a little too and he breathes. On the landing
// page a glowing orb floats beside him; further down it flies into his left hand and goes out,
// and he talks with his hands like a presenter: his forearms bend at the elbows, swing out, and
// turn palm-up, in gestures that change every few seconds and lean toward the words he explains.
// Same interface as the previous Kai.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Model space (glTF, metres-ish): feet at y -0.95, top of the mane at 0.96, facing +z.
const S = 1.95;                     // model -> world scale
const CUT = -0.28;                  // the jacket hem: kept at the bottom of the screen
const PIVOT = [0, 0.5, -0.02];      // inside the neck, under the mane
const SPINE = [0, -0.2, -0.05];     // the upper body turns about here
const HEAD = [0, 0.72, 0.18];       // the face, for aiming the look
// his arms hang clear of the jacket below the armpits (|x| > 0.22), so they can bend without tearing
const ELBOW = [0.32, 0.03, 0.07];   // left elbow (viewer's right); the right one is mirrored
const SHOULDER = [0.27, 0.26, 0.0];
const WRIST = [0.31, -0.17, 0.12];
const HAND = [0.31, -0.29, 0.14];   // the middle of his left hand
const CUFF = [0.31, -0.205, 0.12];  // where his left sleeve ends: the open paw grows from here

const SHADER_HEAD = /* glsl */ `
  uniform float kYaw, kPitch, kRoll, kBody, kBreath;
  uniform vec3 kPivot, kSpine;
  mat3 kRotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
  mat3 kRotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
  mat3 kRotZ(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0); }
  // how much of the head's turn a point follows: all of the head and mane, none of the shoulders
  float kHeadW(vec3 p) { return smoothstep(0.36, 0.54, p.y) * (1.0 - smoothstep(0.30, 0.42, abs(p.x)) * (1.0 - smoothstep(0.5, 0.62, p.y))); }
  // how much of the body's turn: the torso and above, fading out at the hips
  float kBodyW(vec3 p) { return smoothstep(-0.45, -0.15, p.y); }
  // the arms: x = forearm raised forward at the elbow, y = forearm swung out to the side,
  // z = whole arm forward at the shoulder, w = the hand turned palm-up at the wrist
  uniform vec4 kArmL, kArmR;
  uniform float kOpen;   // 0 = his left fist, 1 = the fist tucked away (the open paw model shows instead)
  uniform vec3 kElbow, kShoulder, kWrist;
  // which points are arm. Below the armpits each arm (with its hand) is its own piece of the mesh,
  // labelled in the model (_arm: +1 his left, -1 his right), so the jacket beside it never bends
  // with it; above, the upper arm is everything outside the shoulder seam, fading out at the shoulder.
  attribute float _arm;
  float kMask(vec3 p, float side) {
    float m = p.y < 0.12 ? step(0.5, side * _arm) : smoothstep(0.218, 0.232, side * p.x);
    return m * (1.0 - smoothstep(0.12, 0.2, p.y));
  }
  // the three bends of one arm at point p: wrist twist (about the hanging forearm's own axis),
  // elbow, shoulder. Weights fade across each joint so the sleeve bends instead of creasing.
  void kArmBends(vec3 p, float side, vec4 a, float m, out mat3 wr, out mat3 fo, out mat3 sh) {
    float ww = m * (1.0 - smoothstep(-0.22, -0.14, p.y));
    float wf = m * (1.0 - smoothstep(-0.05, 0.08, p.y));
    float ws = m * (1.0 - smoothstep(0.04, 0.2, p.y));
    wr = kRotY(side * a.w * ww);
    fo = kRotZ(side * a.y * wf) * kRotX(-a.x * wf);
    sh = kRotX(-a.z * ws);
  }
  vec3 kArmPos(vec3 p) {
    for (int i = 0; i < 2; i++) {
      float side = i == 0 ? 1.0 : -1.0;
      float m = kMask(p, side);
      if (m <= 0.0) continue;
      vec3 E = vec3(side * kElbow.x, kElbow.yz), Sh = vec3(side * kShoulder.x, kShoulder.yz), Wa = vec3(side * kWrist.x, 0.0, kWrist.z);
      mat3 wr, fo, sh; kArmBends(p, side, i == 0 ? kArmL : kArmR, m, wr, fo, sh);
      vec3 q = wr * (p - Wa) + Wa;
      q = fo * (q - E) + E;
      return sh * (q - Sh) + Sh;
    }
    return p;
  }
  mat3 kArmN(vec3 p) {
    for (int i = 0; i < 2; i++) {
      float side = i == 0 ? 1.0 : -1.0;
      float m = kMask(p, side);
      if (m <= 0.0) continue;
      mat3 wr, fo, sh; kArmBends(p, side, i == 0 ? kArmL : kArmR, m, wr, fo, sh);
      return sh * fo * wr;
    }
    return mat3(1.0);
  }
  mat3 kHeadR(vec3 p) { float w = kHeadW(p); return kRotY(kYaw * w) * kRotX(kPitch * w) * kRotZ(kRoll * w); }
`;

export function createKai(base = "img/") {
  const kai = new THREE.Group(); kai.name = "kai";
  const uni = {
    kYaw: { value: 0 }, kPitch: { value: 0 }, kRoll: { value: 0 }, kBody: { value: 0 }, kBreath: { value: 0 },
    kArmL: { value: new THREE.Vector4() }, kArmR: { value: new THREE.Vector4() }, kOpen: { value: 0 },
    kElbow: { value: new THREE.Vector3(...ELBOW) }, kShoulder: { value: new THREE.Vector3(...SHOULDER) }, kWrist: { value: new THREE.Vector3(...WRIST) },
    kPivot: { value: new THREE.Vector3(...PIVOT) }, kSpine: { value: new THREE.Vector3(...SPINE) },
  };
  // the model sits in its own group, scaled, with the jacket hem at the group's origin
  const rig = new THREE.Group(); rig.scale.setScalar(S); rig.position.y = -CUT * S; kai.add(rig);
  const head = new THREE.Object3D(); head.position.set(...HEAD); rig.add(head);
  let mesh = null, mat = null;

  const draco = new DRACOLoader().setDecoderPath(base.replace(/img\/$/, "") + "draco/");
  const ready = new GLTFLoader().setDRACOLoader(draco).loadAsync(base + "kai/kai3d.gltf.json").then((g) => {
    g.scene.traverse((o) => { if (o.isMesh && !mesh) mesh = o; });
    if (!mesh) return;
    mat = mesh.material;
    mat.side = THREE.FrontSide;
    if (mat.map) mat.map.anisotropy = 4;
    mat.envMapIntensity = 0.55;
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uni);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying float kModelY;\n" + SHADER_HEAD)
        .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
          objectNormal = kRotY(kBody * kBodyW(position)) * (kHeadR(position) * (kArmN(position) * objectNormal));`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          transformed = mix(transformed, vec3(${HAND.join(", ")}) + vec3(0.0, 0.07, -0.02), kOpen * step(0.5, _arm) * smoothstep(-0.2, -0.23, transformed.y));
          transformed = kArmPos(transformed);
          kModelY = transformed.y;
          transformed = kHeadR(position) * (transformed - kPivot) + kPivot;
          transformed.y += kBreath * 0.004 * smoothstep(-0.3, 0.2, position.y) * (1.0 - smoothstep(0.35, 0.55, position.y));
          transformed = kRotY(kBody * kBodyW(position)) * (transformed - kSpine) + kSpine;`);
    };
    // he is shown waist up: below the jacket hem he dissolves out (dithered, so he stays opaque and sorted)
    const fragFade = (sh) => {
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float kModelY;")
        .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
          { float keep = smoothstep(${(CUT - 0.1).toFixed(3)}, ${(CUT + 0.02).toFixed(3)}, kModelY);
            float h = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
            if (keep < h) discard; }`);
    };
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => { prev(sh, r); fragFade(sh); };
    mat.customProgramCacheKey = () => "kai3d";
    mesh.frustumCulled = false;
    mesh.position.set(0, 0, 0); mesh.rotation.set(0, 0, 0); mesh.scale.set(1, 1, 1);
    rig.add(mesh);
  }).catch(() => {});
  // his open left paw (sculpted in Blender): shown, palm up toward the viewer, when he raises that hand
  const paw = new THREE.Group(); paw.visible = false; kai.add(paw);
  new GLTFLoader().setDRACOLoader(draco).loadAsync(base + "kai/paw.gltf.json").then((g) => {
    g.scene.traverse((o) => { if (o.isMesh) { o.material.envMapIntensity = 0.55; o.frustumCulled = false; } });
    paw.add(g.scene); paw.userData.ready = true;
  }).catch(() => {});

  /* ---------- light: the sunset is behind him to the right, the room is warm ---------- */
  const lights = new THREE.Group(); kai.add(lights);
  const hemi = new THREE.HemisphereLight("#fff1e0", "#6b5544", 1.25); lights.add(hemi);
  const key = new THREE.DirectionalLight("#ffd2a6", 2.1); key.position.set(2.5, 4, 4); lights.add(key, key.target);
  const rim = new THREE.DirectionalLight("#ff9f55", 2.6); rim.position.set(3, 3, -4); lights.add(rim, rim.target);
  const fill = new THREE.DirectionalLight("#dfe6ff", 0.55); fill.position.set(-4, 1.5, 3); lights.add(fill, fill.target);
  for (const l of [key, rim, fill]) l.target.position.set(0, 1.2, 0);

  /* ---------- the orb (landing page); after the hero it flies into his left hand and goes out ---------- */
  const glowTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(255,200,130,1)"); r.addColorStop(0.25, "rgba(255,140,50,0.55)");
    r.addColorStop(0.6, "rgba(245,110,20,0.16)"); r.addColorStop(1, "rgba(245,110,20,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const additive = (col) => new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });

  // the orb: a wireframe globe with a growth chart, a hot core, a pulsing halo and a light that warms him
  const ORB_AT = [0.56 * S, (0.42 - CUT) * S, 0.2 * S];
  const orb = new THREE.Group(); kai.add(orb);
  const R0 = 0.2;
  const lineMats = [];
  // like the reference: a geodesic globe of thick glowing orange struts with a bright node at every
  // joint, solid glowing bars of a growth chart inside, a small pointer and a faint swirl
  const globe = new THREE.Group(); orb.add(globe);
  const glowMat = (c, o = 0.95) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false, depthWrite: false }); lineMats.push(m); return m; };
  const ico = new THREE.IcosahedronGeometry(R0, 2), pos = ico.getAttribute("position");
  const verts = [], vkey = (v) => v.toArray().map((x) => x.toFixed(4)).join(",");
  const seen = new Map(), edges = new Set();
  for (let i = 0; i < pos.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(pos, i), k = vkey(v); if (!seen.has(k)) { seen.set(k, verts.length); verts.push(v); } }
  for (let i = 0; i < pos.count; i += 3) {
    const ids = [0, 1, 2].map((j) => seen.get(vkey(new THREE.Vector3().fromBufferAttribute(pos, i + j))));
    for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const e = [ids[a], ids[b]].sort((x, y) => x - y).join("-"); edges.add(e); }
  }
  const struts = [], up = new THREE.Vector3(0, 1, 0);
  for (const e of edges) {
    const [a, b] = e.split("-").map(Number), A = verts[a], B = verts[b], len = A.distanceTo(B);
    const g = new THREE.CylinderGeometry(0.0045, 0.0045, len, 5, 1, true);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, B.clone().sub(A).normalize()));
    g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); struts.push(g);
  }
  const shell = new THREE.Mesh(mergeGeometries(struts), glowMat(new THREE.Color("#ff7417").multiplyScalar(1.15))); globe.add(shell);
  const nodes = new THREE.Mesh(mergeGeometries(verts.map((v) => new THREE.SphereGeometry(0.0085, 8, 6).translate(v.x, v.y, v.z))), glowMat(new THREE.Color("#ffb25e").multiplyScalar(1.3), 1));
  globe.add(nodes);
  const swirl = new THREE.Mesh(new THREE.TorusGeometry(R0 * 0.62, 0.0018, 4, 64), glowMat(new THREE.Color("#ff8a2a"), 0.5));
  swirl.rotation.set(1.25, 0.3, 0); globe.add(swirl);
  const barMat = glowMat(new THREE.Color("#ffa443").multiplyScalar(1.5), 1);
  const chart = new THREE.Group(); chart.scale.setScalar(0.88); chart.renderOrder = 2; globe.add(chart);
  [0.1, 0.17, 0.13, 0.25].forEach((h, i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.052, h, 0.012), barMat); b.position.set(-0.12 + i * 0.08, -0.13 + h / 2, 0); b.renderOrder = 2; chart.add(b); });
  const arrow = new THREE.Mesh(new THREE.CircleGeometry(0.035, 3), barMat); arrow.position.set(0.16, 0.2, 0.01); arrow.rotation.z = -0.4; chart.add(arrow);
  const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.3, 0.45), toneMapped: false });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.026, 20, 14), coreMat); orb.add(core);
  const haloIn = new THREE.Sprite(additive(new THREE.Color("#ff9d4a"))); orb.add(haloIn);
  const halo = new THREE.Sprite(additive(new THREE.Color("#ff7a1f"))); halo.renderOrder = -1; orb.add(halo);
  const wide = new THREE.Sprite(additive(new THREE.Color("#e85a0c").multiplyScalar(0.8))); wide.renderOrder = -2; orb.add(wide);
  const orbLight = new THREE.PointLight("#ff8a2a", 2.4, 3.2, 1.4); orb.add(orbLight);

  const rest = new THREE.Vector3(), hand = new THREE.Vector3(), aim = new THREE.Vector3(), above = new THREE.Vector3();
  const cuff = new THREE.Vector3(), pawTop = new THREE.Vector3(), pX = new THREE.Vector3(), pY = new THREE.Vector3(), pZ = new THREE.Vector3(), sc3 = new THREE.Vector3();
  const qa = new THREE.Quaternion(), PAW_ROLL0 = -1.5, PAW_TIP = 0.85;   // wrist roll at the start, finger tip-forward at the end (radians)
  const UP = new THREE.Vector3(0, 1, 0), PALM = new THREE.Vector3(0.12, 0.45, 1).normalize();
  const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1);
  // a point of one arm run through the same bends as the shader (hand and forearm: full weights)
  const armPoint = (out, p, side, a) => {
    out.set(side * p[0], p[1], p[2]);
    const W = [side * WRIST[0], 0, WRIST[2]], E = [side * ELBOW[0], ELBOW[1], ELBOW[2]], Sh = [side * SHOULDER[0], SHOULDER[1], SHOULDER[2]];
    const about = (c, ax, ang) => { out.x -= c[0]; out.y -= c[1]; out.z -= c[2]; out.applyAxisAngle(ax, ang); out.x += c[0]; out.y += c[1]; out.z += c[2]; };
    about(W, AY, side * a.w);
    out.x -= E[0]; out.y -= E[1]; out.z -= E[2]; out.applyAxisAngle(AX, -a.x).applyAxisAngle(AZ, side * a.y); out.x += E[0]; out.y += E[1]; out.z += E[2];
    about(Sh, AX, -a.z);
    return out;
  };
  // presenter gestures, as [forearm forward, forearm out, arm forward, palm up] for the arm nearer
  // the words ("near") and the other one ("far")
  const POSES = [
    { near: [1.55, 0.55, 0.35, 0.7], far: [1.0, 0.2, 0.12, 0.4] },    // one open hand toward the words
    { near: [1.45, 0.45, 0.3, 0.6], far: [1.45, 0.45, 0.3, 0.6] },    // both palms open, "here's the thing"
    { near: [1.35, 0.85, 0.45, 0.6], far: [0.6, 0.05, 0.05, 0.1] },   // presenting: hand out toward the text
    { near: [0.85, 0.15, 0.05, 0.3], far: [1.6, 0.3, 0.3, 0.7] },     // explaining with the other hand
    { near: [1.15, 0.25, 0.12, 0.5], far: [1.05, 0.2, 0.1, 0.4] },    // relaxed, between points
  ];
// intro: his left paw lifted, palm up, to present the orb as it forms
const RAISE = new THREE.Vector4(1.65, 0.75, 0.4, 0.8);
  const ORDER = [0, 1, 4, 2, 3, 1, 0, 4, 2];
  const armL = new THREE.Vector4(), armR = new THREE.Vector4(), tgtL = new THREE.Vector4(), tgtR = new THREE.Vector4();
  const ss = (a, b, x) => { const u = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- hit-testing against simple shapes (fast, and close to his silhouette) ---------- */
  const inv = new THREE.Matrix4(), ro = new THREE.Ray(), hp = new THREE.Vector3();
  const headS = new THREE.Sphere(new THREE.Vector3(0, 0.72, 0), 0.27);
  const torso = new THREE.Box3(new THREE.Vector3(-0.38, -0.4, -0.27), new THREE.Vector3(0.38, 0.5, 0.15));

  /* ---------- behaviour ---------- */
  const st = { by: 0, yaw: 0, pitch: 0, happy: 0, hop: 0, t: 0, walk: 0, skill: 4, target: null, morph: 0, morphT: 0, pose: 4, poseI: 0, poseLeft: 0, side: 1, talk: 0, birth: 1, raise: null };
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  kai.userData = {
    head, ready, cutHeight: 0,
    // 0 = the orb beside him (landing page), 1 = the orb has gone into his hand and he talks with his hands
    // pointAt: a world-space point on the words he is explaining (his gestures lean toward it), or null
    setMorph(m) { st.morphT = m; },
    pointAt(v) { if (v) { st.target = st.target || new THREE.Vector3(); st.target.copy(v); st.aimT = 1; } else st.aimT = 0; },
    look(x, y) { st.tx = x; st.ty = y; },
    setHappy(v) { st.happyT = v; },
    wave() { st.hop = 1; },
    // intro: 0 = no orb yet, 1 = the orb is fully formed; raise: 0..1 lifts his left paw to present it
    // (null = his usual pose: paw up with the orb over it on the landing page, lowered once he talks)
    setBirth(b, raise = null) { st.birth = b; st.raise = raise; },
    setMode(o) {
      if (!mat) return;
      const t = o < 0.999; if (mat.transparent !== t) { mat.transparent = t; mat.needsUpdate = true; }
      mat.opacity = o;
    },
    setWalk(v) { st.walkT = v; },
    setSkill(i) { if (i !== st.skill) st.poseLeft = 0; st.skill = i; },
    setNarrow(b) { st.narrow = b; },
    setRef() {},
    // intro: 0 = only the orb lights him, 1 = the room's light
    setLight(l) { hemi.intensity = 1.25 * l; key.intensity = 2.1 * l; rim.intensity = 2.6 * l; fill.intensity = 0.55 * l; },
    orbWorld(v) { return orb.getWorldPosition(v); },
    hit(ray) {
      if (!mesh) return false;
      rig.updateMatrixWorld(); inv.copy(rig.matrixWorld).invert(); ro.copy(ray.ray).applyMatrix4(inv);
      return !!(ro.intersectSphere(headS, hp) || ro.intersectBox(torso, hp));
    },
    update(dt, reduced, realDt = dt) {
      const f = window.__kaiPose;                         // test hook: ?debug pages can pin the look
      if (f) reduced = true;
      st.t += dt; const t = st.t;
      let tx = st.tx ?? 0, ty = st.ty ?? 0;
      if (f) { tx = f[0]; ty = f[1]; dt = 10; }
      // a real head can turn: up to about 35 degrees each way, 15 up or down
      st.yaw = damp(st.yaw, tx * 0.6, 3.5, dt); st.pitch = damp(st.pitch, -ty * 0.26, 3.5, dt);
      st.by = damp(st.by, tx * 0.14, 2.5, dt);
      if (st.hop > 0) st.hop = Math.max(0, st.hop - dt * 1.4);
      const nod = st.hop > 0 ? Math.sin((1 - st.hop) * Math.PI * 2) * 0.12 : 0;
      uni.kYaw.value = st.yaw; uni.kPitch.value = st.pitch + nod; uni.kRoll.value = -st.yaw * 0.12;
      uni.kBody.value = st.by;
      uni.kBreath.value = reduced ? 0 : Math.sin(t * 1.6);
      st.walk = damp(st.walk, st.walkT ?? 0, 6, realDt);
      st.happy = damp(st.happy, st.happyT ? 1 : 0, 8, dt);
      const bob = reduced ? 0 : Math.abs(Math.sin(t * 7)) * 0.03 * st.walk;
      const hop = st.hop > 0 ? Math.sin((1 - st.hop) * Math.PI) * 0.05 : 0;
      rig.position.y = -CUT * S + bob + hop;
      // ---- the orb goes into his hand; he talks with his hands ----
      st.morph = reduced ? st.morphT : damp(st.morph, st.morphT, 3.2, realDt);
      const m = st.morph;
      // which side the words are on: the arm on that side does the presenting
      if (st.aimT && st.target) {
        kai.updateMatrixWorld(); aim.copy(st.target); kai.worldToLocal(aim);
        const want = aim.x >= 0 ? 1 : -1;                  // +x is his left (the viewer's right)
        if (want !== st.side && Math.abs(aim.x) > 0.25) { st.side = want; st.poseLeft = Math.min(st.poseLeft, 0.25); }
      }
      st.talk = damp(st.talk, st.aimT ? 1 : 0.55, 2, realDt);
      const g = ss(0.3, 0.9, m);                           // how much he gestures (none on the landing page)
      if (reduced) st.pose = 4;
      else if ((st.poseLeft -= realDt) <= 0) {
        st.poseI = (st.poseI + 1) % ORDER.length; st.pose = ORDER[st.poseI];
        st.poseLeft = 1.8 + ((st.poseI * 0.618) % 1) * 1.4;
      }
      if (window.__kaiGesture != null) st.pose = window.__kaiGesture;   // test hook
      const P = POSES[st.pose];
      const near = st.side > 0 ? tgtL : tgtR, far = st.side > 0 ? tgtR : tgtL;
      near.set(...P.near); far.set(...P.far);
      if (!reduced) {
        // beats: small emphasis with the hands as he speaks, out of step between the two arms
        const tk = st.talk * g;
        const beat = (ph) => (Math.sin(t * 3.1 + ph) * 0.6 + Math.sin(t * 5.3 + ph * 2) * 0.4) * tk;
        near.x += beat(0) * 0.09; near.w += beat(1.3) * 0.12;
        far.x += beat(2.1) * 0.06; far.y += beat(0.7) * 0.03;
      }
      tgtL.multiplyScalar(g); tgtR.multiplyScalar(g);
      // on the landing page his left paw is raised, palm up, with the orb hovering over it
      const raise = window.__kaiRaise ?? st.raise ?? (1 - ss(0.05, 0.4, m));   // __kaiRaise: test hook
      if (raise > 0) tgtL.lerp(RAISE, raise);
      const k = reduced ? 1e3 : 3.2;
      armL.lerp(tgtL, 1 - Math.exp(-k * realDt)); armR.lerp(tgtR, 1 - Math.exp(-k * realDt));
      uni.kArmL.value.copy(armL); uni.kArmR.value.copy(armR);
      // his head nods along while he talks
      if (!reduced) uni.kPitch.value += (Math.sin(t * 2.3) * 0.025 + Math.max(0, Math.sin(t * 1.1)) ** 6 * 0.05) * st.talk * g;
      // where his left hand is now (the orb lands in it), with the body's turn as in the shader
      // (a point of his left arm, bent as in the shader, then turned with his body and put in world units)
      const toKai = (out, p) => {
        armPoint(out, p, 1, armL);
        const wb = ss(-0.45, -0.15, p[1]), e = st.by * wb, c = Math.cos(e), n = Math.sin(e);
        const dx = out.x - SPINE[0], dz = out.z - SPINE[2];
        out.set(SPINE[0] + dx * c + dz * n, out.y, SPINE[2] - dx * n + dz * c);
        out.multiplyScalar(S); out.y += rig.position.y; return out;
      };
      toKai(hand, HAND);
      // his paw opens as the hand comes up: the fist tucks away and the open paw takes its place
      const open = paw.userData.ready ? ss(0.55, 1, raise) : 0;
      uni.kOpen.value = open;
      paw.visible = open > 0.01;
      if (paw.visible) {
        toKai(cuff, CUFF);
        pY.copy(hand).sub(cuff).normalize().lerp(UP, 0.65).normalize();        // fingers: up along the forearm
        pZ.copy(PALM); pZ.addScaledVector(pY, -pZ.dot(pY)).normalize();       // palm: toward the viewer, a little up
        pX.crossVectors(pY, pZ);
        // the wrist turns as it opens, as in the intro film: the palm starts facing his body,
        // rolls outward to face up, and the fingers tip forward so the orb can sit on it
        const turn = ss(0.55, 1, raise);
        const roll = (1 - turn) * PAW_ROLL0 + (reduced ? 0 : Math.sin(t * 0.9) * 0.05 * turn);
        const tip = turn * PAW_TIP;
        if (roll) { qa.setFromAxisAngle(pY, roll); pX.applyQuaternion(qa); pZ.applyQuaternion(qa); }
        if (tip) { qa.setFromAxisAngle(pX, tip); pY.applyQuaternion(qa); pZ.applyQuaternion(qa); }
        paw.matrix.makeBasis(pX, pY, pZ).scale(sc3.setScalar(S * 1.12 * (0.45 + 0.55 * open)));
        paw.matrix.setPosition(cuff.x - pY.x * 0.06 * S, cuff.y - pY.y * 0.06 * S, cuff.z - pY.z * 0.06 * S);   // the wrist sits inside the sleeve
        paw.matrixAutoUpdate = false; paw.matrixWorldNeedsUpdate = true;
        pawTop.set(paw.matrix.elements[12], paw.matrix.elements[13], paw.matrix.elements[14]).addScaledVector(pY, 0.15 * S);
      }
      // the orb's resting place beside him, bobbing
      rest.set(ORB_AT[0] * (st.narrow ? 0.4 / 0.56 : 1), ORB_AT[1] + (reduced ? 0 : Math.sin(t * 2) * 0.025) + hop, ORB_AT[2]);
      // ...or just above his raised paw, bobbing a little
      if (paw.visible) above.copy(pawTop); else above.copy(hand);
      above.y += (paw.visible ? R0 + 0.06 : 0.36) + (reduced ? 0 : Math.sin(t * 2) * 0.02); above.z += 0.05;
      const onPaw = THREE.MathUtils.clamp(raise, 0, 1);
      { const dx = rest.x - SPINE[0] * S, dz = rest.z - SPINE[2] * S, c = Math.cos(st.by), n = Math.sin(st.by);
        rest.x = SPINE[0] * S + dx * c + dz * n; rest.z = SPINE[2] * S - dx * n + dz * c; }
      const fly = ss(0, 0.5, m);                           // flies to his hand with a little arc...
      rest.lerp(above, onPaw);
      orb.position.lerpVectors(rest, hand, fly); orb.position.y += Math.sin(fly * Math.PI) * 0.18;
      const gone = 1 - (1 - ss(0.35, 0.6, m)) * st.birth;   // ...and goes out in his palm (or is not born yet)
      orb.visible = gone < 0.999;
      globe.scale.setScalar(THREE.MathUtils.lerp(1.0, 0.3, fly) * (1 - gone) * (0.4 + 0.6 * ss(0, 0.8, st.birth)));
      const globeOp = (1 - ss(0.25, 0.55, m)) * ss(0.25, 0.9, st.birth);
      for (const mt of lineMats) mt.opacity = (mt.isPointsMaterial ? 1 : 0.9) * globeOp;
      globe.visible = globeOp > 0.01;
      const spark = st.birth < 1 ? Math.sin(ss(0, 0.7, st.birth) * Math.PI) : 0;   // a bright spark as the orb is born
      core.visible = (m > 0.2 || spark > 0.01) && gone < 1; core.scale.setScalar(Math.max(ss(0.2, 0.4, m), spark * 1.4) * (1 - gone));
      if (!reduced) { const spin = 0.5 + st.happy * 1.5 + fly * 6; shell.rotation.y += dt * spin; nodes.rotation.y = shell.rotation.y; shell.rotation.x = Math.sin(t * 0.4) * 0.3; nodes.rotation.x = shell.rotation.x; swirl.rotation.z += dt * 0.6; }
      // the glow: breathes, flares on hover and clicks, and dies away in his hand
      { const pulse = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(t * 2.4);
        const lift = 0.75 + 0.25 * pulse + st.happy * 0.35 + (st.hop > 0 ? 0.4 * st.hop : 0) + spark * 0.8;
        const gl = THREE.MathUtils.lerp(1, 0.32, fly) * (1 - gone);
        haloIn.material.opacity = 0.22 * lift; halo.material.opacity = 0.45 * lift; wide.material.opacity = 0.6 * lift * (1 - 0.5 * m);   // a soft glow; the struts and bars stay crisp
        haloIn.scale.setScalar(R0 * 1.6 * gl);
        halo.scale.setScalar(R0 * (4.6 + 0.8 * pulse + st.happy * 1.0) * gl);
        wide.scale.setScalar(R0 * (8.5 + 1.5 * pulse + st.happy * 2.0) * gl);
        orbLight.intensity = 2.4 * lift * (1 - gone); }
    },
  };
  return kai;
}
