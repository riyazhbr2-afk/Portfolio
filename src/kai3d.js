// Kai as a real 3D model (generated from his turnaround sheet, cleaned up and compressed).
//
// The model is a single static mesh, so the head and neck are bent toward the cursor in the
// vertex shader: everything above the collar turns about a pivot inside the neck, with a weight
// that fades through the collar so the mane and the jacket stay joined. Normals turn with it, so
// the lighting follows the head. The upper body turns a little too, he breathes, and a holographic
// orb floats beside him with one icon per skill. Same interface as the previous Kai.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

// Model space (glTF, metres-ish): feet at y -0.95, top of the mane at 0.96, facing +z.
const S = 1.95;                     // model -> world scale
const CUT = -0.28;                  // the jacket hem: kept at the bottom of the screen
const PIVOT = [0, 0.5, -0.02];      // inside the neck, under the mane
const SPINE = [0, -0.2, -0.05];     // the upper body turns about here
const HEAD = [0, 0.72, 0.18];       // the face, for aiming the look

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
  mat3 kHeadR(vec3 p) { float w = kHeadW(p); return kRotY(kYaw * w) * kRotX(kPitch * w) * kRotZ(kRoll * w); }
`;

export function createKai(base = "img/") {
  const kai = new THREE.Group(); kai.name = "kai";
  const uni = {
    kYaw: { value: 0 }, kPitch: { value: 0 }, kRoll: { value: 0 }, kBody: { value: 0 }, kBreath: { value: 0 },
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
          objectNormal = kRotY(kBody * kBodyW(position)) * (kHeadR(position) * objectNormal);`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          kModelY = position.y;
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

  /* ---------- light: the sunset is behind him to the right, the room is warm ---------- */
  const lights = new THREE.Group(); kai.add(lights);
  const hemi = new THREE.HemisphereLight("#fff1e0", "#6b5544", 1.25); lights.add(hemi);
  const key = new THREE.DirectionalLight("#ffd2a6", 2.1); key.position.set(2.5, 4, 4); lights.add(key, key.target);
  const rim = new THREE.DirectionalLight("#ff9f55", 2.6); rim.position.set(3, 3, -4); lights.add(rim, rim.target);
  const fill = new THREE.DirectionalLight("#dfe6ff", 0.55); fill.position.set(-4, 1.5, 3); lights.add(fill, fill.target);
  for (const l of [key, rim, fill]) l.target.position.set(0, 1.2, 0);

  /* ---------- holographic orb beside him ---------- */
  const ORB_AT = [0.56 * S, (0.42 - CUT) * S, 0.2 * S];
  const orb = new THREE.Group(); orb.position.set(...ORB_AT); kai.add(orb);
  const orbMats = [];
  const lm = (c, o = 0.9) => { const m = new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false }); orbMats.push(m); return m; };
  const R0 = 0.2;
  const shell = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(R0, 1)), lm("#f5861f")); orb.add(shell);
  const pm = new THREE.PointsMaterial({ color: "#ff9a3c", size: 0.035, transparent: true, toneMapped: false }); orbMats.push(pm);
  const nodes = new THREE.Points(new THREE.IcosahedronGeometry(R0, 1), pm); orb.add(nodes);
  // the glow: a soft additive halo around the orb, a hot core, and a real light that tints Kai
  const glowTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(255,190,120,1)"); r.addColorStop(0.25, "rgba(255,140,50,0.55)");
    r.addColorStop(0.6, "rgba(245,110,20,0.16)"); r.addColorStop(1, "rgba(245,110,20,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const haloMat = new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(1.7, 0.95, 0.45), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const halo = new THREE.Sprite(haloMat); halo.scale.setScalar(R0 * 4.2); halo.renderOrder = -1; orb.add(halo);
  const coreMat = new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(2.2, 1.6, 0.9), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const core = new THREE.Sprite(coreMat); core.scale.setScalar(R0 * 1.6); orb.add(core);
  const wideMat = new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(0.9, 0.42, 0.12), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const wide = new THREE.Sprite(wideMat); wide.scale.setScalar(R0 * 9); wide.renderOrder = -2; orb.add(wide);
  const orbLight = new THREE.PointLight("#ff8a2a", 2.4, 3.2, 1.4); orb.add(orbLight);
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

  /* ---------- hit-testing against simple shapes (fast, and close to his silhouette) ---------- */
  const inv = new THREE.Matrix4(), ro = new THREE.Ray(), hp = new THREE.Vector3();
  const headS = new THREE.Sphere(new THREE.Vector3(0, 0.72, 0), 0.27);
  const torso = new THREE.Box3(new THREE.Vector3(-0.38, -0.4, -0.27), new THREE.Vector3(0.38, 0.5, 0.15));

  /* ---------- behaviour ---------- */
  const st = { by: 0, yaw: 0, pitch: 0, happy: 0, hop: 0, t: 0, walk: 0, skill: 4 };
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  kai.userData = {
    head, orb, ready, cutHeight: 0,
    look(x, y) { st.tx = x; st.ty = y; },
    setHappy(v) { st.happyT = v; },
    wave() { st.hop = 1; },
    setMode(o) {
      if (!mat) return;
      const t = o < 0.999; if (mat.transparent !== t) { mat.transparent = t; mat.needsUpdate = true; }
      mat.opacity = o;
    },
    setWalk(v) { st.walkT = v; },
    setSkill(i) { st.skill = i; },
    setNarrow(b) { st.narrow = b; },
    setRef() {},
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
      // the orb turns with his body and bobs on its own
      { const ox = st.narrow ? 0.4 * S : ORB_AT[0]; const dx = ox - SPINE[0] * S, dz = ORB_AT[2] - SPINE[2] * S, c = Math.cos(st.by), n = Math.sin(st.by);
        orb.position.x = SPINE[0] * S + dx * c + dz * n; orb.position.z = SPINE[2] * S - dx * n + dz * c; }
      orb.position.y = ORB_AT[1] + (reduced ? 0 : Math.sin(t * 2) * 0.025) + hop;
      orb.scale.setScalar(0.85);
      if (!reduced) { shell.rotation.y += dt * (0.5 + st.happy * 1.5); nodes.rotation.y = shell.rotation.y; shell.rotation.x = Math.sin(t * 0.4) * 0.3; nodes.rotation.x = shell.rotation.x; }
      const op = mat ? mat.opacity : 1;
      for (const m of orbMats) m.opacity = (m.isPointsMaterial ? 1 : 0.9) * op;
      { // the glow breathes, and flares when he is hovered or clicked
        const pulse = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(t * 2.4);
        const lift = 0.75 + 0.25 * pulse + st.happy * 0.35 + (st.hop > 0 ? 0.4 * st.hop : 0);
        haloMat.opacity = lift * op; coreMat.opacity = 0.9 * lift * op; wideMat.opacity = 0.75 * lift * op;
        halo.scale.setScalar(R0 * (4.6 + 0.8 * pulse + st.happy * 1.0));
        wide.scale.setScalar(R0 * (8.5 + 1.5 * pulse + st.happy * 2.0));
        orbLight.intensity = 2.4 * lift * op; }
      iconList.forEach((g, i) => { const k = g.scale.x + ((i === st.skill ? 1 : 0.001) - g.scale.x) * (1 - Math.exp(-7 * realDt)); g.scale.setScalar(k); g.visible = k > 0.01; });
      if (!reduced) { cube.rotation.x += dt * 0.6; cube.rotation.y += dt * 0.8; flow.rotation.z -= dt * 0.5; }
    },
  };
  return kai;
}
