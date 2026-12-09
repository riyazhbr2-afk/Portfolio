// A warm AI studio behind Kai: a bright room with tall sunlit windows, glass partitions,
// desks with glowing orange screens, pendant lamps, plants and drifting dust. It is rendered
// at reduced size and blurred like a shallow-focus photo, then drawn behind the sharp scene.
// `veil` mixes ivory over it so later sections keep only a faint trace of the room.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}

// a screen full of orange charts on ink, for monitors and the wall display
function screenTex(seed, w = 512, h = 300) {
  let s = seed; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return canvasTex(w, h, (g) => {
    g.fillStyle = "#14151a"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#1f2128"; g.fillRect(0, 0, w, 26);
    for (let i = 0; i < 3; i++) { g.fillStyle = ["#f07d22", "#e8dccb", "#6b6f7a"][i]; g.beginPath(); g.arc(14 + i * 16, 13, 4.5, 0, 7); g.fill(); }
    // area chart
    g.beginPath(); g.moveTo(20, h - 30);
    let y = h * 0.62;
    for (let x = 20; x <= w * 0.62; x += 18) { y = Math.max(60, Math.min(h - 40, y - 10 + rnd() * 16)); g.lineTo(x, y); }
    g.lineTo(w * 0.62, h - 30); g.closePath();
    const gr = g.createLinearGradient(0, 60, 0, h); gr.addColorStop(0, "rgba(240,125,34,.75)"); gr.addColorStop(1, "rgba(240,125,34,.05)");
    g.fillStyle = gr; g.fill();
    // bars
    for (let i = 0; i < 6; i++) { const bh = 30 + rnd() * (h - 120); g.fillStyle = i === 5 ? "#ffa24a" : "#f07d22"; g.fillRect(w * 0.68 + i * 24, h - 30 - bh, 15, bh); }
    // text lines
    g.fillStyle = "#e8dccb"; for (let i = 0; i < 4; i++) g.fillRect(20, 40 + i * 11, 60 + rnd() * 120, 4);
  });
}

