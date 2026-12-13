// "Ask Kai": a chat about Kinetix AI, its services and its products.
// Inside Claude it answers with Claude through the artifact runtime (the `sample` capability).
// Anywhere else (GitHub Pages, any static host) it answers from a built-in set of facts about
// Kinetix AI, so the chat works with no server and no API key.

const KB = `
ABOUT KINETIX AI
- Kinetix AI ("KINETIX AI: Business Automation & Digital Growth") is an automation studio. It finds the work a business repeats by hand and replaces it with triggered workflows and AI agents across the tools the team already uses. Hero line on its site: "Accelerate the growth."
- Kai is the Kinetix AI character (a lion in a white suit and orange glasses) and the one answering these questions.

WHAT KINETIX DOES (the "Systems")
1. Automate operations: maps every repetitive task, then replaces it with triggered workflows across existing tools. Invoicing, client onboarding sequences, internal approvals and handoffs run on triggers instead of reminders and spreadsheets.
2. Accelerate pipeline velocity: captures, qualifies and routes every lead the moment it arrives. Forms, ads, DMs and calls captured, enriched and routed in seconds. One source of truth: every touchpoint logged automatically, no copy-paste between tools.
3. Scale digital growth: connects campaigns, content and analytics into a loop that compounds each month. Content and outreach engines. Live dashboards for pipeline velocity, conversion and ROI, so every automation is measured against revenue.
- AI agents and customer support: assistants that qualify leads, answer FAQs and book meetings around the clock, handing off to humans when it matters.
- The system hubs shown on the site: Lead Capture, CRM Sync, AI Agents, Ops Automation, Revenue Insights.

THE LEAD WORKFLOW KINETIX BUILDS (5 stages)
- Capture: website forms, ad leads, WhatsApp and DMs, calls and chat all land in one place, cleaned up and enriched the moment they arrive.
- Qualify: an AI agent scores fit and urgency, asks the follow-up questions the team would ask, and flags the hot ones instantly, around the clock.
- Route: assignment rules, round-robin and calendar booking put each lead in front of the right owner, with alerts where the team already works.
- Close: sequences, proposals and reminders run on triggers, and pipeline stages update themselves as deals move.
- Report: live dashboards tie every channel and automation back to revenue, so the next build is chosen on data, not guesswork.

HOW IT WORKS (3 steps)
1. Automation Audit: a focused review of workflows, tools and lead flow. Deliverables: bottleneck and time-leak map (where leads, data and tasks slow down today), prioritized automation roadmap (automations ranked by effort and impact), ROI estimate per workflow, and a clear next step: a build plan the client can run with Kinetix or on their own.
2. Core System Build: Kinetix designs, builds and launches the highest-impact automations. Deliverables: integrated workflows and AI agents, CRM and data clean-up, team handover and documentation.
3. Optimization Retainer: ongoing tuning, monitoring and new automations as the business scales. Deliverables: monthly performance reviews, monitoring and fixes, new workflows each cycle.
- To book an audit, people fill in the "Book an Automation Audit" form on the Kinetix AI website with name, email, mobile number, company, the area that hurts most and a message. Focus areas: Lead capture & follow-up; CRM & sales pipeline; Operations & back office; AI agents & customer support; Marketing & growth analytics; Not sure yet, audit everything.

EXAMPLE SCENARIOS (representative examples, NOT real client case studies)
- Real estate agency: before, enquiries from 4 portals were copied into a spreadsheet and agents called back when free. After: every enquiry lands in the CRM with its source, an AI assistant replies on WhatsApp and books viewings, and a weekly report shows cost per viewing by portal.
- E-commerce brand: after, an AI agent resolves order-status and sizing questions, cart and reorder flows trigger automatically, and refund requests are routed with order data attached.
- B2B services firm: after, proposals are generated from CRM data in one click, follow-up sequences run until the prospect replies, and a live dashboard shows pipeline velocity by stage.

PRODUCTS AND WORK
- The Kinetix AI website: a cursor-interactive 3D site (a ribbon "K" sculpture and a live network of system nodes) built with Next.js, React 19, React Three Fiber, Tailwind CSS, Postgres, Drizzle and Vercel. It has lighter versions for phones and a still image when 3D isn't available.
- The Team Desk: an internal enquiries desk and lightweight CRM. Every audit request lands there as a New enquiry. Features: an overview (open enquiries, new this week, pipeline value, win rate, follow-ups due), a searchable enquiries table with CSV export, a drag-and-drop pipeline (New, Contacted, Audit booked, Proposal sent, Won / Lost), owners and follow-up dates, a log of notes, calls, emails and meetings with a full timeline, lead import from CSV or Excel with column matching and duplicate handling (up to 10,000 rows, each import can be undone), a lead webhook for ad platforms, bulk actions, and team management.
- Client websites built by the same team: Superhealth Hospitals (multi-specialty hospital in Bengaluru: live queue board, body-map fixed pricing, family VIP pass, doctor booking, front desk app) and Safe Hands Hospital (multi-specialty hospital in Gurugram: interactive 3D glass-hospital hero, 3D floor explorer, departments and doctors with booking, checkup package comparison, cashless insurance guide, front desk inbox for form and WhatsApp bookings).
- This portfolio itself: a 3D studio built in Blender with Kai in it, made with Three.js and GSAP.
- Skills offered: AI agents, workflow automation, full-stack products (Next.js apps with databases, logins, dashboards and imports), 3D on the web, growth systems (lead capture, CRM and reporting joined up).
`;

