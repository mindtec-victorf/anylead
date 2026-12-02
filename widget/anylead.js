const CSS = `
:host { --accent: #0A84FF; --on-accent: #fff; --cta: #25D366; --on-cta: #04210f; --fg: #fff; --muted: rgba(255,255,255,.66); --glass: rgba(20,22,28,.55);
  --line: rgba(255,255,255,.18); --field: rgba(20,22,28,.55); display: block; width: min(680px, 92vw); margin: 0 auto; font-family: inherit; color: var(--fg); text-align: left }
:host([tom="claro"]) { --fg: #2b2522; --muted: rgba(43,37,34,.62); --glass: rgba(255,255,255,.72); --line: rgba(43,37,34,.14); --field: rgba(255,255,255,.82) }
* { box-sizing: border-box }
.box { display: flex; flex-direction: column; position: relative }
.log { position: absolute; left: 0; right: 0; bottom: calc(100% - var(--form-top, 0px) + var(--grow, 0px)); height: var(--room, 0px); display: grid; align-content: end; gap: 10px;
  overflow-y: auto; opacity: 0; pointer-events: none; transition: opacity .5s ease .15s; scrollbar-width: none; padding: 28px 2px 12px; z-index: 2;
  --fade: 55%; -webkit-mask-image: linear-gradient(to bottom, transparent 0, rgba(0,0,0,.25) calc(var(--fade) * .45), #000 var(--fade)); mask-image: linear-gradient(to bottom, transparent 0, rgba(0,0,0,.25) calc(var(--fade) * .45), #000 var(--fade)) }
.log::-webkit-scrollbar { display: none } .log.reading { --fade: 28px }
.talking .log { opacity: 1; pointer-events: auto }
.msg { max-width: 84%; padding: 11px 15px; border-radius: 18px; line-height: 1.5; font-size: 14.5px; animation: rise .35s ease both; white-space: pre-wrap; overflow-wrap: anywhere }
.me { justify-self: end; background: var(--accent); color: var(--on-accent); border-bottom-right-radius: 6px }
.ai { justify-self: start; background: var(--glass); border: 1px solid var(--line); backdrop-filter: blur(14px); border-bottom-left-radius: 6px }
.tags { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 6px } .tags span { font-size: 12px; padding: 3px 9px; border-radius: 999px; background: color-mix(in srgb, var(--on-accent) 22%, transparent) }
.typing { display: inline-flex; gap: 5px } .typing i { width: 7px; height: 7px; border-radius: 50%; background: var(--muted); animation: b 1s infinite }
.typing i:nth-child(2) { animation-delay: .15s } .typing i:nth-child(3) { animation-delay: .3s }
@keyframes b { 50% { opacity: .25; transform: translateY(-3px) } } @keyframes rise { from { opacity: 0; transform: translateY(8px) } }
.askwrap { position: relative; height: var(--ask-base, 60px) }
.ask { position: absolute; left: 0; right: 0; bottom: 0; z-index: 3; display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px; padding: 7px 7px 7px 20px; border-radius: 30px;
  background: var(--field); border: 1px solid var(--line); backdrop-filter: blur(16px); transition: border-color .2s, box-shadow .2s, opacity .3s }
.ask:focus-within { border-color: var(--accent); box-shadow: 0 0 0 6px color-mix(in srgb, var(--accent) 22%, transparent) }
textarea { flex: 1; min-width: 0; background: transparent; border: 0; outline: 0; color: var(--fg); font: inherit; font-size: 15px; line-height: 1.45; padding: 11px 0; resize: none; height: 44px; max-height: 116px; overflow-y: auto; scrollbar-width: none }
textarea::placeholder { color: var(--muted) }
.send { width: 44px; height: 44px; border-radius: 50%; border: 0; background: var(--accent); color: var(--on-accent); font-size: 19px; cursor: pointer; flex: none }
.send:disabled { opacity: .4; cursor: default }
.pills { display: none; flex-wrap: wrap; gap: 6px; width: 100%; padding: 6px 0 0 } .attached .pills { display: flex }
.pill { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; padding: 6px 7px 6px 12px; border-radius: 999px; background: var(--accent); color: var(--on-accent); font-size: 12.5px; animation: rise .25s ease both }
.pill span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap }
.pill button { border: 0; background: color-mix(in srgb, var(--on-accent) 25%, transparent); color: var(--on-accent); width: 20px; height: 20px; border-radius: 50%; font-size: 12px; line-height: 20px; padding: 0; cursor: pointer; flex: none }
.chips { display: flex; flex-wrap: wrap; justify-content: center; align-content: flex-start; gap: 8px; margin-top: 12px }
.chip { font: inherit; font-size: 12.5px; color: var(--fg); background: color-mix(in srgb, var(--glass) 70%, transparent); border: 1px solid var(--line); padding: 8px 14px; border-radius: 999px; cursor: pointer; backdrop-filter: blur(10px) }
.chip:hover { border-color: var(--accent) }
.meta { margin-top: 10px; font-size: 12px; color: var(--muted); text-align: center } .err { color: #ff6b6b }
.actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px }
.btn { font: inherit; font-size: 13.5px; font-weight: 600; padding: 11px 18px; border-radius: 999px; border: 1px solid var(--line); color: var(--fg); background: color-mix(in srgb, var(--fg) 8%, transparent); cursor: pointer }
.btn.main { background: var(--cta); color: var(--on-cta); border-color: transparent }
button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px }
.closed .ask { pointer-events: none } .closed textarea::placeholder { color: var(--fg); opacity: .7 } .closed .send { opacity: .35 } .closed .chips { visibility: hidden }

:host([variacao="transcricao"]) .msg { max-width: 100%; justify-self: stretch; background: none; border: 0; backdrop-filter: none; padding: 4px 0; font-size: 15.5px }
:host([variacao="transcricao"]) .me { color: var(--muted); font-size: 14.5px; padding-top: 12px }
:host([variacao="transcricao"]) .me::before { content: "Você  "; color: var(--accent); font-weight: 600 }
:host([variacao="transcricao"]) .tags span { background: color-mix(in srgb, var(--accent) 22%, transparent); color: var(--fg) }
:host([variacao="transcricao"]) .ask { background: none; border: 0; border-bottom: 1px solid var(--line); border-radius: 0; backdrop-filter: none; padding: 4px 0; box-shadow: none }
:host([variacao="transcricao"]) .ask:focus-within { border-color: var(--accent); box-shadow: none }
:host([variacao="transcricao"]) textarea { font-size: 17px }
:host([variacao="transcricao"]) .send { background: none; border: 1px solid var(--line); color: var(--fg); width: 40px; height: 40px }
:host([variacao="transcricao"]) .chip { background: none; border: 0; text-decoration: underline; text-underline-offset: 4px; color: var(--muted); backdrop-filter: none }

:host([variacao^="comando"]) .ask { border-radius: 14px; padding: 6px 6px 6px 14px }
:host([variacao^="comando"]) .send { width: auto; height: 34px; border-radius: 8px; padding: 0 12px; font-size: 13px; background: color-mix(in srgb, var(--fg) 12%, transparent); color: var(--fg) }
:host([variacao^="comando"]) .msg { max-width: 100%; justify-self: stretch; border-radius: 10px; font-size: 14px }
:host([variacao^="comando"]) .me { background: none; color: var(--muted); padding: 4px 12px; font-size: 13px }
:host([variacao^="comando"]) .tags span { background: color-mix(in srgb, var(--accent) 22%, transparent); color: var(--fg) }
:host([variacao^="comando"]) .ai { background: color-mix(in srgb, var(--fg) 6%, transparent); border: 0; backdrop-filter: none }
:host([variacao^="comando"]) .chip { border-radius: 8px; font-size: 13px }
:host([variacao^="comando"]) .btn { border-radius: 10px }
:host([variacao="comando"]) .log { bottom: auto; top: calc(var(--form-top, 0px) + var(--form-h, 56px) + 6px); align-content: start; padding: 10px; background: var(--glass); border: 1px solid var(--line);
  border-radius: 14px; backdrop-filter: blur(16px); -webkit-mask-image: none; mask-image: none }
:host([variacao="comando-cima"]) .log { padding: 26px 10px 10px; background: var(--glass); border: 1px solid var(--line); border-bottom: 0; border-radius: 14px 14px 0 0; backdrop-filter: blur(16px) }
:host([variacao="comando-cima"]) .talking .ask { border-radius: 0 0 14px 14px }

@media (max-width: 480px) {
  .msg { font-size: 14px; line-height: 1.42; padding: 9px 12px; max-width: 92%; border-radius: 15px }
  .ask { padding: 6px 6px 6px 16px; gap: 6px }
  textarea { font-size: 16px; line-height: 1.35; padding: 10px 0; height: 42px }
  .send { width: 40px; height: 40px; font-size: 18px }
  .btn { font-size: 14.5px; padding: 13px 16px; width: 100%; text-align: center }
  .actions { flex-direction: column }
  .msg:has(.actions) { max-width: 100%; justify-self: stretch }
}
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; animation: none !important } }
`;