export function createStudio(renderer, { mobile, ivory = "#f3ede2" }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#efe6d6");
  scene.fog = new THREE.Fog("#f1e7d6", 10, 34);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const M = {
    wall: new THREE.MeshStandardMaterial({ color: "#efe7da", roughness: 0.92 }),
    wall2: new THREE.MeshStandardMaterial({ color: "#e6dccb", roughness: 0.9 }),
    ink: new THREE.MeshStandardMaterial({ color: "#1a1b20", roughness: 0.45, metalness: 0.4 }),
    oak: new THREE.MeshStandardMaterial({ color: "#c9a57c", roughness: 0.55 }),
    orange: new THREE.MeshStandardMaterial({ color: "#e9792a", roughness: 0.6 }),
    leaf: new THREE.MeshStandardMaterial({ color: "#5d6b45", roughness: 0.8, flatShading: true }),
    leaf2: new THREE.MeshStandardMaterial({ color: "#76835a", roughness: 0.8, flatShading: true }),
    pot: new THREE.MeshStandardMaterial({ color: "#e3d6c2", roughness: 0.7 }),
    glass: new THREE.MeshPhysicalMaterial({ color: "#f6efe4", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.18, envMapIntensity: 1.4, depthWrite: false }),
    lamp: new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd9a6").multiplyScalar(3) }),
    strip: new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff1dc").multiplyScalar(2.2) }),
  };
  const add = (geo, mat, x, y, z, parent = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, r = 0) => add(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), mat, x, y, z);

  /* ---------- the room ---------- */
  const W = 11, D = -14, CEIL = 6.6;
  // polished light floor with faint planks
  const floorTex = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = "#ddcbb0"; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? -200 : 0; x < w; x += 400) {
      g.fillStyle = `hsl(33, 34%, ${72 + ((x * 7 + y * 3) % 9) - 4}%)`; g.fillRect(x + 2, y + 2, 396, 60);
    }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(5, 5); floorTex.anisotropy = 4;
  const floor = add(new THREE.PlaneGeometry(2 * W, 30), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.32, metalness: 0.05 }), 0, 0, -1);
  floor.rotation.x = -Math.PI / 2;
  const ceil = add(new THREE.PlaneGeometry(2 * W, 30), M.wall, 0, CEIL, -1); ceil.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const w = add(new THREE.PlaneGeometry(30, CEIL), M.wall2, s * W, CEIL / 2, -1); w.rotation.y = -s * Math.PI / 2; }
  // ceiling light strips
  for (const x of [-5, 0, 5]) box(0.16, 0.03, 18, M.strip, x, CEIL - 0.02, -4);

  // back wall with three tall windows looking out on a warm, hazy morning
  const WIN = [[-6.2, 3.4], [0, 4.2], [6.2, 3.4]];  // centre x, width
  const winB = 0.7, winT = 5.7;
  const backParts = [];
  let edge = -W;
  for (const [cx, ww] of WIN) { backParts.push([edge, cx - ww / 2]); edge = cx + ww / 2; }
  backParts.push([edge, W]);
  for (const [a, b] of backParts) box(b - a, CEIL, 0.3, M.wall, (a + b) / 2, CEIL / 2, D);
  for (const [cx, ww] of WIN) {
    box(ww, winB, 0.3, M.wall, cx, winB / 2, D); box(ww, CEIL - winT, 0.3, M.wall, cx, (winT + CEIL) / 2, D);
    // slim ink frames and mullions
    for (const x of [cx - ww / 2, cx + ww / 2, cx]) box(0.07, winT - winB, 0.12, M.ink, x, (winB + winT) / 2, D + 0.12);
    for (const y of [winB, winT, (winB + winT) * 0.62]) box(ww, 0.07, 0.12, M.ink, cx, y, D + 0.12);
  }
  // outside: bright warm sky, soft sun, a far line of trees and buildings
  const sky = canvasTex(1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#fff4e2"); gr.addColorStop(0.6, "#ffe0b8"); gr.addColorStop(1, "#f4c99a");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const sun = g.createRadialGradient(w * 0.72, h * 0.28, 0, w * 0.72, h * 0.28, h * 0.6);
    sun.addColorStop(0, "rgba(255,255,245,1)"); sun.addColorStop(0.2, "rgba(255,236,200,.8)"); sun.addColorStop(1, "rgba(255,220,170,0)");
    g.fillStyle = sun; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(170,150,120,.55)";
    for (let x = 0; x < w; x += 40) { const bh = 40 + ((x * 37) % 90); g.fillRect(x, h * 0.72 - bh, 34, bh + h); }
    g.fillStyle = "rgba(120,130,90,.6)";
    for (let x = -20; x < w; x += 26) { g.beginPath(); g.arc(x, h * 0.78, 22 + ((x * 13) % 18), 0, 7); g.fill(); }
  });
  const skyMat = new THREE.MeshBasicMaterial({ map: sky, fog: false });
  skyMat.color.setScalar(2.4);
  add(new THREE.PlaneGeometry(40, 16), skyMat, 2, 3.5, D - 6);

  // columns
  for (const x of [-3.2, 3.2]) box(0.55, CEIL, 0.55, M.wall, x, CEIL / 2, -9.6, 0.05);

  /* ---------- light through the windows: shafts and pools ---------- */
  const shaftTex = canvasTex(64, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,235,200,.9)"); gr.addColorStop(1, "rgba(255,235,200,0)");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const sg = g.createLinearGradient(0, 0, w, 0); sg.addColorStop(0, "rgba(0,0,0,1)"); sg.addColorStop(0.5, "rgba(0,0,0,0)"); sg.addColorStop(1, "rgba(0,0,0,1)");
    g.globalCompositeOperation = "destination-out"; g.fillStyle = sg; g.fillRect(0, 0, w, h);
  });
  const shafts = [];
  for (const [cx, ww] of WIN) for (let i = 0; i < 2; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(ww * 0.42, 11), new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.position.set(cx + (i ? ww * 0.22 : -ww * 0.22) - 0.8, 3.0, D + 4.2); m.rotation.set(-0.95, 0, 0.18); scene.add(m); shafts.push(m);
  }
  const poolTex = canvasTex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, "rgba(255,236,205,.9)"); gr.addColorStop(1, "rgba(255,236,205,0)");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  for (const [cx, ww] of WIN) {
    const p = add(new THREE.PlaneGeometry(ww * 1.3, 7), new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }), cx - 1.2, 0.01, D + 5.5);
    p.rotation.x = -Math.PI / 2; p.rotation.z = 0.18;
  }

  /* ---------- furniture ---------- */
  // left: glass partition with a desk of monitors behind it
  for (let i = 0; i < 4; i++) {
    const z = -3.8 - i * 2.2;
    box(0.06, CEIL - 0.6, 0.06, M.ink, -5.6, (CEIL - 0.6) / 2, z);
    if (i < 3) { const g = add(new THREE.PlaneGeometry(2.2, CEIL - 0.6), M.glass, -5.6, (CEIL - 0.6) / 2, z - 1.1); g.rotation.y = Math.PI / 2; }
  }
  box(0.06, 0.06, 6.6, M.ink, -5.6, CEIL - 0.6, -7.1);
  box(1.6, 0.06, 5.2, M.oak, -8.4, 1.05, -7.4, 0.02);
  for (const z of [-5.3, -9.5]) box(0.06, 1.0, 0.9, M.ink, -8.4, 0.52, z);
  const screens = [];
  for (let i = 0; i < 3; i++) {
    const mon = new THREE.Group(); mon.position.set(-8.7, 1.08, -5.6 - i * 1.6); mon.rotation.y = Math.PI / 2 - 0.15; scene.add(mon);
    const b = new THREE.Mesh(new RoundedBoxGeometry(1.3, 0.78, 0.05, 2, 0.02), M.ink); b.position.y = 0.6; mon.add(b);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.7), new THREE.MeshBasicMaterial({ map: screenTex(11 + i * 7), fog: true }));
    scr.material.color.setScalar(1.6); scr.position.set(0, 0.6, 0.03); mon.add(scr); screens.push(scr);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.05), M.ink); st.position.y = 0.17; mon.add(st);
  }

  // right: oak table with two monitors, pendant lamps above, a big wall display
  box(3.6, 0.07, 1.5, M.oak, 5.3, 0.95, -6.2, 0.02);
  for (const [x, z] of [[3.7, -5.6], [6.9, -5.6], [3.7, -6.8], [6.9, -6.8]]) box(0.06, 0.95, 0.06, M.ink, x, 0.47, z);
  for (let i = 0; i < 2; i++) {
    const mon = new THREE.Group(); mon.position.set(4.6 + i * 1.5, 0.98, -6.6); mon.rotation.y = i ? -0.25 : 0.2; scene.add(mon);
    const b = new THREE.Mesh(new RoundedBoxGeometry(1.15, 0.7, 0.05, 2, 0.02), M.ink); b.position.y = 0.55; mon.add(b);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.63), new THREE.MeshBasicMaterial({ map: screenTex(3 + i * 5) }));
    scr.material.color.setScalar(1.6); scr.position.set(0, 0.55, 0.03); mon.add(scr); screens.push(scr);
  }
  const lamps = [];
  for (const x of [4.3, 6.3]) {
    box(0.015, 2.6, 0.015, M.ink, x, CEIL - 1.3, -6.2);
    const shade = add(new THREE.CylinderGeometry(0.18, 0.42, 0.38, 32, 1, true), M.ink, x, CEIL - 2.75, -6.2); shade.material = M.ink;
    const bulb = add(new THREE.SphereGeometry(0.13, 16, 12), M.lamp, x, CEIL - 2.9, -6.2); lamps.push(bulb);
    const pl = new THREE.PointLight("#ffc98a", 9, 6, 2); pl.position.set(x, CEIL - 3.05, -6.2); scene.add(pl);
  }
  const wallScreen = new THREE.Group(); wallScreen.position.set(W - 0.05, 3.1, -9); wallScreen.rotation.y = -Math.PI / 2; scene.add(wallScreen);
  wallScreen.add(new THREE.Mesh(new RoundedBoxGeometry(4.2, 2.4, 0.08, 2, 0.03), M.ink));
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 2.25), new THREE.MeshBasicMaterial({ map: screenTex(29, 1024, 576) }));
  ws.material.color.setScalar(1.5); ws.position.z = 0.05; wallScreen.add(ws); screens.push(ws);

  // lounge corner: an orange sofa and a low table
  box(2.6, 0.45, 0.95, M.orange, -2.6, 0.33, -11.6, 0.18);
  box(2.6, 0.8, 0.28, M.orange, -2.6, 0.62, -12.0, 0.12);
  box(1.2, 0.05, 0.7, M.oak, -2.6, 0.38, -10.4, 0.02);
  // shelves on the right wall
  for (let i = 0; i < 3; i++) box(0.35, 0.05, 2.4, M.oak, W - 0.2, 1.6 + i * 0.75, -12, 0.01);
  for (let i = 0; i < 7; i++) box(0.22, 0.28 + (i % 3) * 0.08, 0.16, i % 3 ? M.pot : M.orange, W - 0.25, 1.78 + Math.floor(i / 3) * 0.75, -12.9 + (i % 3) * 0.7);

  // plants in tall pots
  const plant = (x, z, s = 1) => {
    add(new THREE.CylinderGeometry(0.32 * s, 0.25 * s, 0.75 * s, 24), M.pot, x, 0.37 * s, z);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, r = 0.18 + (i % 3) * 0.14;
      const l = add(new THREE.IcosahedronGeometry((0.32 + (i % 2) * 0.1) * s, 0), i % 2 ? M.leaf : M.leaf2, x + Math.cos(a) * r * s, (1.0 + (i % 4) * 0.35) * s, z + Math.sin(a) * r * s);
      l.scale.set(1, 1.4, 0.8); l.rotation.set(a, a * 0.5, 0);
    }
  };
  plant(-9.6, -12.6, 1.4); plant(9.3, -10.2, 1.2); plant(-6.6, -2.5, 1.1); plant(1.9, -12.8, 0.9);

  /* ---------- light ---------- */
  scene.add(new THREE.HemisphereLight("#fff4e4", "#c9b59a", 1.25));
  const sun = new THREE.DirectionalLight("#ffe2bb", 1.6); sun.position.set(-3, 8, -10); sun.target.position.set(2, 0, 2); scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight("#fff7ee", 0.7); fill.position.set(2, 4, 8); scene.add(fill);

  /* ---------- dust drifting in the sunlight ---------- */
  const DUST = mobile ? 160 : 320;
  const dp = new Float32Array(DUST * 3), dseed = [];
  for (let i = 0; i < DUST; i++) { dseed.push([Math.random() * 14 - 7, Math.random() * 5 + 0.5, -4 - Math.random() * 9, Math.random() * 6.28]); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const dot = canvasTex(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, "rgba(255,240,215,1)"); r.addColorStop(1, "rgba(255,240,215,0)"); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
  scene.add(new THREE.Points(dg, new THREE.PointsMaterial({ map: dot, size: 0.07, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })));

  /* ---------- blur and composite ---------- */
  const scale = mobile ? 0.35 : 0.5;
  const rtOpts = { type: THREE.HalfFloatType, depthBuffer: true };
  const rtA = new THREE.WebGLRenderTarget(4, 4, rtOpts), rtB = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  rtA.samples = mobile ? 0 : 4;
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadGeo = new THREE.PlaneGeometry(2, 2);
  const blurMat = new THREE.ShaderMaterial({
    uniforms: { tex: { value: null }, dir: { value: new THREE.Vector2() } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: `varying vec2 vUv; uniform sampler2D tex; uniform vec2 dir;
      void main(){
        float w[7]; w[0]=.1964; w[1]=.1748; w[2]=.1210; w[3]=.0656; w[4]=.0278; w[5]=.0092; w[6]=.0024;
        vec3 c = texture2D(tex, vUv).rgb * w[0];
        for (int i = 1; i < 7; i++) { c += texture2D(tex, vUv + dir * float(i)).rgb * w[i]; c += texture2D(tex, vUv - dir * float(i)).rgb * w[i]; }
        gl_FragColor = vec4(c, 1.);
      }`,
    depthTest: false, depthWrite: false,
  });
  const outMat = new THREE.ShaderMaterial({
    uniforms: { tex: { value: null }, veil: { value: 0 }, ivory: { value: new THREE.Color(ivory) }, exposure: { value: 1.0 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: `varying vec2 vUv; uniform sampler2D tex; uniform float veil; uniform vec3 ivory; uniform float exposure;
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
      vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
      void main(){
        vec3 c = toSRGB(aces(texture2D(tex, vUv).rgb * exposure));
        // a soft warm vignette, like a lens
        float v = smoothstep(1.25, .35, length((vUv - .5) * vec2(1.25, 1.)));
        c *= mix(.86, 1., v);
        gl_FragColor = vec4(mix(c, ivory, veil), 1.);
      }`,
    depthTest: false, depthWrite: false,
  });
  outMat.uniforms.ivory.value.convertLinearToSRGB(); // the shader writes sRGB directly, so match the CSS ivory
  const quad = new THREE.Mesh(quadGeo, blurMat), quadScene = new THREE.Scene(); quadScene.add(quad);
  quad.frustumCulled = false;

  let w0 = 0, h0 = 0;
  const camera = new THREE.PerspectiveCamera();
  return {
    scene, screens,
    resize(w, h) {
      const bw = Math.max(2, Math.round(w * scale)), bh = Math.max(2, Math.round(h * scale));
      if (bw === w0 && bh === h0) return; w0 = bw; h0 = bh;
      rtA.setSize(bw, bh); rtB.setSize(bw, bh);
    },
    update(t, dt, reduced) {
      if (!reduced) {
        for (let i = 0; i < DUST; i++) {
          const [x, y, z, p] = dseed[i];
          dp[i * 3] = x + Math.sin(t * 0.13 + p) * 0.6; dp[i * 3 + 1] = y + Math.sin(t * 0.21 + p * 2) * 0.35; dp[i * 3 + 2] = z + Math.cos(t * 0.11 + p) * 0.4;
        }
        dg.attributes.position.needsUpdate = true;
        shafts.forEach((s, i) => (s.material.opacity = 0.14 + Math.sin(t * 0.3 + i) * 0.025));
      } else if (t < 0.1) {
        for (let i = 0; i < DUST; i++) dp.set(dseed[i].slice(0, 3), i * 3);
        dg.attributes.position.needsUpdate = true;
      }
    },
    // render the blurred room to the screen; the caller then draws the sharp scene on top
    render(mainCamera, veil, blur = 1) {
      camera.copy(mainCamera); camera.updateMatrixWorld();
      const prevTone = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
      renderer.setRenderTarget(rtA); renderer.clear(); renderer.render(scene, camera);
      quad.material = blurMat;
      for (let pass = 0; pass < 2; pass++) {
        const spread = (pass ? 1.6 : 2.4) * blur;
        blurMat.uniforms.tex.value = rtA.texture; blurMat.uniforms.dir.value.set(spread / w0, 0);
        renderer.setRenderTarget(rtB); renderer.render(quadScene, quadCam);
        blurMat.uniforms.tex.value = rtB.texture; blurMat.uniforms.dir.value.set(0, spread / h0);
        renderer.setRenderTarget(rtA); renderer.render(quadScene, quadCam);
      }
      renderer.setRenderTarget(null);
      quad.material = outMat; outMat.uniforms.tex.value = rtA.texture; outMat.uniforms.veil.value = veil;
      renderer.render(quadScene, quadCam);
      renderer.toneMapping = prevTone;
    },
  };
}
