import * as THREE from "three";

// Floating 3D objects around Kai on the landing page, one for each thing Kinetix builds:
// gears (operations automation), a chat bubble (AI agents), a funnel (lead capture),
// a lightning bolt (triggered workflows) and a pipeline board (the CRM).
// They bob, lean toward the cursor, light up and show their name on hover, and play
// their own little animation on click. Positions are in Kai's own space, so they move with him.

const ss = (a, b, x) => { const u = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

export function createFloaters() {
  const group = new THREE.Group(); group.name = "floaters";

  // materials: dark ink metal, warm ivory, glowing orange (as the orb)
  const ink = new THREE.MeshStandardMaterial({ color: "#1c1e24", roughness: 0.32, metalness: 0.65 });
  const ivory = new THREE.MeshStandardMaterial({ color: "#f3ede2", roughness: 0.45, metalness: 0.05 });
  const orange = new THREE.MeshStandardMaterial({ color: "#ff7a1f", emissive: "#ff6a10", emissiveIntensity: 0.9, roughness: 0.35, metalness: 0.2 });
  const hot = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffa24a").multiplyScalar(1.4), toneMapped: false });
  const glass = new THREE.MeshStandardMaterial({ color: "#fff4e6", roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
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
    const it = { key, label, root, body, glow: g, hit, parts, place, phase: items.length * 1.7, hover: 0, kick: 0, show: 0, pos: new THREE.Vector3() };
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
  }, { d: [-1.3, 1.6, 0.1], m: [-0.78, 1.55, 0.25] });

  // chat bubble with typing dots: AI agents
  add("bubble", "AI agents", (b) => {
    const s = roundRect(0.36, 0.24, 0.1); s.moveTo(-0.08, -0.12); s.lineTo(-0.13, -0.2); s.lineTo(-0.02, -0.12);
    const shell = new THREE.Mesh(ext(s, 0.035), ivory); b.add(shell);
    const dots = [0, 1, 2].map((i) => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), orange); d.position.set(-0.08 + i * 0.08, 0.02, 0.04); b.add(d); return d; });
    return { dots };
  }, { d: [-0.95, 2.45, 0.25], m: [-0.62, 2.62, 0.3] });

  // funnel with leads dropping through: lead capture
  add("funnel", "Lead capture", (b) => {
    const pts = [[0.03, -0.17], [0.03, -0.06], [0.16, 0.1], [0.17, 0.12]].map(([x, y]) => new THREE.Vector2(x, y));
    const cone = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), glass); b.add(cone);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.01, 8, 40), orange); rim.rotation.x = Math.PI / 2; rim.position.y = 0.12; b.add(rim);
    const spout = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 8, 20), ink); spout.rotation.x = Math.PI / 2; spout.position.y = -0.17; b.add(spout);
    const leads = [0, 1, 2].map(() => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), hot); b.add(l); return l; });
    b.rotation.x = 0.35;
    return { leads };
  }, { d: [-0.95, 0.85, 0.45], m: null });

  // lightning bolt: triggered workflows
  add("bolt", "Triggered workflows", (b) => {
    const s = new THREE.Shape(); [[0.03, 0.2], [-0.09, -0.01], [-0.01, -0.01], [-0.05, -0.2], [0.1, 0.04], [0.02, 0.04], [0.07, 0.2]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
    const bolt = new THREE.Mesh(ext(s, 0.04, 0.008), orange.clone()); b.add(bolt);
    return { bolt };
  }, { d: [0.95, 2.5, 0.1], m: [0.68, 2.72, 0.2] });

  // pipeline board: the CRM (a lead card hops from New to Won)
  add("pipeline", "CRM pipeline", (b) => {
    const panel = new THREE.Mesh(ext(roundRect(0.42, 0.28, 0.04), 0.025, 0.008), ink); b.add(panel);
    const cardG = new THREE.BoxGeometry(0.1, 0.045, 0.012);
    [[3, 0], [2, 1], [1, 2]].forEach(([n, col]) => { for (let i = 0; i < n; i++) { const c = new THREE.Mesh(cardG, ivory); c.position.set(-0.13 + col * 0.13, 0.08 - i * 0.065, 0.025); b.add(c); } });
    const lead = new THREE.Mesh(cardG, orange); lead.position.set(-0.13, -0.11, 0.03); b.add(lead);
    return { lead };
  }, { d: [1.6, 2.05, -0.1], m: null });

  // the name shown on hover
  const tip = document.createElement("div"); tip.className = "float-tip"; tip.setAttribute("aria-hidden", "true"); document.body.append(tip);

  let hovered = null, narrow = false;
  const v = new THREE.Vector3();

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
    // show: 0..1 (landing page only); px, py: the eased pointer (-1..1)
    update(dt, t, { show, px, py, reduced, camera }) {
      items.forEach((it, i) => {
        const place = narrow ? it.place.m : it.place.d;
        const want = place ? ss(i * 0.12, i * 0.12 + 0.5, show) : 0;
        it.show += (want - it.show) * Math.min(1, dt * 6);
        it.root.visible = it.show > 0.01;
        if (!it.root.visible) return;
        it.hover += ((it === hovered ? 1 : 0) - it.hover) * Math.min(1, dt * 8);
        it.kick = Math.max(0, it.kick - dt * 0.8);
        const bob = reduced ? 0 : Math.sin(t * 0.9 + it.phase) * 0.05;
        // drift a little away from the cursor's side, and lift toward the viewer on hover
        it.root.position.set(place[0] - px * 0.06, place[1] + bob - py * 0.04, place[2] + it.hover * 0.12);
        const pop = it.show * (1 + it.hover * 0.14 + Math.sin(it.kick * Math.PI) * 0.12);
        it.root.scale.setScalar(Math.max(0.001, pop * (narrow ? 0.85 : 1)));
        // lean toward the cursor
        const sway = reduced ? 0 : Math.sin(t * 0.6 + it.phase) * 0.12;
        it.body.rotation.y += ((px * 0.5 + sway - 0.25 * Math.sign(place[0])) - it.body.rotation.y) * Math.min(1, dt * 3);
        it.body.rotation.z += ((-py * 0.15 + (reduced ? 0 : Math.sin(t * 0.7 + it.phase) * 0.06)) - it.body.rotation.z) * Math.min(1, dt * 3);
        it.glow.material.opacity = it.show * (0.25 + it.hover * 0.55 + it.kick * 0.4);
        const k = it.kick, p = it.parts, sp = reduced ? 0 : 1;
        // each one's own motion (faster on hover, a burst on click)
        if (it.key === "gears") { const w = (0.5 + it.hover * 1.5 + k * 8) * dt * sp; p.big.rotation.z += w; p.small.rotation.z -= w * (10 / 6); }
        if (it.key === "bubble") p.dots.forEach((d, j) => { d.position.y = 0.02 + (sp ? Math.max(0, Math.sin(t * (4 + k * 8) - j * 0.9)) * 0.03 : 0); });
        if (it.key === "funnel") p.leads.forEach((l, j) => { const u = sp ? ((t * (0.35 + it.hover * 0.4 + k) + j / 3) % 1) : 0.5; l.position.set(Math.cos(j * 2.1 + t) * 0.09 * (1 - u), 0.22 - u * 0.48, Math.sin(j * 2.1 + t) * 0.09 * (1 - u)); l.visible = u < 0.95; });
        if (it.key === "bolt") { p.bolt.material.emissiveIntensity = 0.9 + it.hover * 0.8 + (k > 0 ? Math.abs(Math.sin(k * 30)) * 2 : 0); p.bolt.rotation.y = k * Math.PI * 2; }
        if (it.key === "pipeline") { const u = sp ? ((t * (0.25 + it.hover * 0.3 + k * 2)) % 3) : 2; const col = Math.min(2, Math.floor(u)), f = ss(0, 0.35, u - col); p.lead.position.set(-0.13 + (col + (col < 2 ? f : 0)) * 0.13, -0.11, 0.03 + Math.sin(f * Math.PI) * 0.04); }
      });
      if (hovered && camera) {
        hovered.root.getWorldPosition(v); v.y += 0.24 * hovered.root.scale.x; v.project(camera);
        tip.style.transform = `translate(${((v.x + 1) / 2) * innerWidth}px, ${((1 - v.y) / 2) * innerHeight}px) translate(-50%, -100%)`;
      }
    },
  };
}
