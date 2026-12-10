// A custom cursor for mouse users (a dot, and a ring that trails it and opens over things you can use),
// and a burst on every click or tap: a ring of orange light and a few sparks. Off with reduced motion.

export function initCursor({ reduced }) {
  if (reduced) return;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // the burst, for mouse and touch alike
  const burst = (x, y) => {
    const b = document.createElement("div"); b.className = "burst"; b.style.left = x + "px"; b.style.top = y + "px";
    const ring = document.createElement("i"); ring.className = "burst-ring"; b.append(ring);
    ring.animate([{ transform: "translate(-50%,-50%) scale(.2)", opacity: 0.9 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 0 }],
      { duration: 620, easing: "cubic-bezier(.2,.7,.2,1)", fill: "forwards" });
    const n = 8;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("i"); s.className = "burst-spark"; b.append(s);
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, d = 26 + Math.random() * 22;
      s.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
                 { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(.2)`, opacity: 0 }],
        { duration: 520 + Math.random() * 200, easing: "cubic-bezier(.15,.8,.3,1)", fill: "forwards" });
    }
    document.body.append(b); setTimeout(() => b.remove(), 800);
  };
  window.addEventListener("pointerdown", (e) => { if (e.button === 0) burst(e.clientX, e.clientY); }, { passive: true });

  if (!fine) return;
  const dot = document.createElement("div"), ring = document.createElement("div");
  dot.className = "cur-dot"; ring.className = "cur-ring"; dot.setAttribute("aria-hidden", "true"); ring.setAttribute("aria-hidden", "true");
  document.body.append(ring, dot); document.body.classList.add("has-cursor");
  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, shown = false, down = false;
  const isUse = (el) => el && el.closest("a,button,[role=button],summary,label");
  const isText = (el) => el && el.closest("input,textarea,select,[contenteditable]");
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    x = e.clientX; y = e.clientY;
    if (!shown) { shown = true; rx = x; ry = y; document.body.classList.add("cur-on"); }
    const b = document.body.classList;
    ring.classList.toggle("open", !!isUse(e.target) || b.contains("kai-hover") || b.contains("float-hover") || b.contains("orb-hover"));
    document.body.classList.toggle("cur-text", !!isText(e.target));
  }, { passive: true });
  document.addEventListener("mouseleave", () => { shown = false; document.body.classList.remove("cur-on"); });
  window.addEventListener("pointerdown", () => { down = true; ring.classList.add("down"); });
  window.addEventListener("pointerup", () => { down = false; ring.classList.remove("down"); });
  const tick = () => {
    rx += (x - rx) * 0.2; ry += (y - ry) * 0.2;
    dot.style.transform = `translate(${x}px, ${y}px)`;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
