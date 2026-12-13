// The Kinetix AI studio: a bright, white, three-storey atrium built in Blender with its daylight baked in
// (Cycles). Curved balconies, the logo wall, the video wall, glass pods, desk clusters, a tree under the
// skylight. The sign and screens are sharp images on their own; the glass is drawn see-through. It reacts
// to the cursor:
//   - true parallax: the room is 3D, so moving the pointer moves the view through it
//   - empty office chairs swivel when the pointer passes over them, and settle back
//   - the globe pendants and the ring light swing when brushed, and sway with fast pointer moves
//   - the plants rustle where the pointer passes
//   - lights glow brighter under the pointer
// Until the model has loaded, a still of the studio stands in. It is rendered at reduced
// size, blurred as much as asked, then drawn behind the sharp lion; `veil` mixes ivory over it.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

const S = 2.0;                                  // world units per metre (Kai is about a metre tall to the waist)
// Where Kai stands in the studio's plan (Blender metres) and which way the camera looks (degrees in the plan):
// in the middle of the atrium, facing the curved wall with the Kinetix AI sign and the video wall, as in the
// reference. The room is turned and moved so that spot is the world origin and that direction is -z.
// Kai's mark for the hero: in front of the reception desk, close to the camera, with the logo wall behind him on
// the left and the atrium on the right, the way the reference picture frames him (VIEW_PLAN = 180 + the bearing from Kai to the hero camera, in degrees)
const KAI_PLAN = [-1.0, -0.4], VIEW_PLAN = 107.9;
const FLOOR_Y = -1.2;                                  // floor 1.7 m below the eye
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const ROT = Math.PI - Math.atan2(Math.cos(VIEW_PLAN * Math.PI / 180), -Math.sin(VIEW_PLAN * Math.PI / 180));
const ROOM_AT = (() => {
  const k = new THREE.Vector3(KAI_PLAN[0], 0, -KAI_PLAN[1]).multiplyScalar(2.0).applyAxisAngle(Y_AXIS, ROT);
  return new THREE.Vector3(-k.x, FLOOR_Y, -k.z);
})();
// a point in the plan (x, y, height in metres) -> world
export const fromPlan = (x, y, z = 0) => new THREE.Vector3(x, z, -y).multiplyScalar(2.0).applyAxisAngle(Y_AXIS, ROT).add(ROOM_AT);
// chairs tucked under their desks so Kai's walk in the intro is clear (metres, in the plan)
const TUCK = {};
const LIFT = 1.4;                                        // metres the pendants are raised
const SKY_ROT = Math.PI / 2;
export const PANO_ROT = SKY_ROT + ROT;   // how the studio's panoramas (sky, Kai's reflections) line up with the room
const DECALS = { sign: "d_sign.png", videowall: "d_video.jpg", alcovetv: "d_wave.jpg", board0: "d_board.jpg", board1: "d_board.jpg",
  tablescreen: "d_table.jpg", screensA: "scr_code.jpg", screensB: "scr_dash.jpg" };
const DECAL_TONE = { board0: "#e9e7e2", board1: "#e9e7e2" };   // whiteboards sit in room light, not glowing

