// Kai as a real 3D character: the model generated from his turnaround sheet, rigged in Blender with
// a skeleton (hips, spine, chest, head, arms, legs, tail) and animated there: idle, walk, wave,
// presenting to either side, and talking with his hands. Here the clips are blended with an
// AnimationMixer, and his head and upper body turn toward the cursor on top of whatever he is doing.
// On the landing page a glowing orb floats beside him; further down it flies into his left hand and
// goes out, and he talks with his hands like a presenter, toward the words he explains.
// In the sections he is shown waist up (below the jacket hem he dissolves out); in the intro he is
// seen whole, walking through the studio.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Model space (glTF): feet at y -0.95, top of the mane at 0.96, facing +z.
const S = 1.95;                     // model -> world scale
const CUT = -0.28;                  // the jacket hem: kept at the bottom of the screen
const FEET = -0.95;                 // model y of his soles
const HEAD = [0, 0.72, 0.18];       // the face, for aiming the look
const ss = (a, b, x) => { const u = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

// fur: shells of the head (mane, face and ears) grown out along the normals, each layer cut into strands
const FUR_VS = (n) => `uniform float kShell, kLen;\nvarying vec3 kPos;\n` + n;
const furCompile = (layer, len, a2c) => (sh) => {
  if (a2c) sh.fragmentShader = "#define KAI_A2C\n" + sh.fragmentShader;
  sh.uniforms.kShell = { value: layer }; sh.uniforms.kLen = { value: len };
  sh.vertexShader = FUR_VS(sh.vertexShader).replace("#include <begin_vertex>", `
    // long in the mane, short on the face (around the eyes, nose and muzzle)
    float kL = kLen * mix(.3, 1., smoothstep(.1, .26, length((position.xy - vec2(0., .64)) * vec2(1., 1.15))) * smoothstep(.36, .3, position.z) + .3 * (1. - step(.3, position.z)));
    vec3 transformed = position + normal * kShell * kL + vec3(0., -1., 0.) * kShell * kShell * kL * .45;   // strands droop a little
    kPos = position;`);
  sh.fragmentShader = sh.fragmentShader
    .replace("#include <common>", "#include <common>\nuniform float kShell, kLen;\nvarying vec3 kPos;\nfloat kHash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }")
    .replace("#include <map_fragment>", `#include <map_fragment>
      {
        vec3 cc = diffuseColor.rgb;
        float mx = max(cc.r, max(cc.g, cc.b)), mn = min(cc.r, min(cc.g, cc.b));
        float sat = (mx - mn) / max(mx, 1e-3);
        // the mane and the face fur: tawny, not the black shirt, the white jacket or the dark lenses
        float furry = smoothstep(.5, .62, sat) * smoothstep(.1, .2, mx) * step(cc.b * 1.6, cc.g);   // (linear colour: the white muzzle and jacket stay out)
        vec3 q = kPos * vec3(900., 640., 900.);                       // fine strands, a millimetre or two apart, longer than wide
        float strand = kHash(floor(q)) * .85 + kHash(floor(q * .37 + 7.)) * .15;
        // soft strand edges: with multisampling the alpha becomes coverage (smooth); otherwise a hard cut
        float cut = kShell * .92 + .06, edge = smoothstep(cut - .05, cut + .05, strand) * step(.5, furry);
        #ifdef KAI_A2C
          diffuseColor.a = edge;
          if (edge < .01) discard;
        #else
          if (edge < .5) discard;
        #endif
        diffuseColor.rgb *= mix(.82, 1.12, kShell) * mix(.95, 1.05, kHash(floor(q) + 3.));   // shaded roots, lit tips, a varied coat
      }`);
};

export function createKai(base = "img/", { fur = 10, furLen = 0.014, shadows = true, smooth = false } = {}) {
  const kai = new THREE.Group(); kai.name = "kai";
  // the model sits in its own group, scaled, with the jacket hem at the group's origin
  const rig = new THREE.Group(); rig.scale.setScalar(S); rig.position.y = -CUT * S; kai.add(rig);
  const head = new THREE.Object3D(); head.position.set(...HEAD); rig.add(head);
  const fade = { value: 1 };          // 1 = waist up (dissolves below the hem), 0 = whole body
  let mesh = null, mat = null, mixer = null, bones = {};
  const furShells = [];
  const acts = {};

  const draco = new DRACOLoader().setDecoderPath(base.replace(/img\/$/, "") + "draco/");
  const ready = new GLTFLoader().setDRACOLoader(draco).loadAsync(base + "kai/kai-rig.gltf.json").then((g) => {
    g.scene.traverse((o) => { if (o.isSkinnedMesh && !mesh) mesh = o; if (o.isBone) bones[o.name] = o; });
    if (!mesh) return;
    // a physical material: a soft sheen on the fur and the suit's cloth, the studio reflected in it
    { const o = mesh.material;
      mat = new THREE.MeshPhysicalMaterial({ map: o.map, normalMap: o.normalMap, normalScale: o.normalScale, roughnessMap: o.roughnessMap, metalnessMap: o.metalnessMap,
        roughness: o.roughness, metalness: o.metalness, sheen: 0.6, sheenRoughness: 0.75, sheenColor: new THREE.Color("#ffe2c2") });
      mesh.material = mat; o.dispose(); }
    mat.side = THREE.FrontSide;
    if (mat.map) mat.map.anisotropy = 8;
    mat.envMapIntensity = 1.0;
    mesh.castShadow = shadows; mesh.receiveShadow = shadows;
    // waist up: below the jacket hem he dissolves out (dithered, so he stays opaque and sorted)
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.kFade = fade;
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying float kModelY;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nkModelY = position.y;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float kModelY;\nuniform float kFade;")
        .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
          { float keep = mix(1.0, smoothstep(${(CUT - 0.1).toFixed(3)}, ${(CUT + 0.02).toFixed(3)}, kModelY), kFade);
            float h = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
            if (keep < h) discard; }`);
    };
    mat.customProgramCacheKey = () => "kai-rig";
    mesh.frustumCulled = false;
    // the fur shells: only the triangles of the head and the mane, so the extra layers stay cheap
    if (fur > 0) {
      const geo = mesh.geometry, pos = geo.attributes.position, idx = geo.index.array, keep = [];
      for (let i = 0; i < idx.length; i += 3) if (pos.getY(idx[i]) > 0.3 && pos.getY(idx[i + 1]) > 0.3 && pos.getY(idx[i + 2]) > 0.3) keep.push(idx[i], idx[i + 1], idx[i + 2]);
      const head = new THREE.BufferGeometry();
      for (const k in geo.attributes) head.setAttribute(k, geo.attributes[k]);
      head.setIndex(keep);
      for (let l = 1; l <= fur; l++) {
        const m = mat.clone(); m.sheen = 0.9; m.normalMap = null;
        m.onBeforeCompile = furCompile(l / fur, furLen, smooth); m.customProgramCacheKey = () => "kai-fur" + smooth; m.alphaToCoverage = smooth;
        const shell = new THREE.SkinnedMesh(head, m); shell.bind(mesh.skeleton, mesh.bindMatrix);
        shell.frustumCulled = false; shell.renderOrder = l; shell.receiveShadow = shadows;
        mesh.add(shell); furShells.push(shell);   // a child of the body mesh, so it shares its transform
      }
    }
    rig.add(g.scene);
    // the face follows the head bone
    if (bones.head) { head.removeFromParent(); bones.head.add(head); head.position.set(0, 0, 0); bones.head.updateMatrixWorld(true);
      const p = new THREE.Vector3(...HEAD); bones.head.worldToLocal(rig.localToWorld(p)); head.position.copy(p); }
    mixer = new THREE.AnimationMixer(g.scene);
    for (const c of g.animations) {
      const a = mixer.clipAction(c); a.enabled = true; a.setEffectiveWeight(0); a.play(); acts[c.name] = a;
    }
    for (const n of ["presentL", "presentR"]) if (acts[n]) { acts[n].paused = true; acts[n].time = 1.6; }   // held poses
    if (acts.wave) { acts.wave.setLoop(THREE.LoopOnce, 1); acts.wave.clampWhenFinished = true; acts.wave.paused = true; }
  }).catch(() => {});

  /* ---------- light: a bright, white studio, daylight from the skylight above ---------- */
  const lights = new THREE.Group(); kai.add(lights);
  const hemi = new THREE.HemisphereLight("#fbfaf7", "#8a8174", 0.35); lights.add(hemi);
  const key = new THREE.DirectionalLight("#fff1df", 2.6); key.position.set(2.2, 6, 3.4); lights.add(key, key.target);
  const rim = new THREE.DirectionalLight("#e4eeff", 2.2); rim.position.set(-3, 4.5, -4); lights.add(rim, rim.target);
  const fill = new THREE.DirectionalLight("#ffe9d6", 0.35); fill.position.set(-4, 1.5, 3); lights.add(fill, fill.target);
  if (shadows) {
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
    Object.assign(key.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 0.5, far: 16 });
  }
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

  const rest = new THREE.Vector3(), hand = new THREE.Vector3(), aim = new THREE.Vector3();
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion(), eul = new THREE.Euler();

  /* ---------- hit-testing against simple shapes (fast, and close to his silhouette) ---------- */
  const inv = new THREE.Matrix4(), ro = new THREE.Ray(), hp = new THREE.Vector3();
  const headS = new THREE.Sphere(new THREE.Vector3(0, 0.72, 0), 0.27);
  const torso = new THREE.Box3(new THREE.Vector3(-0.38, -0.4, -0.27), new THREE.Vector3(0.38, 0.5, 0.15));
  const legsB = new THREE.Box3(new THREE.Vector3(-0.27, -0.95, -0.2), new THREE.Vector3(0.27, -0.4, 0.3));

  // turn a bone by a rotation given in his model space, on top of its animated pose
  // three's mixer only writes a bone when its mixed value changed since the last frame, so on a held
  // pose it leaves our previous turn in place; start each frame from the mixer's own pose, not from that
  const turnBone = (b, q) => {
    if (!b) return;
    const u = b.userData;
    if (!u.mixQ) { u.mixQ = b.quaternion.clone(); u.outQ = new THREE.Quaternion(NaN, 0, 0, 0); }
    if (b.quaternion.equals(u.outQ)) b.quaternion.copy(u.mixQ); else u.mixQ.copy(b.quaternion);
    rig.updateMatrixWorld(true);
    b.parent.getWorldQuaternion(qb); rig.getWorldQuaternion(qc); qb.premultiply(qc.invert());   // parent, in model space
    qc.copy(qb).invert().multiply(q).multiply(qb);                                                  // the turn in the parent's frame
    b.quaternion.premultiply(qc);
    u.outQ.copy(b.quaternion);
  };

  /* ---------- behaviour ---------- */
  // weights of the clips, eased toward their targets
  const W = { idle: 1, walk: 0, talk: 0, presentL: 0, presentR: 0, wave: 0 };
  const st = { by: 0, yaw: 0, pitch: 0, happy: 0, hop: 0, t: 0, walk: 0, skill: 4, morph: 0, morphT: 0, side: 1, talk: 0, birth: 1,
               present: 0, presentLeft: 0, cycle: 0, waveT: 0, full: 0, act: null, actW: 0,
               oHover: 0, oHoverT: 0, oKick: 0, olx: 0, oly: 0, olxT: 0, olyT: 0 };
  const orbW = new THREE.Vector3(), orbTmp = new THREE.Vector3();
  kai.userData = {
    head, ready, cutHeight: 0, furShells,
    // 0 = the orb beside him (landing page), 1 = the orb has gone into his hand and he talks with his hands
    setMorph(m) { st.morphT = m; },
    // pointAt: a world-space point on the words he is explaining (he presents toward that side), or null
    pointAt(v) { if (v) { st.target = st.target || new THREE.Vector3(); st.target.copy(v); st.aimT = 1; } else st.aimT = 0; },
    look(x, y) { st.tx = x; st.ty = y; },
    setHappy(v) { st.happyT = v; },
    wave() { st.hop = 1; if (acts.wave) { acts.wave.reset(); acts.wave.paused = false; st.waveT = 2.6; } },
    // intro: 0 = no orb yet, 1 = the orb is fully formed
    setBirth(b) { st.birth = b; },
    setMode(o) {
      if (!mat) return;
      const t = o < 0.999; if (mat.transparent !== t) { mat.transparent = t; mat.needsUpdate = true; }
      mat.opacity = o;
    },
    // walking in place (0..1), with the cycle speed matched to how fast he moves (world units / s)
    setWalk(v, speed) { st.walkT = v; st.walkSpeed = speed; },
    // whole body (1) for the intro, or waist up (0)
    setFull(v) { st.full = v; fade.value = 1 - v; },
    // the intro's gestures: "wave", "presentL", "presentR", "talk" or null
    gesture(name) { if (name === st.act) return; st.act = name; if (name === "wave") this.wave(); },
    setSkill(i) { if (i !== st.skill) st.presentLeft = 0; st.skill = i; },
    setNarrow(b) { st.narrow = b; },
    setRef() {},
    // intro: 0 = only the orb lights him, 1 = the room's light
    setLight(l) { hemi.intensity = 0.35 * l; key.intensity = 2.6 * l; rim.intensity = 2.2 * l; fill.intensity = 0.35 * l; },
    orbWorld(v) { return orb.getWorldPosition(v); },
    // the orb and the cursor: (dx, dy) is the pointer's offset from the orb on screen (-2..2); it leans toward it
    orbLean(dx, dy, over) { st.olxT = THREE.MathUtils.clamp(dx, -1, 1); st.olyT = THREE.MathUtils.clamp(dy, -1, 1); st.oHoverT = over ? 1 : 0; },
    // is the ray within reach of the orb (its glow counts)?
    orbHit(ray) {
      if (!orb.visible || st.morph > 0.3) return false;
      orb.getWorldPosition(orbW); const r = R0 * 1.3 * kai.scale.x;
      return ray.ray.distanceSqToPoint(orbW) < r * r;
    },
    // a click on the orb: it spins up, flares and pops
    orbPoke() { st.oKick = 1; },
    // the height of his feet below the group's origin, in world units (the intro stands him on the floor)
    feet: (FEET - CUT) * S,
    hit(ray) {
      if (!mesh) return false;
      rig.updateMatrixWorld(); inv.copy(rig.matrixWorld).invert(); ro.copy(ray.ray).applyMatrix4(inv);
      return !!(ro.intersectSphere(headS, hp) || ro.intersectBox(torso, hp) || (st.full > 0.5 && ro.intersectBox(legsB, hp)));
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
      st.walk = damp(st.walk, st.walkT ?? 0, 6, realDt);
      st.happy = damp(st.happy, st.happyT ? 1 : 0, 8, dt);
      st.oHover = damp(st.oHover, st.oHoverT, 8, realDt); st.oKick = Math.max(0, st.oKick - realDt * 0.9);
      st.olx = damp(st.olx, reduced ? 0 : st.olxT, 4, realDt); st.oly = damp(st.oly, reduced ? 0 : st.olyT, 4, realDt);
      // ---- the orb goes into his hand; he talks with his hands ----
      st.morph = reduced ? st.morphT : damp(st.morph, st.morphT, 3.2, realDt);
      const m = st.morph;
      const g = ss(0.3, 0.9, m);                           // how much he gestures (none on the landing page)
      // which side the words are on: that arm presents
      if (st.aimT && st.target) {
        kai.updateMatrixWorld(); aim.copy(st.target); kai.worldToLocal(aim);
        const want = aim.x >= 0 ? 1 : -1;                  // +x is his left (the viewer's right)
        if (want !== st.side && Math.abs(aim.x) > 0.25) { st.side = want; st.presentLeft = 0; }
      }
      st.talk = damp(st.talk, st.aimT ? 1 : 0.55, 2, realDt);
      // presenting comes and goes: an open arm toward the words for a while, then back to talking
      if ((st.presentLeft -= realDt) <= 0) { st.cycle++; st.presentLeft = 2.2 + ((st.cycle * 0.618) % 1) * 1.6; }
      const presenting = window.__kaiGesture != null ? window.__kaiGesture % 2 === 0 : st.cycle % 2 === 0;
      // clip targets
      const tg = { idle: 1, walk: 0, talk: 0, presentL: 0, presentR: 0, wave: 0 };
      if (st.act) {                                        // the intro directs him
        if (st.act === "talk") tg.talk = 1;
        if (st.act === "presentL" || st.act === "presentR") tg[st.act] = 1;
      } else if (!reduced) {
        tg.talk = g * st.talk * (presenting ? 0.35 : 1);
        if (presenting && st.aimT) tg[st.side > 0 ? "presentL" : "presentR"] = g;
      }
      if (st.waveT > 0) { st.waveT -= realDt; tg.wave = st.waveT > 0.3 ? 1 : st.waveT / 0.3; }
      tg.walk = st.walk;
      // normalise: whatever isn't claimed by the others is idle
      let sum = 0; for (const k in tg) if (k !== "idle") { tg[k] = Math.min(1, tg[k]); sum += tg[k]; }
      if (sum > 1) for (const k in tg) if (k !== "idle") tg[k] /= sum;
      tg.idle = Math.max(0, 1 - Math.min(1, sum));
      const kw = reduced ? 1e3 : 5;
      for (const k in W) { W[k] = damp(W[k], tg[k], kw, realDt); if (acts[k]) acts[k].setEffectiveWeight(W[k]); }
      if (acts.walk) acts.walk.timeScale = st.walkSpeed ? THREE.MathUtils.clamp(st.walkSpeed / 1.5, 0.6, 1.6) : 1;
      if (mixer) mixer.update(reduced ? 0 : realDt);
      // on top of the clips: the head looks where it is told, the upper body turns a little with it
      if (mixer) {
        const nod = st.hop > 0 ? Math.sin((1 - st.hop) * Math.PI * 2) * 0.12 : 0;
        let pitch = st.pitch + nod;
        if (!reduced) pitch += (Math.sin(t * 2.3) * 0.02 + Math.max(0, Math.sin(t * 1.1)) ** 6 * 0.04) * st.talk * g;
        eul.set(pitch, st.yaw, -st.yaw * 0.12, "YXZ"); qa.setFromEuler(eul); turnBone(bones.head, qa);
        eul.set(0, st.by, 0); qa.setFromEuler(eul); turnBone(bones.spine, qa);
      }
      const hop = st.hop > 0 ? Math.sin((1 - st.hop) * Math.PI) * 0.03 : 0;
      rig.position.y = -CUT * S + hop;
      // where his left hand is now (the orb lands in it)
      if (bones["hand.L"]) { bones["hand.L"].getWorldPosition(hand); kai.worldToLocal(hand); }
      else hand.set(0.31 * S, (-0.29 - CUT) * S, 0.14 * S);
      // the orb's resting place beside him, bobbing
      rest.set(ORB_AT[0] * (st.narrow ? 0.4 / 0.56 : 1), ORB_AT[1] + (reduced ? 0 : Math.sin(t * 2) * 0.025) + hop, ORB_AT[2]);
      // it leans a little toward the cursor, more when the cursor is on it, and bounces when clicked
      const pull = 0.035 + st.oHover * 0.05;
      rest.x += st.olx * pull * S; rest.y += st.oly * pull * S + Math.sin(st.oKick * Math.PI) * 0.06 * S; rest.z += st.oHover * 0.06 * S;
      const fly = ss(0, 0.5, m);                           // flies to his hand with a little arc...
      orb.position.lerpVectors(rest, hand, fly); orb.position.y += Math.sin(fly * Math.PI) * 0.18;
      const gone = 1 - (1 - ss(0.35, 0.6, m)) * st.birth;   // ...and goes out in his palm (or is not born yet)
      orb.visible = gone < 0.999;
      const pop = 1 + st.oHover * 0.12 + Math.sin(Math.min(1, st.oKick * 1.4) * Math.PI) * 0.22;
      globe.scale.setScalar(THREE.MathUtils.lerp(1.0, 0.3, fly) * (1 - gone) * (0.4 + 0.6 * ss(0, 0.8, st.birth)) * pop);
      const globeOp = (1 - ss(0.25, 0.55, m)) * ss(0.25, 0.9, st.birth);
      for (const mt of lineMats) mt.opacity = (mt.isPointsMaterial ? 1 : 0.9) * globeOp;
      globe.visible = globeOp > 0.01;
      const spark = st.birth < 1 ? Math.sin(ss(0, 0.7, st.birth) * Math.PI) : 0;   // a bright spark as the orb is born
      core.visible = (m > 0.2 || spark > 0.01) && gone < 1; core.scale.setScalar(Math.max(ss(0.2, 0.4, m), spark * 1.4) * (1 - gone));
      if (!reduced) { const spin = 0.5 + st.happy * 1.5 + fly * 6 + st.oHover * 2.2 + st.oKick * 14; shell.rotation.y += dt * spin; nodes.rotation.y = shell.rotation.y; shell.rotation.x = Math.sin(t * 0.4) * 0.3 - st.oly * 0.5; nodes.rotation.x = shell.rotation.x; globe.rotation.z = -st.olx * 0.35; swirl.rotation.z += dt * 0.6; }
      // the glow: breathes, flares on hover and clicks, and dies away in his hand
      { const pulse = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(t * 2.4);
        const lift = 0.75 + 0.25 * pulse + st.happy * 0.35 + (st.hop > 0 ? 0.4 * st.hop : 0) + spark * 0.8 + st.oHover * 0.55 + st.oKick * 1.2;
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
