// The studio's video wall, live: in "What we build" it switches to the skill Kai is presenting.
// Everything is drawn into one canvas that becomes the wall's texture:
//   0 AI agents       an example enquiry answered and booked by an agent (labelled as an example)
//   1 Automation      a lead workflow running on triggers, with its event log
//   2 Full-stack      the real Superhealth Hospitals walkthrough
//   3 3D on the web   the real Safe Hands Hospital walkthrough (its 3D glass-hospital hero)
//   4 Growth systems  an example pipeline dashboard (labelled as an example, no invented figures)
// Switching wipes across the wall like a real display changing input.
import * as THREE from "three";

const INK = "#0b0e13", PANEL = "#131821", LINE = "rgba(236,232,224,.09)", IVORY = "#efe9de", DIM = "rgba(239,233,222,.56)",
  FAINT = "rgba(239,233,222,.3)", ORANGE = "#f07a2a", TEAL = "#5cc7b8";
const FONT = (w, px) => `${w} ${px}px Outfit, Geist, system-ui, sans-serif`;
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

export function createWall(base, { mobile = false } = {}) {
  const W = mobile ? 1280 : 1600, H = mobile ? 1120 : 1400, U = W / 1600;   // U: scale for the 1600-wide layout
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false; tex.anisotropy = 8;
  tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;

  // the two real walkthroughs, played muted into the canvas only while the wall shows them
  const vids = ["superhealth", "safehands"].map((n) => {
    const v = document.createElement("video");
    v.src = `${base}work/${n}.mp4`; v.muted = true; v.loop = true; v.playsInline = true; v.preload = "none";
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.crossOrigin = "anonymous";
    return v;
  });
  const posters = ["superhealth-hero", "safehands-hero"].map((n) => { const i = new Image(); i.src = `${base}work/${n}.webp`; return i; });

  let cur = 0, prev = 0, wipe = 1, clock = 0, active = false, lastDraw = -1;
  const S = (x) => x * U;

  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(S(x), S(y), S(w), S(h), S(r)); };
  const text = (s, x, y, { w = 400, px = 28, c = IVORY, a = "left", max } = {}) => {
    g.font = FONT(w, S(px)); g.fillStyle = c; g.textAlign = a; g.textBaseline = "alphabetic";
    if (max) g.fillText(s, S(x), S(y), S(max)); else g.fillText(s, S(x), S(y));
  };
  const wrap = (s, x, y, maxW, px, lh, opts = {}) => {
    g.font = FONT(opts.w || 400, S(px));
    const words = s.split(" "); let line = "", yy = y, lines = 0;
    for (const wd of words) {
      const t = line ? line + " " + wd : wd;
      if (g.measureText(t).width > S(maxW) && line) { text(line, x, yy, { ...opts, px }); line = wd; yy += lh; lines++; }
      else line = t;
    }
    if (line) { text(line, x, yy, { ...opts, px }); lines++; }
    return lines;
  };

  // ---- frame shared by every screen: header with the skill, a live dot and a small honest label ----
  const chrome = (title, tag, t) => {
    g.fillStyle = INK; g.fillRect(0, 0, W, H);
    // a faint grid, like a control-room display
    g.strokeStyle = "rgba(239,233,222,.035)"; g.lineWidth = 1;
    for (let x = 0; x < 1600; x += 80) { g.beginPath(); g.moveTo(S(x), 0); g.lineTo(S(x), H); g.stroke(); }
    for (let y = 0; y < 1400; y += 80) { g.beginPath(); g.moveTo(0, S(y)); g.lineTo(W, S(y)); g.stroke(); }
    text("KINETIX AI", 80, 124, { w: 600, px: 40, c: IVORY });
    text(title, 400, 124, { w: 400, px: 40, c: DIM });
    const on = 0.55 + 0.45 * Math.sin(t * 4);
    g.fillStyle = `rgba(240,122,42,${on})`; g.beginPath(); g.arc(S(1500), S(110), S(10), 0, 7); g.fill();
    text(tag, 1474, 122, { px: 30, c: DIM, a: "right" });
    g.fillStyle = LINE; g.fillRect(S(80), S(160), S(1440), S(2));
  };

  // ---- 0: AI agent conversation ----
  const CHAT = [
    ["in", "Hi, do you automate lead follow-up for clinics?"],
    ["out", "Yes. Where do your enquiries come in today?"],
    ["in", "Our website form and WhatsApp. We miss a lot of them after hours."],
    ["out", "I can answer those at any hour, ask your questions and book calls with your team. Shall I book an Automation Audit?"],
    ["in", "Yes please, Tuesday morning works."],
  ];
  const drawAgents = (t) => {
    chrome("AI agent", "Example conversation", t);
    const T = (t % 16);
    // phone-width conversation column on the left
    rr(80, 210, 860, 1110, 28); g.fillStyle = PANEL; g.fill();
    text("Enquiry, WhatsApp", 120, 272, { w: 500, px: 34, c: IVORY });
    text("Kai is replying", 120, 314, { px: 28, c: TEAL });
    let y = 350;
    CHAT.forEach(([who, msg], i) => {
      const at = 0.6 + i * 1.55; if (T < at) return;
      const k = ease((T - at) / 0.45);
      g.font = FONT(400, S(32));
      // measure lines for the bubble
      const words = msg.split(" "); const lines = []; let line = "";
      for (const wd of words) { const tt = line ? line + " " + wd : wd; if (g.measureText(tt).width > S(600) && line) { lines.push(line); line = wd; } else line = tt; }
      lines.push(line);
      const bw = Math.min(680, Math.max(...lines.map((l) => g.measureText(l).width / U)) + 56), bh = lines.length * 42 + 36;
      const x = who === "in" ? 120 : 900 - bw;
      g.globalAlpha = k;
      rr(x, y + (1 - k) * 16, bw, bh, 18); g.fillStyle = who === "in" ? "#222a35" : ORANGE; g.fill();
      lines.forEach((l, j) => text(l, x + 28, y + (1 - k) * 16 + 52 + j * 42, { px: 32, c: who === "in" ? IVORY : "#1a0f06" }));
      g.globalAlpha = 1;
      y += bh + 22;
    });
    // typing dots before the next agent message
    const next = CHAT.findIndex((_, i) => T < 0.6 + i * 1.55);
    if (next > 0 && CHAT[next][0] === "out" && y < 1270) {
      for (let d = 0; d < 3; d++) { g.fillStyle = `rgba(239,233,222,${0.3 + 0.5 * Math.max(0, Math.sin(t * 6 - d))})`; g.beginPath(); g.arc(S(860 - d * 26), S(y + 24), S(8), 0, 7); g.fill(); }
    }
    // the outcome on the right: what happened to the lead
    const steps = [["Enquiry received", 0.6], ["Questions answered", 3.7], ["Lead qualified", 5.2], ["Passed to the team", 6.8], ["Audit call booked", 7.6]];
    text("What happened", 1000, 272, { w: 500, px: 34 });
    steps.forEach(([s, at], i) => {
      const yy = 340 + i * 150, done = T >= at, k = ease((T - at) / 0.5);
      rr(1000, yy, 520, 112, 20); g.fillStyle = done ? "rgba(240,122,42,.12)" : "rgba(239,233,222,.04)"; g.fill();
      g.strokeStyle = done ? `rgba(240,122,42,${0.25 + 0.5 * k})` : LINE; g.lineWidth = S(2); g.stroke();
      g.beginPath(); g.arc(S(1052), S(yy + 56), S(16), 0, 7); g.fillStyle = done ? ORANGE : "rgba(239,233,222,.12)"; g.fill();
      if (done) { g.strokeStyle = "#1a0f06"; g.lineWidth = S(4); g.beginPath(); g.moveTo(S(1044), S(yy + 57)); g.lineTo(S(1050), S(yy + 63)); g.lineTo(S(1061), S(yy + 49)); g.stroke(); }
      text(s, 1090, yy + 68, { px: 34, c: done ? IVORY : FAINT, max: 410 });
    });
  };

  // ---- 1: workflow running on triggers ----
  const NODES = [["Form or ad", 180, 520], ["Enrich", 470, 520], ["AI qualify", 760, 520], ["CRM", 1050, 520], ["Assign owner", 1340, 420], ["Follow-up", 1340, 620]];
  const EDGES = [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5]];
  const LOG = ["New enquiry received from the website form", "Contact details cleaned and enriched", "AI agent scored the lead: ready to talk", "Record created in the CRM with its source", "Assigned to the right owner, alert sent", "Follow-up sequence scheduled", "Weekly report updated"];
  const drawFlow = (t) => {
    chrome("Workflow automation", "Example workflow", t);
    text("Runs on triggers, not reminders", 80, 262, { w: 500, px: 56 });
    const cyc = 7, T = t % cyc;
    EDGES.forEach(([a, b], i) => {
      const A = NODES[a], B = NODES[b];
      g.strokeStyle = "rgba(239,233,222,.16)"; g.lineWidth = S(4);
      g.beginPath(); g.moveTo(S(A[1] + 100), S(A[2])); g.bezierCurveTo(S(A[1] + 170), S(A[2]), S(B[1] - 170), S(B[2]), S(B[1] - 100), S(B[2])); g.stroke();
      // a pulse travelling along the edge
      const p = (T - i * 0.9) / 0.9;
      if (p > 0 && p < 1) {
        const u = p, x0 = A[1] + 100, x1 = B[1] - 100, y0 = A[2], y1 = B[2];
        const bx = (1 - u) ** 3 * x0 + 3 * (1 - u) ** 2 * u * (x0 + 70) + 3 * (1 - u) * u * u * (x1 - 70) + u ** 3 * x1;
        const by = (1 - u) ** 3 * y0 + 3 * (1 - u) ** 2 * u * y0 + 3 * (1 - u) * u * u * y1 + u ** 3 * y1;
        const gr = g.createRadialGradient(S(bx), S(by), 0, S(bx), S(by), S(30)); gr.addColorStop(0, "rgba(240,122,42,.95)"); gr.addColorStop(1, "rgba(240,122,42,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(S(bx), S(by), S(30), 0, 7); g.fill();
      }
    });
    NODES.forEach(([n, x, y], i) => {
      const lit = Math.max(0, 1 - Math.abs(T - (i === 5 ? 4 : i) * 0.9 - 0.9) / 0.9);
      rr(x - 100, y - 52, 200, 104, 22); g.fillStyle = PANEL; g.fill();
      g.strokeStyle = `rgba(240,122,42,${0.18 + 0.7 * lit})`; g.lineWidth = S(3); g.stroke();
      text(n, x, y + 11, { w: 500, px: 30, a: "center", max: 184 });
    });
    // the event log
    rr(80, 760, 1440, 560, 24); g.fillStyle = PANEL; g.fill();
    text("Event log", 120, 824, { w: 500, px: 34 });
    const shown = Math.min(LOG.length, Math.floor(T / 0.9) + 1);
    for (let i = 0; i < shown; i++) {
      const yy = 890 + i * 62, k = i === shown - 1 ? ease((T - i * 0.9) / 0.4) : 1;
      g.globalAlpha = k;
      g.fillStyle = i === shown - 1 ? ORANGE : TEAL; g.beginPath(); g.arc(S(132), S(yy - 9), S(7), 0, 7); g.fill();
      text(LOG[i], 160, yy, { px: 32, c: i === shown - 1 ? IVORY : DIM, max: 1320 });
      g.globalAlpha = 1;
    }
  };

  // ---- 2 and 3: real work in a browser window ----
  const drawFootage = (t, i) => {
    const v = vids[i], name = i === 0 ? "Superhealth Hospitals, Bengaluru" : "Safe Hands Hospital, Gurugram";
    const what = i === 0 ? "Full-stack product" : "3D on the web";
    chrome(what, "Real project", t);
    text(name, 80, 262, { w: 500, px: 54 });
    text(i === 0 ? "Live queue board, fixed prices on a body map, family VIP pass, doctor booking" : "Interactive 3D glass-hospital hero, floor explorer, doctor booking",
      80, 318, { px: 32, c: DIM, max: 1440 });
    // browser window
    rr(80, 350, 1440, 970, 24); g.fillStyle = "#1b212b"; g.fill();
    ["#ff5f57", "#febc2e", "#28c840"].forEach((c, j) => { g.fillStyle = c; g.beginPath(); g.arc(S(124 + j * 32), S(390), S(9), 0, 7); g.fill(); });
    rr(240, 372, 760, 36, 18); g.fillStyle = "rgba(239,233,222,.07)"; g.fill();
    g.save(); rr(96, 428, 1408, 876, 14); g.clip();
    const src = v.readyState >= 2 ? v : posters[i].complete && posters[i].naturalWidth ? posters[i] : null;
    if (src) {
      const sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight;
      const sc = Math.max(S(1408) / sw, S(876) / sh), dw = sw * sc, dh = sh * sc;
      g.drawImage(src, S(96) + (S(1408) - dw) / 2, S(428), dw, dh);
    } else { g.fillStyle = "#0f1319"; g.fillRect(S(96), S(428), S(1408), S(876)); }
    g.restore();
  };

  // ---- 4: growth dashboard (shapes only, no invented figures) ----
  const drawGrowth = (t) => {
    chrome("Growth systems", "Example dashboard", t);
    text("Every enquiry tracked, first touch to won deal", 80, 262, { w: 500, px: 52, max: 1440 });
    const T = Math.min(1, (t % 12) / 3);
    // pipeline velocity line
    rr(80, 300, 900, 560, 24); g.fillStyle = PANEL; g.fill();
    text("Pipeline over time", 120, 364, { w: 500, px: 34 });
    const pts = [0.18, 0.22, 0.2, 0.3, 0.34, 0.33, 0.45, 0.5, 0.48, 0.6, 0.66, 0.72];
    g.strokeStyle = "rgba(239,233,222,.06)"; g.lineWidth = 1;
    for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(S(120), S(460 + k * 100)); g.lineTo(S(940), S(460 + k * 100)); g.stroke(); }
    const n = Math.max(2, Math.ceil(pts.length * T));
    g.beginPath();
    for (let k = 0; k < n; k++) { const x = 130 + k * (800 / (pts.length - 1)), y = 800 - pts[k] * 400; k ? g.lineTo(S(x), S(y)) : g.moveTo(S(x), S(y)); }
    g.strokeStyle = ORANGE; g.lineWidth = S(6); g.lineJoin = "round"; g.stroke();
    // stages funnel
    rr(1020, 300, 500, 560, 24); g.fillStyle = PANEL; g.fill();
    text("Stages", 1060, 364, { w: 500, px: 34 });
    ["Captured", "Qualified", "Routed", "Proposal", "Won"].forEach((s, k) => {
      const wv = [1, 0.78, 0.62, 0.44, 0.3][k] * 400 * ease(T * 1.4 - k * 0.12), yy = 410 + k * 86;
      rr(1060, yy, 420, 56, 12); g.fillStyle = "rgba(239,233,222,.05)"; g.fill();
      rr(1060, yy, Math.max(12, wv), 56, 12); g.fillStyle = k === 4 ? ORANGE : "rgba(92,199,184,.55)"; g.fill();
      text(s, 1080, yy + 39, { px: 30, c: IVORY });
    });
    // channels
    rr(80, 900, 1440, 420, 24); g.fillStyle = PANEL; g.fill();
    text("Where leads come from", 120, 964, { w: 500, px: 34 });
    ["Website", "Ads", "WhatsApp", "Referrals", "Calls"].forEach((s, k) => {
      const hv = [0.8, 0.62, 0.7, 0.4, 0.3][k] * 220 * ease(T * 1.3 - k * 0.1), x = 160 + k * 270;
      rr(x, 1250 - hv, 120, hv, 10); g.fillStyle = k === 0 ? ORANGE : "rgba(239,233,222,.22)"; g.fill();
      text(s, x + 60, 1298, { px: 30, c: DIM, a: "center" });
    });
  };

  const DRAW = [drawAgents, drawFlow, (t) => drawFootage(t, 0), (t) => drawFootage(t, 1), drawGrowth];

  const playVids = () => vids.forEach((v, i) => {
    const want = active && (cur === i + 2 || (wipe < 1 && prev === i + 2));
    if (want && v.paused) { if (v.preload !== "auto") { v.preload = "auto"; v.load(); } v.play().catch(() => {}); }
    else if (!want && !v.paused) v.pause();
  });

  return {
    texture: tex,
    // show skill i (0..4); `on` false when the section is out of view (the wall then shows its usual dashboard)
    set(i, on) {
      if (on !== active) { active = on; playVids(); }
      if (i !== cur && i >= 0 && i < DRAW.length) { prev = cur; cur = i; wipe = 0; clock = 0; playVids(); }
    },
    get active() { return active; },
    update(dt) {
      if (!active) return;
      clock += dt; wipe = Math.min(1, wipe + dt / 0.6);
      // redraw at most 30 times a second
      if (clock - lastDraw < 1 / 30 && wipe >= 1 && clock > lastDraw) return;
      lastDraw = clock;
      DRAW[cur](clock);
      if (wipe < 1) {
        // the previous input slides away behind a bright scan line, like a display switching source
        const e = ease(wipe), x = e * W;
        g.save(); g.beginPath(); g.rect(x, 0, W - x, H); g.clip(); DRAW[prev](clock + 20); g.restore();
        const gr = g.createLinearGradient(x - S(60), 0, x + S(20), 0);
        gr.addColorStop(0, "rgba(240,122,42,0)"); gr.addColorStop(0.8, "rgba(255,190,140,.85)"); gr.addColorStop(1, "rgba(255,190,140,0)");
        g.fillStyle = gr; g.fillRect(x - S(60), 0, S(80), H);
      }
      tex.needsUpdate = true;
      if (wipe >= 1) playVids();
    },
  };
}