class AnyLead extends HTMLElement {
  /**
   * Builds the shadow DOM: the conversation (hidden until the first question), the question field with its attached
   * ready-made questions, the ready-made questions and a line about who answers.
   */
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = `<style>${CSS}</style><div class="box" part="box"><div class="log" role="log" aria-live="polite"></div>
      <div class="askwrap"><form class="ask"><div class="pills"></div><textarea rows="1" aria-label="Sua pergunta"></textarea><button class="send" aria-label="Enviar">→</button></form></div>
      <div class="chips"></div><div class="meta"><span class="who"></span> <span class="err" role="alert"></span></div></div>`;
    this.$ = (s) => this.shadowRoot.querySelector(s);
    this.state = null; this.picked = []; this.busy = false;
  }

  /**
   * The API base: the `server` attribute without a trailing slash, plus `/anylead/<site>` (the `site` attribute).
   * @returns {string} The base URL.
   */
  get api() { return `${(this.getAttribute("server") ?? "").replace(/\/+$/, "")}/anylead/${encodeURIComponent(this.getAttribute("site") ?? "")}` }

  /**
   * The localStorage key that keeps this visitor's token for this server and site.
   * @returns {string} The key.
   */
  get tokenKey() { return `anylead:${this.api}` }

  /**
   * One setting of the look: the element's attribute when present, else the site's `estilo` from the server.
   * @param {"variacao" | "tom" | "marca" | "exemplos" | "continua"} name The setting.
   * @returns {string | string[] | undefined} The value.
   */
  look(name) { return this.getAttribute(name) ?? this.state?.estilo?.[name] }

  /**
   * The placeholders the idle field rotates through: `exemplos` (an attribute split on `|`, or the site's list).
   * @returns {string[]} At least one placeholder.
   */
  get examples() {
    const e = this.look("exemplos");
    const list = (Array.isArray(e) ? e : String(e ?? "").split("|")).map((s) => s.trim()).filter(Boolean);
    return list.length ? list : ["Escreva sua pergunta"];
  }

  /**
   * Calls the API with the visitor token and keeps the token it returns.
   * @param {string} path Path under `/anylead`, e.g. `/estado`.
   * @param {object} [body] JSON body; omitted for a GET.
   * @returns {Promise<object>} The JSON answer.
   * @throws {Error} With the server's `erro` code when the status is not 2xx.
   */
  async call(path, body) {
    const headers = { "x-anylead-visitor": localStorage.getItem(this.tokenKey) ?? "" };
    if (body) headers["content-type"] = "application/json";
    const r = await fetch(this.api + path, { method: body ? "POST" : "GET", headers, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.erro ?? `http_${r.status}`);
    if (j.visitante) localStorage.setItem(this.tokenKey, j.visitante);
    return j;
  }

  /**
   * Wires the field (Enter sends, Shift+Enter breaks the line, the field grows up to four lines), rotates the
   * placeholder while idle, then loads the visitor's chat and applies the site's look (`estilo`) wherever the
   * element sets no attribute of its own (`variacao`, `tom`, `marca`, `exemplos`, `continua`; the color goes to
   * `--accent` unless the page set it): a returning visitor sees the conversation already open, and a closed one
   * sees the channel buttons.
   * @returns {Promise<void>} Done when drawn.
   */
  async connectedCallback() {
    if (this.wired) return;
    this.wired = true;
    const q = this.$("textarea"), log = this.$(".log");
    this.$(".who").textContent = this.getAttribute("marca") ?? "Respostas por IA · a conversa fica registrada";
    q.placeholder = this.examples[0];
    q.addEventListener("input", () => this.fit());
    q.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); this.$("form").requestSubmit() } });
    this.$("form").onsubmit = (e) => { e.preventDefault(); this.send() };
    log.addEventListener("scroll", () => log.classList.toggle("reading", log.scrollHeight - log.scrollTop - log.clientHeight > 40));
    let p = 0;
    setInterval(() => { if (!this.$(".box").classList.contains("talking") && !this.picked.length) q.placeholder = this.examples[p = (p + 1) % this.examples.length] }, 2600);
    this.$(".askwrap").style.setProperty("--ask-base", `${this.$(".ask").offsetHeight}px`);
    try { this.state = await this.call("/estado") } catch { this.$(".err").textContent = "O chat não carregou agora."; return }
    const e = this.state.estilo ?? {};
    for (const a of ["variacao", "tom"]) if (e[a] && !this.hasAttribute(a)) this.setAttribute(a, e[a]);
    if (e.cor && !this.style.getPropertyValue("--accent")) this.style.setProperty("--accent", e.cor);
    this.$(".who").textContent = this.look("marca") ?? "Respostas por IA · a conversa fica registrada";
    q.placeholder = this.examples[0];
    q.maxLength = this.state.max_caracteres;
    this.chips();
    this.$(".chips").style.minHeight = `${this.$(".chips").offsetHeight}px`;
    if (!this.state.historico.length) return;
    this.open();
    for (const m of this.state.historico) this.bubble(m.de === "visitante" ? "me" : "ai", m.texto, m.anexos);
    if (!this.state.aberto) this.close();
  }

  /**
   * Places the conversation without moving anything: its height is the room between the page's menu and the field
   * (up to 360 px, at least 140), or below the field for the `comando` variation; every element of the page that
   * the conversation would cover fades out in place, except the menu and images or videos wider or taller than half
   * the screen (backgrounds). Runs once.
   */
  open() {
    const box = this.$(".box");
    if (box.classList.contains("talking")) return;
    const f = this.$(".askwrap").getBoundingClientRect(), top = box.getBoundingClientRect().top;
    const below = this.getAttribute("variacao") === "comando";
    const menu = Math.max(0, ...[...document.querySelectorAll("header, nav, [role=navigation]")].map((n) => n.getBoundingClientRect()).filter((r) => r.top < 140 && r.height < 200).map((r) => r.bottom));
    const room = below ? Math.min(360, Math.max(160, innerHeight - f.bottom - 24)) : Math.min(360, Math.max(140, f.top - menu - 24));
    this.style.setProperty("--room", `${room}px`);
    this.style.setProperty("--form-top", `${f.top - top}px`);
    this.style.setProperty("--form-h", `${f.height}px`);
    const area = below ? { top: f.bottom, bottom: f.bottom + room } : { top: f.top - room, bottom: f.top };
    const mine = this.getBoundingClientRect();
    for (const el of document.body.querySelectorAll("h1, h2, h3, h4, p, a, button, img, span, li, svg, form, input")) {
      if (el.contains(this) || el.closest("any-lead, header, nav, [role=navigation]")) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || getComputedStyle(el).position === "fixed") continue;
      if (/^(IMG|svg|VIDEO)$/.test(el.tagName) && (r.width > innerWidth * .5 || r.height > innerHeight * .5)) continue;
      if (r.bottom > area.top && r.top < area.bottom && r.right > mine.left - 40 && r.left < mine.right + 40) { el.style.transition = "opacity .45s"; el.style.opacity = "0"; el.style.pointerEvents = "none" }
    }
    box.classList.add("talking");
  }

  /**
   * Fits the field to its text, from one line up to four, growing upward over the conversation, whose bottom
   * follows the field's top; a field taller than one line opens the conversation area, fading what it covers.
   */
  fit() {
    const q = this.$("textarea"), one = innerWidth <= 480 ? 42 : 44;
    q.style.height = `${one}px`; q.style.height = `${Math.min(116, q.scrollHeight)}px`;
    const grow = Math.max(0, this.$(".ask").offsetHeight - this.$(".askwrap").offsetHeight);
    this.style.setProperty("--grow", `${grow}px`);
    if (grow > 4) this.open();
  }

  /**
   * Redraws the attached ready-made questions as pills, each with a × that detaches it, the ready-made questions
   * still offered, the placeholder and the field's size.
   */
  refresh() {
    const pills = this.picked.map((f) => {
      const p = document.createElement("span"); p.className = "pill";
      const t = document.createElement("span"); t.textContent = f.pergunta;
      const x = document.createElement("button"); x.type = "button"; x.textContent = "×"; x.setAttribute("aria-label", `Tirar "${f.pergunta}"`);
      x.onclick = () => { this.picked = this.picked.filter((g) => g !== f); this.refresh() };
      p.append(t, x); return p;
    });
    this.$(".pills").replaceChildren(...pills);
    this.$("form").classList.toggle("attached", this.picked.length > 0);
    this.$("textarea").placeholder = this.picked.length ? "Quer acrescentar algum detalhe?" : this.examples[0];
    this.chips(); this.fit(); this.$("textarea").focus();
  }

  /**
   * Redraws the ready-made questions the server offers that are not attached yet; a click attaches one to the field
   * without sending it.
   */
  chips() {
    const offered = this.state?.aberto ? this.state.perguntas.filter((p) => !this.picked.some((f) => f.id === p.id)) : [];
    this.$(".chips").replaceChildren(...offered.map((f) => {
      const b = document.createElement("button"); b.className = "chip"; b.type = "button"; b.textContent = f.pergunta;
      b.onclick = () => { this.picked.push(f); this.refresh() }; return b;
    }));
  }

  /**
   * Adds a message bubble and keeps the conversation scrolled to the end. A visitor message shows its attached
   * questions as tags above the typed text; a lone attached question with no text shows as the message itself.
   * @param {"me" | "ai"} cls Who speaks.
   * @param {string} text The text.
   * @param {string[]} [tags] Attached ready-made questions.
   * @returns {HTMLDivElement} The bubble.
   */
  bubble(cls, text, tags = []) {
    const d = document.createElement("div"); d.className = `msg ${cls}`;
    if (!text && tags.length === 1) text = tags[0];
    else if (tags.length) {
      const t = document.createElement("div"); t.className = "tags";
      for (const g of tags) { const s = document.createElement("span"); s.textContent = g; t.append(s) }
      d.append(t);
    }
    if (text) d.append(document.createTextNode(text));
    const log = this.$(".log"); log.append(d); log.scrollTop = log.scrollHeight;
    return d;
  }

  /**
   * Writes `text` into `el` a few characters at a time, as a reply being typed.
   * @param {HTMLElement} el The bubble.
   * @param {string} text The reply.
   * @returns {Promise<void>} Done when the whole text is shown.
   */
  stream(el, text) {
    const log = this.$(".log");
    return new Promise((done) => { let i = 0; const t = setInterval(() => { i += 3; el.textContent = text.slice(0, i); log.scrollTop = log.scrollHeight; if (i >= text.length) { clearInterval(t); done() } }, 18) });
  }

  /**
   * Sends what is in the field with the attached ready-made questions, showing them at once with a typing
   * indicator, then types out every reply the server added; when the chat closed, the last reply carries the
   * channel buttons. On failure the question goes back to the field and the line below says why.
   * @returns {Promise<void>} Done when the replies are shown.
   */
  async send() {
    const q = this.$("textarea"), texto = q.value.trim(), picked = this.picked;
    if (this.busy || !this.state?.aberto || (!texto && !picked.length)) return;
    this.busy = true; this.$(".send").disabled = true; this.$(".err").textContent = "";
    this.open();
    const tags = picked.map((f) => f.pergunta), known = this.state.historico.length;
    const me = this.bubble("me", texto, tags);
    q.value = ""; this.picked = []; this.refresh();
    const typing = this.bubble("ai", ""); typing.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
    try {
      this.state = await this.call("/pergunta", { faq: picked.map((f) => f.id), texto });
      const replies = this.state.historico.slice(known + 1);
      for (const [i, m] of replies.entries()) await this.stream(i ? this.bubble("ai", "") : typing, m.texto);
      this.chips();
      if (!this.state.aberto) this.close();
    } catch (e) {
      me.remove(); typing.remove(); q.value = texto; this.picked = picked; this.refresh();
      this.$(".err").textContent = e.message === "pergunta_longa" ? "Pergunta longa demais." : "Não consegui responder agora. Tente de novo.";
    }
    this.busy = false; this.$(".send").disabled = !this.state?.aberto;
  }

  /**
   * Ends the chat: the channel buttons go into the last reply (the main channel highlighted), each click recorded
   * before its link opens in a new tab, and the field dims with the `continua` setting as its placeholder
   * (default: an invitation to use the buttons).
   */
  close() {
    const canais = this.state.canais, main = canais.find((c) => c.principal) ?? canais[0];
    const a = document.createElement("div"); a.className = "actions";
    for (const c of canais) {
      const b = document.createElement("button"); b.type = "button"; b.className = c === main ? "btn main" : "btn"; b.textContent = c.rotulo;
      b.onclick = () => { this.call("/clique", { canal: c.rotulo }).catch(() => {}); window.open(c.url, "_blank", "noopener") };
      a.append(b);
    }
    const log = this.$(".log"); (log.lastElementChild ?? this.bubble("ai", "")).append(a); log.scrollTop = log.scrollHeight;
    this.$(".box").classList.add("closed");
    const q = this.$("textarea"); q.disabled = true; q.value = ""; q.placeholder = this.look("continua") ?? "Continue pelos botões acima";
    this.$(".send").disabled = true;
  }
}

if (!customElements.get("any-lead")) customElements.define("any-lead", AnyLead);
