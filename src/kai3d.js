// Kai as a real 3D model (generated from his turnaround sheet, cleaned up and compressed).
//
// The model is a single static mesh, so the head and neck are bent toward the cursor in the
// vertex shader: everything above the collar turns about a pivot inside the neck, with a weight
// that fades through the collar so the mane and the jacket stay joined. Normals turn with it, so
// the lighting follows the head. The upper body turns a little too and he breathes. On the landing
// page a glowing orb floats beside him; further down it flies into his left hand and becomes a
// pointing stick with the orb as its glowing tip, aimed at the words he is talking about.
// Same interface as the previous Kai.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

// Model space (glTF, metres-ish): feet at y -0.95, top of the mane at 0.96, facing +z.
const S = 1.95;                     // model -> world scale
const CUT = -0.28;                  // the jacket hem: kept at the bottom of the screen
const PIVOT = [0, 0.5, -0.02];      // inside the neck, under the mane
const SPINE = [0, -0.2, -0.05];     // the upper body turns about here
const HEAD = [0, 0.72, 0.18];       // the face, for aiming the look
// his left arm (on the viewer's right): it hangs clear of the jacket below the armpit (x > 0.22)
const ELBOW = [0.32, 0.03, 0.07];
const SHOULDER = [0.27, 0.26, 0.0];
const GRIP = [0.31, -0.29, 0.16];   // inside his closed hand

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
  uniform float kElbX, kElbZ, kShX;
  uniform vec3 kElbow, kShoulder;
  // the left arm: the forearm bends at the elbow, the whole arm swings a little forward at the shoulder
  float kArmMask(vec3 p) { return smoothstep(0.218, 0.232, p.x) * (1.0 - smoothstep(0.12, 0.2, p.y)) * step(-0.45, p.y); }
  mat3 kForeR(vec3 p) { float w = kArmMask(p) * (1.0 - smoothstep(-0.05, 0.08, p.y)); return kRotZ(kElbZ * w) * kRotX(kElbX * w); }
  mat3 kShR(vec3 p) { float w = kArmMask(p) * (1.0 - smoothstep(0.04, 0.2, p.y)); return kRotX(kShX * w); }
  vec3 kArmPos(vec3 p) { if (kArmMask(p) <= 0.0) return p; vec3 q = kForeR(p) * (p - kElbow) + kElbow; return kShR(p) * (q - kShoulder) + kShoulder; }
  mat3 kHeadR(vec3 p) { float w = kHeadW(p); return kRotY(kYaw * w) * kRotX(kPitch * w) * kRotZ(kRoll * w); }
