// "Ask Kai": a chat about Kinetix AI, its services and its products.
// It answers with Claude through the artifact runtime (the `sample` capability). Where that
// isn't available (the page opened outside Claude), the button never appears.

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
Answer using ONLY the facts below about Kinetix AI. Never invent prices, timelines, guarantees, client names, results, numbers, team members, locations, phone numbers, emails or links. If something isn't covered (like pricing or how long a build takes), say you don't have that detail and suggest booking an Automation Audit through the form on the Kinetix AI website, or the "Email me" button on this page.
The scenarios are examples of what Kinetix can build, not real clients: never present them as past results.
If the visitor asks a general question not about Kinetix (for example about AI, automation, tech or business), answer it helpfully and briefly, and where it fits, mention how Kinetix could help. Politely decline anything harmful.
Style: warm, plain English, short (usually 2 to 5 sentences, or a short list). No markdown headings, no bold, no emojis. Write in the same language the visitor uses.
${KB}`;

const SUGGESTIONS = ["What does Kinetix AI do?", "How does the Automation Audit work?", "What's in the Team Desk CRM?", "Can an AI agent answer my leads on WhatsApp?"];

export async function initChat() {
  if (!window.claude || typeof window.claude.use !== "function") return;
  let sample = null;
  try { sample = await window.claude.use("sample"); } catch { sample = null; }
  if (!sample) return;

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
  const note = el("p", "chat-note", "Kai answers with AI and can make mistakes. Check important details with the team.");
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
      if (err && err.code === "not_granted") { out.textContent = "Chat isn't available here. You can reach the team with the Email me button below."; form.hidden = true; }
      else if (err && err.code === "rate_limited") out.textContent = "I'm getting a lot of questions right now. Please try again in a minute.";
      else out.textContent = "Something went wrong on my side. Please try again.";
    } finally {
      busy = false; send.disabled = false; ctrl = null; log.scrollTop = log.scrollHeight;
    }
  }
}
