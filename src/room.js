// The penthouse studio behind the lion: the room photograph on a surface shaped like the room
// (pillars, plants and desk close, the window wall far), so it shifts in depth as the camera
// moves, with warm dust drifting in the sunlight. It is rendered at reduced size, blurred as
// much as asked, then drawn behind the sharp scene. `veil` mixes ivory over it so the later
// sections keep a soft trace of the room.
import * as THREE from "three";

const ROOM_Z = -14;           // where the window wall sits
const ASPECT = 1344 / 756;

export function createRoom(renderer, { mobile, ivory = "#f3ede2", base = "img/" }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#d9cbb6");

  /* ---------- the room photograph on a depth-shaped surface ---------- */
  const tex = new THREE.TextureLoader().load(base + "lion/room.webp", (t) => { roomMat.uniforms.ready.value = 1; });
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const roomMat = new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, ready: { value: 0 } },
    vertexShader: `varying vec2 vUv;
      // depth of the room from the photo's layout: window wall far, pillars, plants, desk and floor near
      float nearness(vec2 uv){
        float edge = smoothstep(.28, .5, abs(uv.x - .5));          // the sides come toward the camera
        float floorN = smoothstep(.3, 0., uv.y);                     // the floor runs toward the camera
        float ceil = smoothstep(.78, 1., uv.y) * .6;                 // the arched roof overhead
        return clamp(max(max(edge, floorN), ceil), 0., 1.);
      }
      void main(){
        vUv = uv;
        vec3 p = position; p.z += nearness(uv) * 3.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: `varying vec2 vUv; uniform sampler2D map; uniform float ready;
      void main(){ vec4 c = texture2D(map, vUv); gl_FragColor = vec4(mix(vec3(.85,.8,.72), c.rgb, ready), 1.); }`,
    depthWrite: true,
  });
  const room = new THREE.Mesh(new THREE.PlaneGeometry(1, 1 / ASPECT, 96, 54), roomMat);
  room.position.z = ROOM_Z; scene.add(room);

  /* ---------- dust drifting in the sunlight ---------- */
  const DUST = mobile ? 50 : 160;
  const dp = new Float32Array(DUST * 3), dseed = [];
  for (let i = 0; i < DUST; i++) dseed.push([Math.random() * 14 - 7, Math.random() * 5 + 0.3, -2 - Math.random() * 9, Math.random() * 6.28]);
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const dc = document.createElement("canvas"); dc.width = dc.height = 32;
  { const g = dc.getContext("2d"), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, "rgba(255,236,205,1)"); r.addColorStop(1, "rgba(255,236,205,0)"); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(dc), size: 0.06, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(dust);

  /* ---------- blur and composite ---------- */
  const scale = mobile ? 0.4 : 0.55;
  const rtA = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: true });
  const rtB = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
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
  const outMat = new THREE.ShaderMaterial({
    uniforms: { tex: { value: null }, veil: { value: 0 }, ivory: { value: new THREE.Color(ivory) } },
    vertexShader: vs,
    fragmentShader: `varying vec2 vUv; uniform sampler2D tex; uniform float veil; uniform vec3 ivory;
      vec3 toSRGB(vec3 c){ c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
      void main(){
        vec3 c = toSRGB(texture2D(tex, vUv).rgb);
        float v = smoothstep(1.3, .4, length((vUv - .5) * vec2(1.2, 1.)));   // a soft lens vignette
        c *= mix(.88, 1., v);
        gl_FragColor = vec4(mix(c, ivory, veil), 1.);
      }`,
    depthTest: false, depthWrite: false,
  });
  outMat.uniforms.ivory.value.convertLinearToSRGB();   // the shader writes sRGB directly, so match the CSS ivory
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blurMat), quadScene = new THREE.Scene();
  quad.frustumCulled = false; quadScene.add(quad);

  let w0 = 0, h0 = 0;
  const camera = new THREE.PerspectiveCamera();
  const fwd = new THREE.Vector3();
  return {
    scene,
    resize(w, h) {
      const bw = Math.max(2, Math.round(w * scale)), bh = Math.max(2, Math.round(h * scale));
      if (bw === w0 && bh === h0) return; w0 = bw; h0 = bh;
      rtA.setSize(bw, bh); rtB.setSize(bw, bh);
    },
    update(t, dt, reduced) {
      if (!reduced || t < 0.1) {
        for (let i = 0; i < DUST; i++) {
          const [x, y, z, p] = dseed[i], m = reduced ? 0 : 1;
          dp[i * 3] = x + Math.sin(t * 0.13 + p) * 0.6 * m; dp[i * 3 + 1] = y + Math.sin(t * 0.21 + p * 2) * 0.35 * m; dp[i * 3 + 2] = z + Math.cos(t * 0.11 + p) * 0.4 * m;
        }
        dg.attributes.position.needsUpdate = true;
      }
    },
    // draw the (blurred) room to the screen; the caller then draws the sharp lion on top
    render(mainCamera, veil, blur = 1, frameX = 0.5) {
      camera.copy(mainCamera); camera.updateMatrixWorld();
      // keep the photograph covering the view from wherever the camera is, with room to move:
      // it follows the camera part of the way, so camera moves still show parallax
      const dist = camera.position.z - ROOM_Z;
      const vh = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const vw = vh * camera.aspect;
      const s = Math.max(vw, vh * ASPECT) * 1.3;
      room.scale.set(s, s, 1);
      // which part of the photo is centred: on narrow screens slide toward the window wall
      room.position.x = camera.position.x * 0.55 + (0.5 - frameX) * s;
      room.position.y = camera.position.y * 0.55 + 0.6;
      const prevTone = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
      renderer.setRenderTarget(rtA); renderer.clear(); renderer.render(scene, camera);
      if (blur > 0.02) {
        quad.material = blurMat;
        for (let pass = 0; pass < 2; pass++) {
          const spread = (pass ? 1.5 : 2.3) * blur;
          blurMat.uniforms.tex.value = rtA.texture; blurMat.uniforms.dir.value.set(spread / w0, 0);
          renderer.setRenderTarget(rtB); renderer.render(quadScene, quadCam);
          blurMat.uniforms.tex.value = rtB.texture; blurMat.uniforms.dir.value.set(0, spread / h0);
          renderer.setRenderTarget(rtA); renderer.render(quadScene, quadCam);
        }
      }
      renderer.setRenderTarget(null);
      quad.material = outMat; outMat.uniforms.tex.value = rtA.texture; outMat.uniforms.veil.value = veil;
      renderer.render(quadScene, quadCam);
      renderer.toneMapping = prevTone;
    },
  };
}