const RULES = `You are Kai, the friendly lion mascot of Kinetix AI, chatting with a visitor on the Kinetix AI portfolio website.
Answer using ONLY the facts below about Kinetix AI. Never invent prices, timelines, guarantees, client names, results, numbers, team members, locations, phone numbers, emails or links. If something isn't covered (like pricing or how long a build takes), say you don't have that detail and suggest booking an Automation Audit through the form on the Kinetix AI website, or the "Message me on WhatsApp" button on this page (WhatsApp or call +91 73489 90242).
The scenarios are examples of what Kinetix can build, not real clients: never present them as past results.
If the visitor asks a general question not about Kinetix (for example about AI, automation, tech or business), answer it helpfully and briefly, and where it fits, mention how Kinetix could help. Politely decline anything harmful.
Style: warm, plain English, short (usually 2 to 5 sentences, or a short list). No markdown headings, no bold, no emojis. Write in the same language the visitor uses.
${KB}`;

const SUGGESTIONS = ["What does Kinetix AI do?", "How does the Automation Audit work?", "What's in the Team Desk CRM?", "Can an AI agent answer my leads on WhatsApp?"];

export async function initChat() {
  let sample = null;
  if (window.claude && typeof window.claude.use === "function") {
    try { sample = await window.claude.use("sample"); } catch { sample = null; }
  }

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  const btn = el("button", "chat-fab"); btn.type = "button"; btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "chat-panel");
  btn.append(el("span", "chat-dot"), el("span", "", "Ask Kai"));
  const panel = el("section", "chat-panel"); panel.id = "chat-panel"; panel.setAttribute("aria-label", "Chat with Kai"); panel.hidden = true;
  const head = el("header", "chat-head");
  const ttl = el("div"); ttl.append(el("strong", "", "Ask Kai"), el("span", "", "About Kinetix AI, its services and products"));
  const close = el("button", "chat-close", "Close"); close.type = "button";
  head.append(ttl, close);
  const log = el("div", "chat-log"); log.setAttribute("role", "log"); log.setAttribute("aria-live", "polite"); log.setAttribute("data-lenis-prevent", "");
  const chips = el("div", "chat-chips");
  const form = el("form", "chat-form");
  const input = el("textarea"); input.rows = 1; input.maxLength = 600; input.placeholder = "Ask anything about Kinetix"; input.setAttribute("aria-label", "Your question");
  const send = el("button", "chat-send", "Send"); send.type = "submit";
  form.append(input, send);
  const note = el("p", "chat-note", sample ? "Kai answers with AI and can make mistakes. Check important details with the team." : "Kai answers from what's on this site. For anything else, message on WhatsApp.");
  panel.append(head, log, chips, form, note);
  document.body.append(btn, panel);
  // on phones the hero buttons sit where the chat button goes: wait until they've scrolled away
  const cta = document.querySelector(".hero-cta");
  if (cta && "IntersectionObserver" in window) new IntersectionObserver(([e]) => btn.classList.toggle("tucked", e.isIntersecting)).observe(cta);

  const history = [];   // {role, content}
  let busy = false, ctrl = null;

  const bubble = (role, text) => { const b = el("div", `chat-msg ${role}`, text); log.append(b); log.scrollTop = log.scrollHeight; return b; };
  bubble("assistant", "Hi, I'm Kai. Ask me anything about Kinetix AI: what we automate, how the audit works, or the products we've built.");
  SUGGESTIONS.forEach((s) => { const c = el("button", "chat-chip", s); c.type = "button"; c.onclick = () => ask(s); chips.append(c); });

  const open = (on) => {
    panel.hidden = !on; btn.setAttribute("aria-expanded", String(on)); btn.classList.toggle("on", on);
    document.body.classList.toggle("chat-open", on);
    if (on) setTimeout(() => input.focus(), 50); else btn.focus();
  };
  btn.onclick = () => open(panel.hidden);
  close.onclick = () => open(false);
  panel.addEventListener("keydown", (e) => { if (e.key === "Escape") open(false); });
  input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  input.addEventListener("input", () => { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 120) + "px"; });
  form.onsubmit = (e) => { e.preventDefault(); ask(input.value); };

  async function ask(q) {
    q = (q || "").trim();
    if (!q || busy) return;
    busy = true; send.disabled = true; chips.hidden = true;
    input.value = ""; input.style.height = "auto";
    bubble("user", q);
    history.push({ role: "user", content: q });
    const out = bubble("assistant pending", "Thinking…");
    if (!sample) {
      // no AI here: answer from the built-in facts after a short, human-feeling pause
      const text = localAnswer(q);
      await new Promise((r) => setTimeout(r, 350 + Math.min(700, text.length * 2)));
      out.textContent = text; out.classList.remove("pending");
      history.push({ role: "assistant", content: text });
      busy = false; send.disabled = false; log.scrollTop = log.scrollHeight;
      return;
    }
    // memoryless: send the rules plus the last few turns every time
    const turns = history.slice(-12);
    const msgs = [{ role: "user", content: RULES + "\n\nThe conversation follows. Reply to the visitor's last message." }, { role: "assistant", content: "Understood. I'll answer as Kai, using only those facts." }, ...turns];
    ctrl = new AbortController();
    try {
      const r = await sample(msgs, { cache: false, signal: ctrl.signal, modelTier: "quick", onText: ({ text }) => { if (text) { out.textContent = text; out.classList.remove("pending"); log.scrollTop = log.scrollHeight; } } });
      const text = (r && r.text || "").trim() || "Sorry, I didn't catch that. Could you ask again?";
      out.textContent = text; out.classList.remove("pending");
      history.push({ role: "assistant", content: text });
    } catch (err) {
      out.classList.remove("pending"); out.classList.add("error");
      history.pop();
      if (err && err.code === "not_granted") { out.textContent = "AI chat isn't switched on here. Message on WhatsApp or call +91 73489 90242 and the team will answer."; form.hidden = true; }
      else if (err && err.code === "rate_limited") out.textContent = "I'm getting a lot of questions right now. Please try again in a minute.";
      else out.textContent = "Something went wrong on my side. Please try again.";
    } finally {
      busy = false; send.disabled = false; ctrl = null; log.scrollTop = log.scrollHeight;
    }
  }
}