`;

export function createKai(base = "img/") {
  const kai = new THREE.Group(); kai.name = "kai";
  const uni = {
    kYaw: { value: 0 }, kPitch: { value: 0 }, kRoll: { value: 0 }, kBody: { value: 0 }, kBreath: { value: 0 },
    kElbX: { value: 0 }, kElbZ: { value: 0 }, kShX: { value: 0 },
    kElbow: { value: new THREE.Vector3(...ELBOW) }, kShoulder: { value: new THREE.Vector3(...SHOULDER) },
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
          objectNormal = kRotY(kBody * kBodyW(position)) * (kHeadR(position) * (kShR(position) * (kForeR(position) * objectNormal)));`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>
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

  /* ---------- light: the sunset is behind him to the right, the room is warm ---------- */
  const lights = new THREE.Group(); kai.add(lights);
  const hemi = new THREE.HemisphereLight("#fff1e0", "#6b5544", 1.25); lights.add(hemi);
  const key = new THREE.DirectionalLight("#ffd2a6", 2.1); key.position.set(2.5, 4, 4); lights.add(key, key.target);
  const rim = new THREE.DirectionalLight("#ff9f55", 2.6); rim.position.set(3, 3, -4); lights.add(rim, rim.target);
  const fill = new THREE.DirectionalLight("#dfe6ff", 0.55); fill.position.set(-4, 1.5, 3); lights.add(fill, fill.target);
  for (const l of [key, rim, fill]) l.target.position.set(0, 1.2, 0);

  /* ---------- the orb (landing page) that becomes his pointing stick (every page after it) ---------- */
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
  const lm = (c, o = 0.9) => { const m = new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false }); lineMats.push(m); return m; };
  const globe = new THREE.Group(); orb.add(globe);
  const shell = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(R0, 1)), lm("#f5861f")); globe.add(shell);
  const pm = new THREE.PointsMaterial({ color: "#ff9a3c", size: 0.035, transparent: true, toneMapped: false }); lineMats.push(pm);
  const nodes = new THREE.Points(new THREE.IcosahedronGeometry(R0, 1), pm); globe.add(nodes);
  const barMat = new THREE.MeshBasicMaterial({ color: "#f5861f", transparent: true, toneMapped: false }); lineMats.push(barMat);
  const chart = new THREE.Group(); chart.scale.setScalar(0.72); globe.add(chart);
  [0.09, 0.15, 0.12, 0.22].forEach((h, i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.02), barMat); b.position.set(-0.12 + i * 0.075, -0.13 + h / 2, 0); chart.add(b); });
  chart.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([[-0.17, -0.03], [-0.08, 0.03], [0.0, -0.01], [0.08, 0.08], [0.17, 0.16]].map(([x, y]) => new THREE.Vector3(x, y, 0.015))), lm("#ffb066", 1)));
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.07, 12), barMat); arrow.position.set(0.185, 0.18, 0.015); arrow.rotation.z = -0.85; chart.add(arrow);
  const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.3, 0.45), toneMapped: false });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.026, 20, 14), coreMat); orb.add(core);
  const haloIn = new THREE.Sprite(additive(new THREE.Color(2.2, 1.6, 0.9))); orb.add(haloIn);
  const halo = new THREE.Sprite(additive(new THREE.Color(1.7, 0.95, 0.45))); halo.renderOrder = -1; orb.add(halo);
  const wide = new THREE.Sprite(additive(new THREE.Color(0.9, 0.42, 0.12))); wide.renderOrder = -2; orb.add(wide);
  const orbLight = new THREE.PointLight("#ff8a2a", 2.4, 3.2, 1.4); orb.add(orbLight);

  // the pointer: a telescopic presenter's pointer, held in his left fist. A leather-wrapped handle
  // with a brass pommel and collar, and four polished steel sections that slide out one after the
  // other; the shrunken orb rides on the tip as its glowing point. Stick space: +y points, the
  // origin is the middle of his fist.
  const stick = new THREE.Group(); stick.visible = false; kai.add(stick);
  const brass = new THREE.MeshPhysicalMaterial({ color: "#c79a52", metalness: 1, roughness: 0.28, clearcoat: 0.4 });
  const steel = new THREE.MeshPhysicalMaterial({ color: "#d9dade", metalness: 1, roughness: 0.16, clearcoat: 0.3 });
  const leather = (() => {
    // a spiral leather wrap: colour and bump from one small canvas, repeated along the handle
    const c = document.createElement("canvas"); c.width = 64; c.height = 256; const g = c.getContext("2d");
    g.fillStyle = "#2a1b13"; g.fillRect(0, 0, 64, 256);
    for (let i = -4; i < 20; i++) { g.strokeStyle = "rgba(0,0,0,0.55)"; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, i * 16); g.lineTo(64, i * 16 + 22); g.stroke();
      g.strokeStyle = "rgba(255,220,190,0.07)"; g.lineWidth = 5; g.beginPath(); g.moveTo(0, i * 16 + 7); g.lineTo(64, i * 16 + 29); g.stroke(); }
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? "0,0,0" : "255,230,200"},${Math.random() * 0.08})`; g.fillRect(Math.random() * 64, Math.random() * 256, 1.5, 1.5); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
    const bump = new THREE.CanvasTexture(c); bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
    return new THREE.MeshPhysicalMaterial({ map: t, bumpMap: bump, bumpScale: 1.2, roughness: 0.62, sheen: 0.4, sheenColor: new THREE.Color("#6b4a36"), sheenRoughness: 0.6 });
  })();
  const lathe = (pts, mat) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 32), mat);
  // handle: slightly swelled in the palm, tapering to the collar
  const handle = lathe([[0.0, -0.165], [0.03, -0.165], [0.034, -0.12], [0.036, -0.03], [0.034, 0.06], [0.029, 0.13], [0.0, 0.13]], leather);
  stick.add(handle);
  stick.add(lathe([[0, -0.215], [0.012, -0.214], [0.03, -0.2], [0.038, -0.18], [0.037, -0.163], [0.03, -0.158], [0, -0.158]], brass));   // pommel
  stick.add(lathe([[0, 0.12], [0.031, 0.12], [0.032, 0.135], [0.027, 0.16], [0.02, 0.175], [0, 0.175]], brass));                         // collar
  // telescopic sections: unit-length tubes, scaled to length each frame
  const SECT = [0.017, 0.0135, 0.0105, 0.0078];
  const sections = SECT.map((r) => {
    const g = new THREE.Group(); stick.add(g);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.96, r, 1, 24, 1, true).translate(0, 0.5, 0), steel); g.add(tube);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(r * 1.04, r * 0.22, 8, 24).rotateX(Math.PI / 2), steel); g.add(lip);
    return { g, tube, lip };
  });
  const capTip = new THREE.Mesh(new THREE.SphereGeometry(0.009, 16, 12), steel); stick.add(capTip);
  const BASE = 0.17;                           // where the first section leaves the collar
  const AX = new THREE.Vector3(1, 0, 0), AZ = new THREE.Vector3(0, 0, 1);
  const Y = new THREE.Vector3(0, 1, 0), aim = new THREE.Vector3(), dir = new THREE.Vector3(), gp = new THREE.Vector3(), qTo = new THREE.Quaternion();
  const restDir = new THREE.Vector3(0.55, 0.8, 0.25).normalize(), aimDir = restDir.clone(), tipP = new THREE.Vector3(), rest = new THREE.Vector3(), up = new THREE.Vector3();
  const ss = (a, b, x) => { const u = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- hit-testing against simple shapes (fast, and close to his silhouette) ---------- */
  const inv = new THREE.Matrix4(), ro = new THREE.Ray(), hp = new THREE.Vector3();
  const headS = new THREE.Sphere(new THREE.Vector3(0, 0.72, 0), 0.27);
  const torso = new THREE.Box3(new THREE.Vector3(-0.38, -0.4, -0.27), new THREE.Vector3(0.38, 0.5, 0.15));

  /* ---------- behaviour ---------- */
  const st = { by: 0, yaw: 0, pitch: 0, happy: 0, hop: 0, t: 0, walk: 0, skill: 4, point: 0, target: null, morph: 0, morphT: 0 };
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  const first = (o) => { if (o.aimed) return false; o.aimed = true; return true; };
  kai.userData = {
    head, ready, cutHeight: 0,
    // a world-space point to aim the stick at, or null to put it away
    // 0 = the orb beside him (landing page), 1 = the orb has become the stick in his hand
    setMorph(m) { st.morphT = m; },
    pointAt(v) { if (v) { st.target = st.target || new THREE.Vector3(); st.target.copy(v); st.aimT = 1; } else st.aimT = 0; },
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
      // ---- orb -> stick ----
      st.morph = reduced ? st.morphT : damp(st.morph, st.morphT, 3.2, realDt);
      const m = st.morph;
      const fly = ss(0, 0.5, m);          // the orb flies into his hand and shrinks...
      const ext = ss(0.45, 1, m);         // ...then the stick slides out with the orb on its tip
      // he lifts his forearm to point (a little, as a presenter would), and his hand carries the pointer
      const arm = reduced ? (m > 0.5 ? 1 : 0) : ss(0.3, 0.85, m);
      const elbX = -1.05 * arm, elbZ = 0.32 * arm, shX = -0.2 * arm;
      uni.kElbX.value = elbX; uni.kElbZ.value = elbZ; uni.kShX.value = shX;
      // the grip, run through the same bends as the shader (the fist is fully inside both)
      gp.set(GRIP[0] - ELBOW[0], GRIP[1] - ELBOW[1], GRIP[2] - ELBOW[2]).applyAxisAngle(AX, elbX).applyAxisAngle(AZ, elbZ);
      gp.x += ELBOW[0] - SHOULDER[0]; gp.y += ELBOW[1] - SHOULDER[1]; gp.z += ELBOW[2] - SHOULDER[2];
      gp.applyAxisAngle(AX, shX); gp.x += SHOULDER[0]; gp.y += SHOULDER[1]; gp.z += SHOULDER[2];
      { // the body's turn, weighted as in the shader by the hand's original height
        const wb = ss(-0.45, -0.15, GRIP[1]), e = st.by * wb, c = Math.cos(e), n = Math.sin(e);
        const dx = gp.x - SPINE[0], dz = gp.z - SPINE[2];
        gp.set(SPINE[0] + dx * c + dz * n, gp.y, SPINE[2] - dx * n + dz * c);
        gp.multiplyScalar(S); gp.y += rig.position.y; }
      // where the pointer points: at the words when there are any, otherwise where it last pointed
      if (st.aimT && st.target) {
        kai.updateMatrixWorld();
        aim.copy(st.target); kai.worldToLocal(aim);
        dir.subVectors(aim, gp); st.reachT = THREE.MathUtils.clamp(dir.length() - 0.25, 1.0, 2.3);
        dir.z = Math.max(dir.z, 0.12 * dir.length());   // never into the room behind him
        aimDir.copy(dir.normalize());
      }
      st.reach = damp(st.reach ?? 1.4, st.reachT ?? 1.4, 4, realDt);
      dir.copy(aimDir);
      // a slight hand tremor and a small emphasis now and then, so it reads as held, not mounted
      if (!reduced) { dir.x += Math.sin(t * 1.3) * 0.01; dir.y += Math.sin(t * 0.9 + 1) * 0.012 + Math.max(0, Math.sin(t * 0.7)) ** 8 * 0.04; dir.normalize(); }
      qTo.setFromUnitVectors(Y, dir);
      stick.position.copy(gp);
      stick.quaternion.slerp(qTo, first(st) ? 1 : 1 - Math.exp(-6 * realDt));
      stick.visible = m > 0.42 && !!mesh;
      stick.scale.setScalar(ss(0.42, 0.55, m));        // the handle forms in his fist as the orb arrives
      // the sections slide out one after another, each overlapping the one before it
      const total = Math.max(0, ext * st.reach - BASE);
      const segL = total / SECT.length + 0.04;
      let y = BASE;
      sections.forEach((sc, i) => {
        const l = Math.max(0.001, i === 0 ? segL : segL);
        sc.g.position.y = y; sc.tube.scale.y = l; sc.lip.position.y = 0.004;
        sc.g.visible = total > 0.002;
        y += Math.max(0, l - 0.04);
      });
      capTip.position.y = y + 0.035; capTip.visible = total > 0.002;
      // the tip, in Kai's space
      up.copy(Y).applyQuaternion(stick.quaternion);
      tipP.copy(gp).addScaledVector(up, Math.max(BASE, y + 0.04) * stick.scale.y);
      // the orb's resting place beside him, bobbing
      rest.set(ORB_AT[0] * (st.narrow ? 0.4 / 0.56 : 1), ORB_AT[1] + (reduced ? 0 : Math.sin(t * 2) * 0.025) + hop, ORB_AT[2]);
      { const dx = rest.x - SPINE[0] * S, dz = rest.z - SPINE[2] * S, c = Math.cos(st.by), n = Math.sin(st.by);
        rest.x = SPINE[0] * S + dx * c + dz * n; rest.z = SPINE[2] * S - dx * n + dz * c; }
      // rest -> hand (with a little arc) -> tip
      if (ext <= 0) { orb.position.lerpVectors(rest, gp, fly); orb.position.y += Math.sin(fly * Math.PI) * 0.18; }
      else orb.position.copy(tipP);
      const size = THREE.MathUtils.lerp(0.85, 0.3, fly) * (1 - ext) + 0.13 * ext;
      globe.scale.setScalar(size);
      const globeOp = 1 - ss(0.25, 0.6, m);
      for (const mt of lineMats) mt.opacity = (mt.isPointsMaterial ? 1 : 0.9) * globeOp;
      globe.visible = globeOp > 0.01;
      core.visible = m > 0.3; core.scale.setScalar(ss(0.3, 0.7, m));
      if (!reduced) { const spin = 0.5 + st.happy * 1.5 + fly * 6; shell.rotation.y += dt * spin; nodes.rotation.y = shell.rotation.y; shell.rotation.x = Math.sin(t * 0.4) * 0.3; nodes.rotation.x = shell.rotation.x; }
      // the glow: breathes, flares on hover and clicks, and tightens into the stick's glowing point
      { const pulse = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(t * 2.4);
        const lift = 0.75 + 0.25 * pulse + st.happy * 0.35 + (st.hop > 0 ? 0.4 * st.hop : 0);
        const g = THREE.MathUtils.lerp(1, 0.32, m);   // the glow shrinks with the orb
        haloIn.material.opacity = 0.9 * lift; halo.material.opacity = lift; wide.material.opacity = 0.75 * lift * (1 - 0.5 * m);
        haloIn.scale.setScalar(R0 * 1.6 * g);
        halo.scale.setScalar(R0 * (4.6 + 0.8 * pulse + st.happy * 1.0) * g);
        wide.scale.setScalar(R0 * (8.5 + 1.5 * pulse + st.happy * 2.0) * g);
        orbLight.intensity = 2.4 * lift * THREE.MathUtils.lerp(1, 0.45, m); }
    },
  };
  return kai;
}