export function createRoom(renderer, { mobile, ivory = "#f3ede2", base = "img/", reduced = false }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#e6e3dc");

  /* ---------- the photograph, shown until the 3D studio is ready ---------- */
  const ASPECT = 1344 / 756;
  const photoTex = new THREE.TextureLoader().load(base + "lion/room.webp");
  photoTex.colorSpace = THREE.SRGBColorSpace;
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1 / ASPECT), new THREE.MeshBasicMaterial({ map: photoTex, depthWrite: false }));
  photo.position.z = -14; photo.renderOrder = -2; scene.add(photo);

  /* ---------- the studio ---------- */
  const room = new THREE.Group(); room.position.copy(ROOM_AT); room.rotation.y = ROT; room.scale.setScalar(S); scene.add(room);
  const chairs = [], swings = [], glows = [], decals = [];
  const ripples = [];                  // clicks: [x, y, age] in screen 0..1
  let plants = null, ready = false;
  const plantU = { uHover: { value: new THREE.Vector3(1e3, 0, 0) }, uAmt: { value: 0 }, uTime: { value: 0 } };

  const draco = new DRACOLoader().setDecoderPath(base.replace(/img\/$/, "") + "draco/");
  const gltf = new GLTFLoader().setDRACOLoader(draco);
  const q = mobile ? "-m" : "";
  const texLoader = new THREE.TextureLoader();
  const lightmap = (name) => new Promise((res) => texLoader.load(`${base}studio/${name}${q}.jpg`, (t) => {
    t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; res(t);
  }, undefined, () => res(null)));

  Promise.all([gltf.loadAsync(base + "studio/studio.gltf.json"), lightmap("static"), lightmap("plants"), lightmap("dyn")])
    .then(([g, ...maps]) => {
      const byGroup = { static: maps[0], plants: maps[1], dyn: maps[2] };
      const decal = (name) => {
        const f = DECALS[name]; if (!f) return null;
        const t = texLoader.load(base + "studio/" + f); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8;
        return t;
      };
      g.scene.traverse((o) => {
        if (!o.isMesh) return;
        const grp = o.userData.group || o.parent?.userData?.group || "static";
        if (grp === "glass") {                       // railings, office fronts, pod walls: see-through, faintly tinted
          o.material = new THREE.MeshBasicMaterial({ color: "#dfeef0", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
          o.renderOrder = 1; return;
        }
        if (grp === "decal") {                       // the logo, the video wall, screens and boards: their own sharp image
          const nm = (o.name in DECALS ? o.name : o.parent?.name) || o.name;
          const alpha = nm === "sign";
          o.material = new THREE.MeshBasicMaterial({ map: decal(nm), transparent: alpha, alphaTest: alpha ? 0.02 : 0, depthWrite: !alpha, color: DECAL_TONE[nm] || "#ffffff" });
          // screens and the sign brighten under the cursor and flash on a click (their glow then blooms)
          const tone = new THREE.Color(DECAL_TONE[nm] || "#ffffff");
          decals.push({ o, m: o.material, tone, k: 0, flash: 0, glowy: nm !== "board1" && nm !== "board0" });
          return;
        }
        const map = byGroup[grp] || o.material.map;
        const m = new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1, 1, 1) });
        o.material = m;
        if (grp === "plants") {
          plants = o;
          m.onBeforeCompile = (sh) => {
            Object.assign(sh.uniforms, plantU);
            sh.vertexShader = "uniform vec3 uHover; uniform float uAmt, uTime;\n" + sh.vertexShader.replace("#include <begin_vertex>", `
              vec3 transformed = position;
              float h = smoothstep(0.4, 2.5, position.y);                              // tops move, pots don't
              float d = distance(position, uHover);
              float near = exp(-d * d / 0.5) * uAmt;                                    // the pointer's rustle
              float breeze = 0.004 + near * 0.06;
              transformed.x += sin(uTime * (1.3 + near * 9.0) + position.z * 3.1 + position.y * 2.0) * breeze * h;
              transformed.z += cos(uTime * (1.1 + near * 8.0) + position.x * 2.7) * breeze * h;
              transformed.y += sin(uTime * 7.0 + position.x * 5.0) * near * 0.015 * h;`);
          };
        }
      });
      g.scene.traverse((o) => {
        const n = o.name || "";
        if (TUCK[n]) { o.position.x += TUCK[n][0]; o.position.z -= TUCK[n][1]; }
        if (/^globe\d$/.test(n) || n === "ring") o.position.y += LIFT;   // hung higher, clear of the sign and the screen
        // chairs 0, 1, 3, 4 and 5 have people sitting on them, so only the empty ones swivel
        if (/^chair[2678]$/.test(n)) chairs.push({ o, base: o.rotation.y, a: 0, v: 0 });
        if (/^globe\d$/.test(n) || n === "ring") swings.push({ o, ax: 0, az: 0, vx: 0, vz: 0, len: n === "ring" ? 3.8 : 3.4 });
        if (/^globe\d$/.test(n) || n === "ring") glows.push({ o, k: 0 });
      });
      room.add(g.scene);
      ready = true; photo.visible = false;
    })
    .catch(() => {});   // the photograph stays

  /* ---------- the city outside ---------- */
  texLoader.load(`${base}studio/sky${q}.jpg`, (t) => {
    t.colorSpace = THREE.SRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping;
    sky = t; if (ready) scene.background = t;
    // the panorama was rendered looking along Blender's +y (three's -z); three puts an equirect's centre at +x
    const r = new URLSearchParams(location.search).get("skyrot");
    scene.backgroundRotation.set(0, (r !== null ? +r : SKY_ROT) + ROT, 0);
  });
  let sky = null;

  /* ---------- dust drifting in the sunlight ---------- */
  const DUST = mobile ? 50 : 160;
  const dp = new Float32Array(DUST * 3), dseed = [];
  for (let i = 0; i < DUST; i++) dseed.push([Math.random() * 16 - 8, Math.random() * 5 + 0.3, -2 - Math.random() * 14, Math.random() * 6.28]);
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const dc = document.createElement("canvas"); dc.width = dc.height = 32;
  { const g = dc.getContext("2d"), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, "rgba(255,236,205,1)"); r.addColorStop(1, "rgba(255,236,205,0)"); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(dc), size: 0.06, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(dust);

  /* ---------- pointer ---------- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), prevNdc = new THREE.Vector2();
  let hasPointer = false, pointerSpeed = 0, frame = 0;
  const tmp = new THREE.Vector3(), inv = new THREE.Matrix4(), tmpV2 = new THREE.Vector2();
  let hoverChair = null, hoverSwing = null;

  function interact(camera, dt) {
    if (!ready || !hasPointer) return;
    // how fast the pointer moves (screen units per second) stirs the air
    pointerSpeed = pointerSpeed * Math.exp(-4 * dt) + Math.min(6, ndc.distanceTo(prevNdc) / Math.max(dt, 1e-3)) * (1 - Math.exp(-4 * dt));
    prevNdc.copy(ndc);
    if (frame++ % 2) return;                     // raycast every other frame
    ray.setFromCamera(ndc, camera);
    // chairs
    let hc = null;
    for (const c of chairs) if (ray.intersectObject(c.o, true).length) { hc = c; break; }
    if (hc && hc !== hoverChair) hc.v += (Math.random() < 0.5 ? -1 : 1) * 4.5;   // a push sets it spinning
    hoverChair = hc;
    // pendants
    let hs = null;
    for (const s of swings) if (ray.intersectObject(s.o, true).length) { hs = s; break; }
    if (hs && hs !== hoverSwing) { hs.vx += (Math.random() - 0.5) * 1.2; hs.vz += 0.6 + Math.random() * 0.4; }
    hoverSwing = hs;
    for (const gl of glows) gl.hot = gl === glows.find((x) => x.o === hs?.o);
    // the sign and the screens
    let hd = null;
    for (const d of decals) if (ray.intersectObject(d.o, false).length) { hd = d; break; }
    for (const d of decals) d.hot = d === hd;
    // plants: where the ray passes closest to the leaves
    if (plants) {
      const hit = ray.intersectObject(plants, false)[0];
      if (hit) {
        inv.copy(plants.matrixWorld).invert();
        plantU.uHover.value.copy(tmp.copy(hit.point).applyMatrix4(inv));
        plantU.uAmt.value = Math.min(1, plantU.uAmt.value + 0.35);
      }
    }
  }

  /* ---------- blur and composite ---------- */
  const scale = mobile ? 0.7 : 0.75;      // the hero shows the studio sharp, so it needs real resolution
  const rtA = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: true });
  rtA.depthTexture = new THREE.DepthTexture(4, 4);          // read back for the lens blur (depth of field)
  const rtB = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  const rtC = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });   // the defocused copy
  const MIRROR = !mobile;
  const rtM = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: true });     // the floor's reflection
  const mirrorCam = new THREE.PerspectiveCamera(), floorClip = new THREE.Plane(new THREE.Vector3(0, 1, 0), -FLOOR_Y);
  const mirrorVP = new THREE.Matrix4(), invVP = new THREE.Matrix4();
  // bloom: the brightest parts (sky, screens, light coves, lamps, the sign) glow softly, as a camera sees them
  const rtG1 = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  const rtG2 = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  const BLOOM = mobile ? 0.28 : 0.34;
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const vs = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }";
  const blurMat = new THREE.ShaderMaterial({
    uniforms: { tex: { value: null }, dir: { value: new THREE.Vector2() } },
    vertexShader: vs,
    fragmentShader: `varying vec2 vUv; uniform sampler2D tex; uniform vec2 dir;
      void main(){
        float w[7]; w[0]=.1964; w[1]=.1748; w[2]=.1210; w[3]=.0656; w[4]=.0278; w[5]=.0092; w[6]=.0024;
        vec3 c = texture2D(tex, vUv).rgb * w[0];
        for (int i = 1; i < 7; i++) { c += texture2D(tex, vUv + dir * float(i)).rgb * w[i]; c += texture2D(tex, vUv - dir * float(i)).rgb * w[i]; }
        gl_FragColor = vec4(c, 1.);
      }`,
    depthTest: false, depthWrite: false,
  });
  const brightMat = new THREE.ShaderMaterial({
    uniforms: { tex: { value: null }, texel: { value: new THREE.Vector2() } },
    vertexShader: vs,
    fragmentShader: `varying vec2 vUv; uniform sampler2D tex; uniform vec2 texel;
      void main(){
        vec3 c = vec3(0.);
        for (int i = 0; i < 4; i++) { vec2 o = vec2(i == 1 || i == 3 ? 1. : -1., i > 1 ? 1. : -1.) * texel; c += texture2D(tex, vUv + o).rgb; }
        c *= .25;
        float l = max(c.r, max(c.g, c.b));
        float k = smoothstep(.72, 1.15, l);                  // only what is near white or brighter
        float sat = l - min(c.r, min(c.g, c.b));             // coloured light (screens, the sign, lamps) glows more than white walls
        gl_FragColor = vec4(c * k * (.55 + sat * 1.6), 1.);
      }`,
    depthTest: false, depthWrite: false,
  });
  const outMat = new THREE.ShaderMaterial({
    uniforms: { tex: { value: null }, soft: { value: null }, depth: { value: null }, near: { value: 0.1 }, far: { value: 80 },
      focus: { value: 5 }, dof: { value: 0.8 }, haze: { value: 0 }, glow: { value: null }, bloom: { value: BLOOM },
      mirror: { value: null }, mirrorOn: { value: 0 }, mirrorVP: { value: mirrorVP }, invVP: { value: invVP }, camPos: { value: new THREE.Vector3() }, floorY: { value: FLOOR_Y }, cur: { value: new THREE.Vector3(0.5, 0.5, 0) },
      rip: { value: [new THREE.Vector3(0, 0, 9), new THREE.Vector3(0, 0, 9), new THREE.Vector3(0, 0, 9), new THREE.Vector3(0, 0, 9)] }, time: { value: 0 }, veil: { value: 0 }, ivory: { value: new THREE.Color(ivory) }, dim: { value: 1 }, pool: { value: new THREE.Vector4(0.5, 0.5, 0, 1) },
      lamps: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] }, asp: { value: 1 } },
    vertexShader: vs,
    fragmentShader: `varying vec2 vUv; uniform sampler2D tex; uniform float veil; uniform vec3 ivory;
      uniform sampler2D soft, depth; uniform float near, far, focus, dof, haze;
      uniform sampler2D mirror; uniform float mirrorOn, floorY; uniform mat4 mirrorVP, invVP; uniform vec3 camPos;
      uniform sampler2D glow; uniform float bloom, time;
      uniform vec3 cur;                          // the cursor (x, y in 0..1, strength): a soft warm light that follows it
      uniform vec3 rip[4];                       // clicks: (x, y, age in seconds), a ring of light that runs out across the room
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      uniform float dim; uniform vec4 pool;      // intro: how lit the room is, and a pool of light (x, y, radius, aspect)
      uniform vec4 lamps[3]; uniform float asp;  // intro: the pendant lamps' pools (x, y, radius, strength)
      vec3 toSRGB(vec3 c){ c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
      void main(){
        // a real lens: sharp at Kai's distance, softer the further things are behind (or in front of) him
        float d = texture2D(depth, vUv).r;
        float z = near * far / (far - d * (far - near));
        float coc = clamp(abs(1. - focus / z) * dof, 0., .92);
        float k = max(haze, coc);
        vec3 lin = mix(texture2D(tex, vUv).rgb, texture2D(soft, vUv).rgb, smoothstep(0., 1., k));
        // the polished floor: where this pixel is floor, add the room's reflection, stronger at grazing angles
        if (mirrorOn > .5 && d < .9999) {
          vec4 wp = invVP * vec4(vUv * 2. - 1., d * 2. - 1., 1.); wp /= wp.w;
          if (abs(wp.y - floorY) < .012) {
            vec4 m = mirrorVP * vec4(wp.xyz, 1.); vec2 mu = m.xy / m.w * .5 + .5;
            vec3 v = normalize(camPos - wp.xyz);
            float fres = .04 + .96 * pow(1. - clamp(v.y, 0., 1.), 5.);
            float far2 = smoothstep(40., 8., length(camPos - wp.xyz));
            lin = mix(lin, texture2D(mirror, clamp(mu, .001, .999)).rgb, clamp(fres * .55 + .06, 0., .5) * far2);
          }
        }
        lin += texture2D(glow, vUv).rgb * bloom;
        vec3 c = toSRGB(lin);
        // a photographic finish: a gentle S-curve, slightly cool shadows, warm highlights
        c = c * c * (3. - 2. * c) * .35 + c * .65;
        c = mix(c * vec3(.97, .99, 1.02), c * vec3(1.02, 1., .97), smoothstep(.3, .9, dot(c, vec3(.3333))));
        float v = smoothstep(1.3, .4, length((vUv - .5) * vec2(1.2, 1.)));   // a soft lens vignette
        c *= mix(.84, 1., v);
        // the cursor's light and the click ripples
        vec2 a = vec2(asp, 1.);
        float dc = length((vUv - cur.xy) * a);
        c += vec3(1., .62, .3) * cur.z * .07 * exp(-dc * dc / .018);
        for (int i = 0; i < 4; i++) {
          vec3 r = rip[i];
          if (r.z < 1.6) {
            float d = length((vUv - r.xy) * a), R = r.z * .55, fade = (1. - r.z / 1.6);
            float ring = exp(-pow((d - R) / .018, 2.)) * fade * fade;
            c += vec3(1., .55, .2) * ring * .22 + vec3(1., .7, .4) * exp(-d * d / .002) * max(0., 1. - r.z * 4.) * .25;
          }
        }
        c += (hash(vUv * 917. + time) - .5) * .012;          // a whisper of film grain, so flat walls aren't banded
        if (dim < .999) {
          float d = length((vUv - pool.xy) * vec2(pool.w, 1.));
          float lit = max(dim, (1. - smoothstep(pool.z * .3, pool.z, d)) * step(.001, pool.z));
          vec3 warm = vec3(.9, .45, .14) * (1. - smoothstep(0., pool.z * .6 + .05, d)) * step(.001, pool.z) * .12;   // the orb's warm spill
          vec3 lampTint = vec3(0.);
          for (int i = 0; i < 3; i++) {                 // each pendant lamp lights a warm pool of the room around it
            vec4 L = lamps[i];
            float e = length((vUv - L.xy) * vec2(asp, 1.));
            float f = L.w * (1. - smoothstep(0., L.z, e));
            f *= f;                                      // a soft, quick falloff, like light from a bulb
            lit = max(lit, .75 * f);
            lampTint += vec3(.0, .2, .45) * f;           // tungsten: warmer than daylight
            warm += vec3(1., .62, .3) * L.w * pow(1. - smoothstep(0., L.z * .16, e), 2.) * .55;   // the glowing globe itself
          }
          c *= mix(vec3(.028, .034, .052), vec3(1.) - min(lampTint, vec3(.5)) * (1. - dim), lit);   // before the lights: a dark, blue dawn
          c += warm * (1. - dim);
          c *= mix(vec3(1.), vec3(1.1, .97, .84), smoothstep(.15, .6, dim) * (1. - smoothstep(.75, 1., dim)));   // sunrise warms the room as it comes up
        }
        gl_FragColor = vec4(mix(c, ivory, veil), 1.);
      }`,
    depthTest: false, depthWrite: false,
  });
  outMat.uniforms.ivory.value.convertLinearToSRGB();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blurMat), quadScene = new THREE.Scene();
  quad.frustumCulled = false; quadScene.add(quad);

  let w0 = 0, h0 = 0;
  const focus = { dist: 5, amount: 0.8 };
  const camera = new THREE.PerspectiveCamera();
  const signBox = new THREE.Box3(), signPts = Array.from({ length: 8 }, () => new THREE.Vector3());
  let signReady = false;
  return {
    scene,
    // the video wall: swap in a live texture (What we build) or put its usual dashboard back (null)
    setWallMap(tex) {
      const d = decals.find((x) => x.o.name === "videowall"); if (!d) return;
      if (!d.orig) d.orig = d.m.map;
      const want = tex || d.orig;
      if (d.m.map !== want) { d.m.map = want; d.m.needsUpdate = true; }
    },
    decalInfo() {
      return decals.map((d) => {
        const b = new THREE.Box3().setFromObject(d.o), c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3());
        const n = new THREE.Vector3(), g = d.o.geometry, P = g.attributes.position, ix = g.index;
        const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
        const tri = ix ? ix.count / 3 : P.count / 3;
        for (let t = 0; t < tri; t++) {
          const i0 = ix ? ix.getX(t * 3) : t * 3, i1 = ix ? ix.getX(t * 3 + 1) : t * 3 + 1, i2 = ix ? ix.getX(t * 3 + 2) : t * 3 + 2;
          A.fromBufferAttribute(P, i0).applyMatrix4(d.o.matrixWorld); B.fromBufferAttribute(P, i1).applyMatrix4(d.o.matrixWorld); C.fromBufferAttribute(P, i2).applyMatrix4(d.o.matrixWorld);
          n.add(B.sub(A).cross(C.sub(A)));
        }
        n.normalize();
        const img = d.m.map && d.m.map.image;
        return [d.o.name, c.toArray().map((x) => +x.toFixed(2)), z.toArray().map((x) => +x.toFixed(2)), n.toArray().map((x) => +x.toFixed(2)), img ? [img.width, img.height] : null];
      });
    },
    // the logo's rectangle on screen in pixels (null before the studio loads, or when it is behind the camera)
    signRect(cam) {
      const d = decals.find((x) => x.o.name === "sign"); if (!d) return null;
      if (!signReady) { d.o.updateWorldMatrix(true, false); signBox.setFromObject(d.o); signReady = true; }
      const { min: a, max: b } = signBox; let l = 1e9, t = 1e9, r = -1e9, bt = -1e9;
      for (let i = 0; i < 8; i++) {
        const p = signPts[i].set(i & 1 ? b.x : a.x, i & 2 ? b.y : a.y, i & 4 ? b.z : a.z).project(cam);
        if (p.z > 1) return null;
        const x = (p.x + 1) / 2 * innerWidth, y = (1 - p.y) / 2 * innerHeight;
        l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); bt = Math.max(bt, y);
      }
      return { left: l, top: t, right: r, bottom: bt };
    },
    get ready() { return ready; },
    // where the lens is focused (world distance from the camera) and how shallow the focus is
    setFocus(dist, amount) { focus.dist = dist; focus.amount = amount; },
    // test hook (stage exposes it only with ?debug): where each moving thing is on screen, and how it is moving
    hitTest(cam, x, y) {
      cam.updateMatrixWorld(); ray.setFromCamera(new THREE.Vector2(x, y), cam);
      return ray.intersectObject(room, true).slice(0, 4).map((h) => h.object.name + "@" + h.distance.toFixed(1));
    },
    probe(cam) {
      cam.updateMatrixWorld();
      const v = new THREE.Vector3(), box = new THREE.Box3();
      const at = (o) => { box.setFromObject(o).getCenter(v); v.project(cam); return [Math.round((v.x + 1) * 50), Math.round((1 - v.y) * 50)]; };
      return {
        chairs: chairs.map((c) => ({ name: c.o.name, at: at(c.o), spin: +c.a.toFixed(3) })),
        swings: swings.map((s) => ({ name: s.o.name, at: at(s.o), ax: +s.ax.toFixed(3), az: +s.az.toFixed(3) })),
        glows: glows.map((g) => +g.k.toFixed(2)),
        plants: plants ? { at: at(plants), amt: +plantU.uAmt.value.toFixed(2) } : null,
      };
    },
    // world positions of the pendant lamps (the globes, then the ring), for the intro's lights-on
    lamps() {
      const box = new THREE.Box3(), v = new THREE.Vector3();
      return glows.map((g) => { box.setFromObject(g.o); box.getCenter(v); return { name: g.o.name, p: v.clone(), bottom: box.min.y }; });
    },
    bounds() { const b = new THREE.Box3().setFromObject(room); return [b.min.toArray().map((x) => +x.toFixed(2)), b.max.toArray().map((x) => +x.toFixed(2))]; },
    // intro: 1 = the studio lit as usual; below it the room is dark apart from a pool of light at (x, y) in 0..1
    setDim(level, x = 0.5, y = 0.5, radius = 0) { outMat.uniforms.dim.value = level; outMat.uniforms.pool.value.set(x, y, radius, w0 / Math.max(1, h0)); outMat.uniforms.asp.value = w0 / Math.max(1, h0); },
    // intro: the pendant lamps' pools of light, as [x, y, radius, strength] in screen 0..1
    setLamps(list) { outMat.uniforms.lamps.value.forEach((v, i) => { const l = list[i]; l ? v.set(l[0], l[1], l[2], l[3]) : v.set(0, 0, 0, 0); }); },
    // a click or tap at (x, y) in -1..1: a ripple of light, and whatever is under it reacts
    click(cam, x, y) {
      if (reduced) return;
      ripples.push([(x + 1) / 2, (y + 1) / 2, 0]); if (ripples.length > 4) ripples.shift();
      if (!ready) return;
      cam.updateMatrixWorld(); ray.setFromCamera(tmpV2.set(x, y), cam);
      for (const c of chairs) if (ray.intersectObject(c.o, true).length) { c.v += (Math.random() < 0.5 ? -1 : 1) * 9; return; }
      for (const sw of swings) if (ray.intersectObject(sw.o, true).length) { sw.vx += (Math.random() - 0.5) * 2.4; sw.vz += 1.4; const g = glows.find((q) => q.o === sw.o); if (g) g.k = 1.6; return; }
      for (const d of decals) if (ray.intersectObject(d.o, false).length) { d.flash = 1; return; }
      if (plants) { const hit = ray.intersectObject(plants, false)[0]; if (hit) { inv.copy(plants.matrixWorld).invert(); plantU.uHover.value.copy(tmp.copy(hit.point).applyMatrix4(inv)); plantU.uAmt.value = 1.6; } }
    },
    pointer(x, y, has) { ndc.set(x, y); if (!hasPointer && has) prevNdc.set(x, y); hasPointer = has; },
    resize(w, h) {
      const bw = Math.max(2, Math.round(w * scale)), bh = Math.max(2, Math.round(h * scale));
      if (bw === w0 && bh === h0) return; w0 = bw; h0 = bh;
      rtA.setSize(bw, bh); rtB.setSize(bw, bh); rtC.setSize(bw, bh); rtM.setSize(Math.max(2, bw >> 1), Math.max(2, bh >> 1));
      rtG1.setSize(Math.max(2, bw >> 2), Math.max(2, bh >> 2)); rtG2.setSize(Math.max(2, bw >> 2), Math.max(2, bh >> 2));
    },
    update(t, dt, reduced) {
      if (!reduced || t < 0.1) {
        for (let i = 0; i < DUST; i++) {
          const [x, y, z, p] = dseed[i], m = reduced ? 0 : 1;
          dp[i * 3] = x + Math.sin(t * 0.13 + p) * 0.6 * m; dp[i * 3 + 1] = y + Math.sin(t * 0.21 + p * 2) * 0.35 * m; dp[i * 3 + 2] = z + Math.cos(t * 0.11 + p) * 0.4 * m;
        }
        dg.attributes.position.needsUpdate = true;
      }
      if (!ready) return;
      if (sky && scene.background !== sky) scene.background = sky;
      plantU.uTime.value = t;
      plantU.uAmt.value *= Math.exp(-1.6 * dt);
      if (reduced) return;
      // chairs: a damped spin back to where they were set
      for (const c of chairs) {
        c.v += (-c.a * 6 - c.v * 1.6) * dt; c.a += c.v * dt;
        c.o.rotation.y = c.base + c.a;
      }
      // pendants: pendulums, stirred by fast pointer moves
      const wind = Math.max(0, pointerSpeed - 0.8) * 0.25;
      for (const s of swings) {
        const g = 9.8 / s.len;
        s.vx += (-g * s.ax - s.vx * 0.5 + Math.sin(t * 1.7 + s.len) * wind) * dt;
        s.vz += (-g * s.az - s.vz * 0.5 + Math.cos(t * 1.3 + s.len) * wind) * dt;
        s.ax += s.vx * dt; s.az += s.vz * dt;
        s.ax = THREE.MathUtils.clamp(s.ax, -0.3, 0.3); s.az = THREE.MathUtils.clamp(s.az, -0.3, 0.3);
        s.o.rotation.x = s.ax; s.o.rotation.z = s.az;
      }
      // lights brighten under the pointer
      for (const gl of glows) {
        gl.k += ((gl.hot ? 1 : 0) - gl.k) * (1 - Math.exp(-6 * dt));
        const c = 1 + gl.k * 0.9;
        gl.o.traverse((m) => { if (m.isMesh) m.material.color.setRGB(c, c * 0.97, c * 0.92); });
      }
      // the sign and the screens: brighter under the pointer, a flash on a click (values over 1 bloom)
      for (const d of decals) {
        d.k += ((d.hot ? 1 : 0) - d.k) * (1 - Math.exp(-6 * dt));
        d.flash = Math.max(0, d.flash - dt * 1.4);
        const b = 1 + (d.glowy ? 0.22 : 0.06) * d.k + (d.glowy ? 0.7 : 0.15) * d.flash * d.flash;
        d.m.color.copy(d.tone).multiplyScalar(b);
      }
    },
    // draw the (blurred) room to the screen; the caller then draws the sharp lion on top
    render(mainCamera, veil, blur = 1, frameX = 0.5, dt = 0.016) {
      camera.copy(mainCamera); camera.updateMatrixWorld();
      if (!ready) {
        // the stand-in photograph covers the view
        const dist = camera.position.z - photo.position.z;
        const vh = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const s = Math.max(vh * camera.aspect, vh * ASPECT) * 1.3;
        photo.scale.set(s, s, 1);
        photo.position.x = camera.position.x * 0.55 + (0.5 - frameX) * s;
        photo.position.y = camera.position.y * 0.55 + 0.6;
      }
      interact(camera, dt);
      const prevTone = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
      if (MIRROR && ready) {
        // the camera mirrored in the floor plane (y = FLOOR_Y), looking up at the room from below; only what is above the floor
        mirrorCam.copy(camera);
        mirrorCam.position.y = 2 * FLOOR_Y - camera.position.y;
        const lookAt = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).add(camera.position);
        lookAt.y = 2 * FLOOR_Y - lookAt.y;
        mirrorCam.up.set(0, 1, 0); mirrorCam.lookAt(lookAt); mirrorCam.updateMatrixWorld(); mirrorCam.updateProjectionMatrix();
        mirrorVP.multiplyMatrices(mirrorCam.projectionMatrix, mirrorCam.matrixWorldInverse);
        const clip = renderer.clippingPlanes; renderer.clippingPlanes = [floorClip];
        renderer.setRenderTarget(rtM); renderer.clear(); renderer.render(scene, mirrorCam);
        renderer.clippingPlanes = clip;
      }
      invVP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).invert();
      outMat.uniforms.mirror.value = rtM.texture; outMat.uniforms.mirrorOn.value = MIRROR && ready ? 1 : 0; outMat.uniforms.camPos.value.copy(camera.position);
      renderer.setRenderTarget(rtA); renderer.clear(); renderer.render(scene, camera);
      // bloom from the room (before the background blur, so it doesn't smear with it)
      quad.material = brightMat; brightMat.uniforms.tex.value = rtA.texture; brightMat.uniforms.texel.value.set(1 / w0, 1 / h0);
      renderer.setRenderTarget(rtG1); renderer.render(quadScene, quadCam);
      quad.material = blurMat;
      for (let pass = 0; pass < 2; pass++) {
        const gw = rtG1.width, gh = rtG1.height, sp = pass ? 1.6 : 2.6;
        blurMat.uniforms.tex.value = rtG1.texture; blurMat.uniforms.dir.value.set(sp / gw, 0);
        renderer.setRenderTarget(rtG2); renderer.render(quadScene, quadCam);
        blurMat.uniforms.tex.value = rtG2.texture; blurMat.uniforms.dir.value.set(0, sp / gh);
        renderer.setRenderTarget(rtG1); renderer.render(quadScene, quadCam);
      }
      // the defocused copy (rtC), drawn from the sharp room without touching it, so its depth stays readable
      quad.material = blurMat;
      for (let pass = 0; pass < 2; pass++) {
        const spread = pass ? 2.0 : 3.2;
        blurMat.uniforms.tex.value = pass ? rtC.texture : rtA.texture; blurMat.uniforms.dir.value.set(spread / w0, 0);
        renderer.setRenderTarget(rtB); renderer.render(quadScene, quadCam);
        blurMat.uniforms.tex.value = rtB.texture; blurMat.uniforms.dir.value.set(0, spread / h0);
        renderer.setRenderTarget(rtC); renderer.render(quadScene, quadCam);
      }
      outMat.uniforms.soft.value = rtC.texture; outMat.uniforms.depth.value = rtA.depthTexture;
      outMat.uniforms.near.value = camera.near; outMat.uniforms.far.value = camera.far;
      outMat.uniforms.focus.value = focus.dist; outMat.uniforms.dof.value = focus.amount;
      outMat.uniforms.haze.value = THREE.MathUtils.clamp(blur / 1.2, 0, 1);
      for (const r of ripples) r[2] += dt;
      while (ripples.length && ripples[0][2] > 1.6) ripples.shift();
      outMat.uniforms.rip.value.forEach((v, i) => { const r = ripples[ripples.length - 1 - i]; r ? v.set(r[0], r[1], r[2]) : v.set(0, 0, 9); });
      outMat.uniforms.cur.value.set((ndc.x + 1) / 2, (ndc.y + 1) / 2, hasPointer && !reduced ? Math.min(1, 0.55 + pointerSpeed * 0.3) : 0);
      outMat.uniforms.time.value = (outMat.uniforms.time.value + dt) % 100;
      outMat.uniforms.glow.value = rtG1.texture;
      renderer.setRenderTarget(null);
      quad.material = outMat; outMat.uniforms.tex.value = rtA.texture; outMat.uniforms.veil.value = veil;
      renderer.render(quadScene, quadCam);
      renderer.toneMapping = prevTone;
    },
  };
}