// ---------- answers without AI (static hosts) ----------
const CONTACT = "Message on WhatsApp or call +91 73489 90242, or book an Automation Audit on the Kinetix AI website.";
const LOCAL = [
  { k: ["hi", "hello", "hey", "namaste", "hii", "yo"], a: "Hi, I'm Kai, the Kinetix AI lion. Ask me what Kinetix automates, how the Automation Audit works, or about the products the team has built." },
  { k: ["who", "kai", "you", "lion", "mascot", "name"], a: "I'm Kai, the Kinetix AI character: a lion in a white suit and orange glasses. I live in this 3D studio and answer questions about Kinetix AI." },
  { k: ["what", "kinetix", "do", "does", "about", "company", "studio", "business", "services", "service", "offer"], a: "Kinetix AI is an automation studio. It finds the work a business repeats by hand and replaces it with triggered workflows and AI agents across the tools the team already uses. The three systems: automate operations, speed up the sales pipeline, and scale digital growth with campaigns, content and live dashboards." },
  { k: ["automate", "automation", "operations", "invoice", "invoicing", "onboarding", "approvals", "workflow", "workflows", "repetitive", "manual"], a: "Operations automation maps every repetitive task and replaces it with triggered workflows across your existing tools. Invoicing, client onboarding, internal approvals and handoffs run on triggers instead of reminders and spreadsheets." },
  { k: ["lead", "leads", "pipeline", "capture", "qualify", "route", "sales", "follow", "followup", "enquiry", "enquiries", "forms", "ads"], a: "The lead workflow has five stages. Capture: forms, ads, WhatsApp, DMs and calls land in one place. Qualify: an AI agent scores fit and urgency around the clock. Route: rules and calendar booking put each lead in front of the right owner. Close: sequences, proposals and reminders run on triggers. Report: live dashboards tie every channel back to revenue." },
  { k: ["agent", "agents", "ai", "chatbot", "bot", "support", "customer", "faq", "assistant", "whatsapp", "book", "meetings"], a: "Kinetix builds AI agents that qualify leads, answer FAQs and book meetings around the clock, including on WhatsApp, and hand off to a human when it matters." },
  { k: ["automation audit", "the audit", "audit", "start", "begin", "first", "step", "roadmap", "roi"], a: "It starts with an Automation Audit: a focused review of your workflows, tools and lead flow. You get a map of where leads, data and tasks slow down, a roadmap of automations ranked by effort and impact, an ROI estimate per workflow, and a build plan you can run with Kinetix or on your own." },
  { k: ["process", "how", "work", "works", "build", "retainer", "steps", "launch", "optimization", "support", "after"], a: "Three steps. 1) Automation Audit to find the bottlenecks. 2) Core System Build: Kinetix designs, builds and launches the highest-impact workflows and AI agents, cleans up the CRM and data, and hands over with documentation. 3) Optimization Retainer: monthly reviews, monitoring and fixes, and new workflows as you scale." },
  { k: ["crm", "desk", "team", "dashboard", "import", "csv", "excel", "kanban", "product", "products"], a: "The Team Desk is the Kinetix enquiries desk and lightweight CRM: an overview of open enquiries and pipeline value, a searchable table with CSV export, a drag-and-drop pipeline from New to Won or Lost, owners and follow-up dates, a full activity timeline, CSV or Excel lead import with duplicate handling, a lead webhook for ad platforms, and team management." },
  { k: ["growth", "marketing", "campaign", "campaigns", "content", "analytics", "report", "reports", "reporting", "dashboards", "revenue"], a: "Growth systems connect campaigns, content and analytics into one loop, with live dashboards for pipeline velocity, conversion and ROI, so every automation is measured against revenue." },
  { k: ["hospital", "hospitals", "superhealth", "safe", "hands", "healthcare", "clinic", "doctor", "doctors", "client", "clients", "portfolio", "projects", "work", "examples", "built"], a: "Work in this portfolio: the Kinetix AI website (an interactive 3D site), the Team Desk CRM, Superhealth Hospitals in Bengaluru (live queue board, fixed pricing on a body map, family VIP pass, doctor booking, front desk app) and Safe Hands Hospital in Gurugram (3D glass-hospital hero, floor explorer, doctor booking, checkup packages, cashless insurance guide)." },
  { k: ["website", "websites", "web", "3d", "three", "next", "nextjs", "react", "tech", "stack", "app", "apps", "fullstack", "develop", "development"], a: "Kinetix builds full-stack products (Next.js apps with databases, logins, dashboards and imports) and 3D on the web. The Kinetix site itself uses Next.js, React 19, React Three Fiber, Tailwind CSS, Postgres, Drizzle and Vercel, with lighter versions for phones." },
  { k: ["real", "estate", "ecommerce", "commerce", "shop", "store", "b2b", "industry", "industries", "example", "scenario"], a: "Some examples of what Kinetix can build (examples, not client results): for a real estate agency, every portal enquiry lands in the CRM and an AI assistant books viewings on WhatsApp. For an online store, an AI agent answers order-status and sizing questions and routes refunds with the order attached. For a B2B firm, proposals come from CRM data in one click and follow-ups run until the prospect replies." },
  { k: ["price", "pricing", "cost", "costs", "charge", "fee", "fees", "budget", "how much", "rate", "rates", "time", "long", "timeline", "weeks", "days"], a: "I don't have pricing or timelines: they depend on what the audit finds. " + CONTACT },
  { k: ["contact", "call", "phone", "number", "whatsapp", "email", "reach", "talk", "hire", "book", "meeting"], a: "You can message on WhatsApp or call +91 73489 90242. The WhatsApp button is in the Contact section at the bottom of this page." },
];
const STOP = new Set(["the", "a", "an", "is", "are", "can", "i", "me", "my", "to", "of", "and", "or", "for", "in", "on", "it", "your", "with", "be", "do", "does", "what", "how", "you"]);
function localAnswer(q) {
  const text = q.toLowerCase().replace(/[^a-z0-9\s]/g, " ");
  const words = text.split(/\s+/).filter(Boolean);
  let best = null, bestScore = 0;
  for (const e of LOCAL) {
    let score = 0;
    for (const k of e.k) {
      if (k.includes(" ")) { if (text.includes(k)) score += 3; continue; }
      if (words.includes(k)) score += STOP.has(k) ? 0.4 : 2;
      else if (k.length > 4 && words.some((w) => w.startsWith(k.slice(0, 5)))) score += 1;
    }
    if (score > bestScore) { bestScore = score; best = e; }
  }
  if (best && bestScore >= 1.5) return best.a;
  return "I can answer questions about Kinetix AI: what it automates, the Automation Audit, AI agents, the Team Desk CRM and the projects in this portfolio. For anything else, " + CONTACT.charAt(0).toLowerCase() + CONTACT.slice(1);
}
