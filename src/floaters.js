import * as THREE from "three";

// Floating 3D objects around Kai on the landing page, one for each thing Kinetix builds:
// gears (operations automation), a chat bubble (AI agents), a funnel (lead capture),
// a lightning bolt (triggered workflows), a pipeline board (the CRM), an envelope (email automation),
// a bar chart (reports), a calendar (bookings) and a chip (the AI models).
// They drift freely around the screen, each on its own path, pushing off one another so they never
// overlap, and steering around the text, the buttons, Kai's face, his orb and the logo. Under the cursor
// they slow down, so they can be hovered and clicked. They lean toward the cursor, light up and show
// their name on hover, and play their own little animation on click.

const ss = (a, b, x) => { const u = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

export function createFloaters() {
  const group = new THREE.Group(); group.name = "floaters";

  // materials: dark ink metal, warm ivory, glowing orange (as the orb)
  // real materials, lit and reflected by the studio: gunmetal, glazed ceramic, anodised orange
  const ink = new THREE.MeshPhysicalMaterial({ color: "#2a2d33", roughness: 0.28, metalness: 0.9, clearcoat: 0.4, clearcoatRoughness: 0.2, envMapIntensity: 1.2 });
  const ivory = new THREE.MeshPhysicalMaterial({ color: "#f4efe6", roughness: 0.4, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.1 });
  const orange = new THREE.MeshPhysicalMaterial({ color: "#ff6f12", emissive: "#ff5a00", emissiveIntensity: 0.28, roughness: 0.3, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.2 });
  const hot = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffa24a").multiplyScalar(1.4), toneMapped: false });
  const glass = new THREE.MeshPhysicalMaterial({ color: "#fff6ec", roughness: 0.05, metalness: 0, clearcoat: 1, ior: 1.5, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.6 });
  const glowTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(255,170,90,0.9)"); r.addColorStop(0.4, "rgba(255,120,40,0.25)"); r.addColorStop(1, "rgba(255,120,40,0)");
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const glow = (s) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0 })); m.scale.setScalar(s); m.renderOrder = -1; return m; };
  const ext = (shape, depth, bevel = 0.012) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 18 }); g.center(); return g; };
  const roundRect = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };

  const items = [];
  const add = (key, label, build, place) => {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const g = glow(0.75); root.add(g);
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); root.add(hit);
    const parts = build(body) || {};
    group.add(root);
    const it = { key, label, root, body, glow: g, hit, parts, place, phase: items.length * 1.7, hover: 0, kick: 0, show: 0, pos: new THREE.Vector3(),
      x: 0, y: 0, vx: 0, vy: 0, seeded: false };
    hit.userData.item = it; items.push(it); return it;
  };

  // gears: operations automation
  const gearShape = (r, teeth, hole) => {
    const s = new THREE.Shape(), n = teeth * 4;
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, out = (i % 4 === 1 || i % 4 === 2) ? r : r * 0.8; const x = Math.cos(a) * out, y = Math.sin(a) * out; i ? s.lineTo(x, y) : s.moveTo(x, y); }
    const h = new THREE.Path(); h.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(h); return s;
  };
  add("gears", "Operations automation", (b) => {
    const big = new THREE.Mesh(ext(gearShape(0.15, 10, 0.045), 0.04), ink); b.add(big);
    const hub = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 24), orange); big.add(hub);
    const small = new THREE.Mesh(ext(gearShape(0.09, 6, 0.025), 0.04), orange); small.position.set(0.19, 0.11, 0.01); b.add(small);
    return { big, small };
  }, { d: true, m: true });

  // chat bubble with typing dots: AI agents
  add("bubble", "AI agents", (b) => {
    const s = roundRect(0.36, 0.24, 0.1); s.moveTo(-0.08, -0.12); s.lineTo(-0.13, -0.2); s.lineTo(-0.02, -0.12);
    const shell = new THREE.Mesh(ext(s, 0.035), ivory); b.add(shell);
    const dots = [0, 1, 2].map((i) => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), orange); d.position.set(-0.08 + i * 0.08, 0.02, 0.04); b.add(d); return d; });
    return { dots };
  }, { d: true, m: true });

  // funnel with leads dropping through: lead capture
  add("funnel", "Lead capture", (b) => {
    const pts = [[0.03, -0.17], [0.03, -0.06], [0.16, 0.1], [0.17, 0.12]].map(([x, y]) => new THREE.Vector2(x, y));
    const cone = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), glass); b.add(cone);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.01, 8, 40), orange); rim.rotation.x = Math.PI / 2; rim.position.y = 0.12; b.add(rim);
    const spout = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 8, 20), ink); spout.rotation.x = Math.PI / 2; spout.position.y = -0.17; b.add(spout);
    const leads = [0, 1, 2].map(() => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), hot); b.add(l); return l; });
    b.rotation.x = 0.35;
    return { leads };
  }, { d: true, m: false });

  // lightning bolt: triggered workflows
  add("bolt", "Triggered workflows", (b) => {
    const s = new THREE.Shape(); [[0.03, 0.2], [-0.09, -0.01], [-0.01, -0.01], [-0.05, -0.2], [0.1, 0.04], [0.02, 0.04], [0.07, 0.2]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
    const bolt = new THREE.Mesh(ext(s, 0.04, 0.008), orange.clone()); b.add(bolt);
    return { bolt };
  }, { d: true, m: true });

  // pipeline board: the CRM (a lead card hops from New to Won)
  add("pipeline", "CRM pipeline", (b) => {
    const panel = new THREE.Mesh(ext(roundRect(0.42, 0.28, 0.04), 0.025, 0.008), ink); b.add(panel);
    const cardG = new THREE.BoxGeometry(0.1, 0.045, 0.012);
    [[3, 0], [2, 1], [1, 2]].forEach(([n, col]) => { for (let i = 0; i < n; i++) { const c = new THREE.Mesh(cardG, ivory); c.position.set(-0.13 + col * 0.13, 0.08 - i * 0.065, 0.025); b.add(c); } });
    const lead = new THREE.Mesh(cardG, orange); lead.position.set(-0.13, -0.11, 0.03); b.add(lead);
    return { lead };
  }, { d: true, m: false });

  // envelope with a letter sliding out: email automation
  add("mail", "Email automation", (b) => {
    const env = new THREE.Mesh(ext(roundRect(0.34, 0.22, 0.03), 0.03, 0.008), ivory); b.add(env);
    const flapS = new THREE.Shape(); flapS.moveTo(-0.17, 0.11); flapS.lineTo(0, -0.01); flapS.lineTo(0.17, 0.11); flapS.lineTo(-0.17, 0.11);
    const flap = new THREE.Mesh(ext(flapS, 0.008, 0.004), orange); flap.position.z = 0.028; b.add(flap);
    const letter = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.006), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6 }));
    letter.position.z = -0.005; b.add(letter);
    for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.16 - i * 0.03, 0.012, 0.002), ink); l.position.set(-0.03, 0.04 - i * 0.03, 0.004); letter.add(l); }
    return { letter, flap };
  }, { d: true, m: true });

  // bar chart that grows: reports and growth
  add("chart", "Reports and growth", (b) => {
    const base = new THREE.Mesh(ext(roundRect(0.36, 0.05, 0.02), 0.06, 0.006), ink); base.position.y = -0.13; b.add(base);
    const bars = [0.1, 0.16, 0.13, 0.24].map((h, i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1, 0.055), i === 3 ? orange : ivory);
      m.position.set(-0.12 + i * 0.08, -0.105, 0); m.userData.h = h; b.add(m); return m;
    });
    const arrowS = new THREE.Shape(); arrowS.moveTo(0, 0.05); arrowS.lineTo(0.04, 0); arrowS.lineTo(-0.04, 0); arrowS.lineTo(0, 0.05);
    const arrow = new THREE.Mesh(ext(arrowS, 0.02, 0.004), orange); b.add(arrow);
    return { bars, arrow };
  }, { d: true, m: true });

  // calendar page that flips: bookings and scheduling
  add("calendar", "Bookings", (b) => {
    const back = new THREE.Mesh(ext(roundRect(0.28, 0.3, 0.035), 0.03, 0.008), ivory); b.add(back);
    const top = new THREE.Mesh(ext(roundRect(0.28, 0.08, 0.03), 0.034, 0.006), orange); top.position.set(0, 0.11, 0.004); b.add(top);
    const page = new THREE.Group(); page.position.set(0, 0.07, 0.022); b.add(page);
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.004), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.7 })); sheet.position.y = -0.09; page.add(sheet);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.003), r === 1 && c === 2 ? orange : ink); d.position.set(-0.075 + c * 0.05, -0.04 - r * 0.05, 0.003); page.add(d); }
    for (const x of [-0.07, 0.07]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.005, 8, 16), ink); ring.position.set(x, 0.15, 0.02); b.add(ring); }
    return { page };
  }, { d: true, m: false });

  // a chip with a pulsing core: the AI models underneath
  add("chip", "AI models", (b) => {
    const die = new THREE.Mesh(ext(roundRect(0.22, 0.22, 0.03), 0.04, 0.008), ink); b.add(die);
    const core = new THREE.Mesh(ext(roundRect(0.1, 0.1, 0.02), 0.02, 0.004), orange.clone()); core.position.z = 0.03; b.add(core);
    const pinG = new THREE.BoxGeometry(0.018, 0.05, 0.012);
    for (let side = 0; side < 4; side++) for (let i = 0; i < 4; i++) {
      const pin = new THREE.Mesh(pinG, ivory), a = side * Math.PI / 2, o = -0.06 + i * 0.04;
      pin.position.set(Math.cos(a) * 0.13 - Math.sin(a) * o, Math.sin(a) * 0.13 + Math.cos(a) * o, 0); pin.rotation.z = a + Math.PI / 2; b.add(pin);
    }
    return { core };
  }, { d: true, m: true });

  // the name shown on hover
  const tip = document.createElement("div"); tip.className = "float-tip"; tip.setAttribute("aria-hidden", "true"); document.body.append(tip);

  let hovered = null, narrow = false;
  const v = new THREE.Vector3(), wpos = new THREE.Vector3(), fwd = new THREE.Vector3(), gq = new THREE.Vector3();

  // what they keep off, in pixels: the hero's words and buttons, the header, the hint (read a few times a second)
  let rects = [], rectAt = -1;
  const readRects = (now) => {
    if (now - rectAt < 0.4 && now >= rectAt) return; rectAt = now; rects = [];
    document.querySelectorAll(".hero-copy > *, .hero-side > *, header.top > *, #hint").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && +getComputedStyle(el).opacity > 0.05 && r.bottom > 0 && r.top < innerHeight) rects.push(r);
    });
  };
  // how far inside a margin m around rectangle r the point (x, y) is, and which way is out
  const pushOut = (x, y, r, m) => {
    const cx = Math.max(r.left, Math.min(x, r.right)), cy = Math.max(r.top, Math.min(y, r.bottom));
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
    if (d === 0) {   // inside: leave by the nearest side
      const o = [x - r.left, r.right - x, y - r.top, r.bottom - y], i = o.indexOf(Math.min(...o));
      return { dx: [-1, 1, 0, 0][i], dy: [0, 0, -1, 1][i], p: m + o[i] };
    }
    return d < m ? { dx: dx / d, dy: dy / d, p: m - d } : null;
  };

  return {
    group,
    setNarrow(n) { narrow = n; },
    // returns the item under the ray, or null
    pick(ray) {
      const hits = ray.intersectObjects(items.filter((i) => i.root.visible && i.show > 0.5).map((i) => i.hit), false);
      return hits.length ? hits[0].object.userData.item : null;
    },
    hover(it) {
      if (it === hovered) return;
      hovered = it; document.body.classList.toggle("float-hover", !!it);
      tip.classList.toggle("on", !!it); if (it) tip.textContent = it.label;
    },
    click(it) { if (it) it.kick = 1; },
    debug: () => items.map((it) => ({ k: it.key, x: Math.round(it.x), y: Math.round(it.y), on: it.root.visible, s: +it.show.toFixed(2), seeded: it.seeded })),
    // show: 0..1 (landing page only); px, py: the eased pointer (-1..1)
    // show: 0..1 (landing page only); px, py: the eased pointer (-1..1); pointer: the cursor in pixels;
    // avoid: extra things to keep off, as circles { x, y, r, k } or rectangles { rect, k }, in pixels
    update(dt, t, { show, px, py, reduced, camera, pointer, avoid = [] }) {
      dt = Math.min(dt, 0.05);
      const W = innerWidth, H = innerHeight;
      const live = items.filter((it) => (narrow ? it.place.m : it.place.d));
      if (show > 0.01) readRects(t);
      // their size on screen (radius R), and the distance at which they float: a little in front of Kai
      const R = (narrow ? 0.042 : 0.058) * H;
      group.parent.getWorldPosition(gq); const D = Math.max(0.8, camera.position.distanceTo(gq) * 0.62);
      camera.getWorldDirection(fwd);
      const worldR = R / H * 2 * D * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      group.getWorldScale(gq); const gs = gq.x || 1;
      // start each in a free spot, spread around the screen
      if (show > 0.01) live.forEach((it) => {
        if (it.seeded) return;
        let best = null;
        for (let n = 0; n < 60; n++) {
          const x = R + 12 + Math.random() * (W - 2 * R - 24), y = R + 12 + Math.random() * (H - 2 * R - 24);
          let bad = 0;
          for (const r of rects) if (pushOut(x, y, r, R + 10)) bad += 3;
          for (const o of avoid) if (o.rect ? pushOut(x, y, o.rect, R) : Math.hypot(x - o.x, y - o.y) < o.r + R) bad += 2;
          for (const j of live) if (j.seeded && Math.hypot(x - j.x, y - j.y) < 2.6 * R) bad += 1;
          if (!best || bad < best.bad) best = { x, y, bad };
          if (bad === 0) break;
        }
        Object.assign(it, { x: best.x, y: best.y, vx: 0, vy: 0, seeded: true });
      });
      live.forEach((it) => {
        if (!it.seeded) return;
        let fx = 0, fy = 0;
        // wander: a slowly turning heading of its own
        if (!reduced) { const a = it.phase * 2.3 + t * 0.11 + Math.sin(t * 0.21 + it.phase) * 1.8; fx += Math.cos(a) * 24; fy += Math.sin(a) * 24; }
        // keep apart from each other
        for (const j of live) {
          if (j === it || !j.seeded) continue;
          const dx = it.x - j.x, dy = it.y - j.y, d = Math.hypot(dx, dy) || 1, m = 2.4 * R;
          if (d < m) { const p = (m - d) / m; fx += dx / d * p * 300; fy += dy / d * p * 300; }
        }
        // keep off the words, buttons and header, then Kai's face, the orb and the logo
        for (const r of rects) { const o = pushOut(it.x, it.y, r, R + 14); if (o) { fx += o.dx * o.p * 10; fy += o.dy * o.p * 10; } }
        for (const o of avoid) {
          const k = (o.k ?? 1) * 8;
          if (o.rect) { const q = pushOut(it.x, it.y, o.rect, R + 8); if (q) { fx += q.dx * q.p * k; fy += q.dy * q.p * k; } }
          else { const dx = it.x - o.x, dy = it.y - o.y, d = Math.hypot(dx, dy) || 1, m = o.r + R; if (d < m) { fx += dx / d * (m - d) * k; fy += dy / d * (m - d) * k; } }
        }
        // and on the screen
        const m = R + 10;
        if (it.x < m) fx += (m - it.x) * 10; if (it.x > W - m) fx -= (it.x - W + m) * 10;
        if (it.y < m) fy += (m - it.y) * 10; if (it.y > H - m) fy -= (it.y - H + m) * 10;
        it.vx += fx * dt; it.vy += fy * dt;
        // drag: more under the cursor (so it can be caught) and with reduced motion
        const near = pointer && pointer.has && Math.hypot(pointer.x - it.x, pointer.y - it.y) < R * 1.8;
        const drag = Math.exp(-(near ? 6 : reduced ? 8 : 1.1) * dt); it.vx *= drag; it.vy *= drag;
        const sp = Math.hypot(it.vx, it.vy), max = reduced ? 30 : 70;
        if (sp > max) { it.vx *= max / sp; it.vy *= max / sp; }
        it.x += it.vx * dt; it.y += it.vy * dt;
      });
      items.forEach((it, i) => {
        const on = narrow ? it.place.m : it.place.d;
        const want = on ? ss(i * 0.12, i * 0.12 + 0.5, show) : 0;
        it.show += (want - it.show) * Math.min(1, dt * 6);
        it.root.visible = it.show > 0.01 && it.seeded;
        if (!it.root.visible) return;
        it.hover += ((it === hovered ? 1 : 0) - it.hover) * Math.min(1, dt * 8);
        it.kick = Math.max(0, it.kick - dt * 0.8);
        const bob = reduced ? 0 : Math.sin(t * 0.9 + it.phase) * 0.1 * R;
        // from its spot on the screen to a point D in front of the camera, in the group's own space
        v.set(it.x / W * 2 - 1, -((it.y + bob) / H) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize();
        wpos.copy(camera.position).addScaledVector(v, D / Math.max(0.2, v.dot(fwd))).addScaledVector(fwd, -it.hover * 0.15);
        group.worldToLocal(wpos); it.root.position.copy(wpos);
        const pop = it.show * (1 + it.hover * 0.14 + Math.sin(it.kick * Math.PI) * 0.12);
        it.root.scale.setScalar(Math.max(0.001, pop * worldR / 0.2 / gs));   // about 2R across on screen
        // lean toward the cursor
        const sway = reduced ? 0 : Math.sin(t * 0.6 + it.phase) * 0.12;
        it.body.rotation.y += ((px * 0.5 + sway - 0.25 * Math.sign(it.x - W / 2)) - it.body.rotation.y) * Math.min(1, dt * 3);
        it.body.rotation.z += ((-py * 0.15 + (reduced ? 0 : Math.sin(t * 0.7 + it.phase) * 0.06)) - it.body.rotation.z) * Math.min(1, dt * 3);
        it.glow.material.opacity = it.show * (0.25 + it.hover * 0.55 + it.kick * 0.4);
        const k = it.kick, p = it.parts, sp = reduced ? 0 : 1;
        // each one's own motion (faster on hover, a burst on click)
        if (it.key === "gears") { const w = (0.5 + it.hover * 1.5 + k * 8) * dt * sp; p.big.rotation.z += w; p.small.rotation.z -= w * (10 / 6); }
        if (it.key === "bubble") p.dots.forEach((d, j) => { d.position.y = 0.02 + (sp ? Math.max(0, Math.sin(t * (4 + k * 8) - j * 0.9)) * 0.03 : 0); });
        if (it.key === "funnel") p.leads.forEach((l, j) => { const u = sp ? ((t * (0.35 + it.hover * 0.4 + k) + j / 3) % 1) : 0.5; l.position.set(Math.cos(j * 2.1 + t) * 0.09 * (1 - u), 0.22 - u * 0.48, Math.sin(j * 2.1 + t) * 0.09 * (1 - u)); l.visible = u < 0.95; });
        if (it.key === "bolt") { p.bolt.material.emissiveIntensity = 0.9 + it.hover * 0.8 + (k > 0 ? Math.abs(Math.sin(k * 30)) * 2 : 0); p.bolt.rotation.y = k * Math.PI * 2; }
        if (it.key === "mail") { const u = sp ? (Math.sin(t * (1.2 + it.hover * 1.5) + it.phase) * 0.5 + 0.5) : 0.3; p.letter.position.y = 0.02 + u * 0.06 + k * 0.12; p.flap.rotation.x = -u * 0.6 - k * 1.5; }
        if (it.key === "chart") { p.bars.forEach((m, j) => { const g = sp ? 0.75 + 0.25 * Math.sin(t * (1.4 + it.hover * 2) + j * 0.8) + k * 0.6 : 1; const h = m.userData.h * g; m.scale.y = h; m.position.y = -0.105 + h / 2; }); p.arrow.position.set(0.12, -0.105 + p.bars[3].scale.y + 0.02, 0); }
        if (it.key === "calendar") { p.page.rotation.x = sp ? -Math.max(0, Math.sin(Math.min(1, k * 1.2) * Math.PI)) * 2.6 - it.hover * 0.25 : 0; }
        if (it.key === "chip") { p.core.material.emissiveIntensity = 0.8 + (sp ? Math.sin(t * 3 + it.phase) * 0.3 : 0) + it.hover * 0.9 + k * 2.5; p.core.rotation.z = k * Math.PI; }
        if (it.key === "pipeline") { const u = sp ? ((t * (0.25 + it.hover * 0.3 + k * 2)) % 3) : 2; const col = Math.min(2, Math.floor(u)), f = ss(0, 0.35, u - col); p.lead.position.set(-0.13 + (col + (col < 2 ? f : 0)) * 0.13, -0.11, 0.03 + Math.sin(f * Math.PI) * 0.04); }
      });
      if (hovered && camera) {
        hovered.root.getWorldPosition(v); v.y += 0.24 * hovered.root.scale.x; v.project(camera);
        tip.style.transform = `translate(${((v.x + 1) / 2) * innerWidth}px, ${((1 - v.y) / 2) * innerHeight}px) translate(-50%, -100%)`;
      }
    },
  };
}
