import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

import { bestMatch, cors, handle, similarity, worstCost } from "../src/core.js";
import { d1Like, sqlStore } from "../src/store.js";

const config = {
  produto: "Handoff", tom: "direto", sobre: "Handoff liga chats do Claude de pessoas diferentes.",
  orcamento_por_visitante_usd: 0.10, reserva_fechamento: 0.2, orcamento_por_ip_dia_usd: 1,
  modelo: "openai/gpt-6.2-astra", modelo_vetor: "openai/text-embedding-3-small", similaridade: 0.85,
  preco_por_token: { entrada: 0.000008, saida: 0.00004 }, preco_vetor_por_token: 0.00000002,
  resposta_max_caracteres: 400, pergunta_max_caracteres: 300, perguntas_prontas: 2,
  canais: [{ rotulo: "Falar no WhatsApp", url: "https://wa.me/1", principal: true }, { rotulo: "Formulário", url: "https://f" }],
  fechamento_padrao: "Para continuar, fale com a gente pelo WhatsApp.", dominios: ["site.com"],
};
const faq = [
  { id: "instalar", pergunta: "Como instalo?", resposta: "Rode o convite do seu relay.", vetor: [1, 0, 0] },
  { id: "preco", pergunta: "Quanto custa?", resposta: "É grátis.", vetor: [0, 1, 0] },
  { id: "dados", pergunta: "Vocês leem minhas mensagens?", resposta: "Não: tudo vai cifrado.", vetor: [0, 0.6, 0.8] },
];

/**
 * A fake OpenRouter: embeddings map "instal" to the install item and anything else off the FAQ; a chat answers
 * `reply` (the closing prompt gets "Fale no WhatsApp."), billing `cost` per call; every call is counted.
 * @param {{ reply?: string, cost?: number }} [o] Reply text and cost per chat call.
 * @returns {{ fetch: typeof fetch, calls: { chat: number, embed: number } }} The fake and its counters.
 */
function openrouter(o = {}) {
  const calls = { chat: 0, embed: 0 };
  const fetch = async (url, init) => {
    const body = JSON.parse(init.body);
    if (url.endsWith("/embeddings")) {
      calls.embed++;
      const v = /instal/i.test(body.input[0]) ? [0.99, 0.1, 0] : [0, 0, -1];
      return Response.json({ data: [{ index: 0, embedding: v }], usage: { prompt_tokens: 5 } });
    }
    calls.chat++;
    const closing = body.messages[0].content.includes("última mensagem");
    return Response.json({ choices: [{ message: { content: closing ? "Fale no WhatsApp." : (o.reply ?? "Resposta da IA.") } }], usage: { cost: o.cost ?? 0.01 } });
  };
  return { fetch, calls };
}

/**
 * An AnyLead client over a fresh in-memory database: `ask` posts a question with the visitor token kept between
 * calls, `state` reads the chat, `deps` is what `handle` got.
 * @param {{ reply?: string, cost?: number }} [o] Fake OpenRouter behaviour.
 * @param {string} [ip] The address the requests come from.
 * @returns {object} The client.
 */
function client(o, ip = "1.1.1.1") {
  const db = d1Like(new DatabaseSync(":memory:"), readFileSync(new URL("../src/schema.sql", import.meta.url), "utf8"));
  const or = openrouter(o);
  const deps = { config, faq, store: sqlStore(db, () => 1), secret: "s3cret", key: "k", fetch: or.fetch, now: () => Date.UTC(2026, 11, 2) };
  let token = "";
  const call = async (method, path, body, from = ip) => {
    const r = await handle(new Request(`http://x/anylead${path}`, { method, headers: { "x-anylead-visitor": token, "content-type": "application/json", "x-forwarded-for": from }, body: body && JSON.stringify(body) }), deps);
    const j = await r.json();
    if (j.visitante) token = j.visitante;
    return { status: r.status, ...j };
  };
  return { deps, calls: or.calls, ask: (b, from) => call("POST", "/pergunta", b, from), state: () => call("GET", "/estado"), call, setToken: (t) => { token = t } };
}

test("a ready-made question is answered from the FAQ without any AI call", async () => {
  const c = client();
  const s = await c.state();
  assert.deepEqual(s.perguntas.map((p) => p.id), ["instalar", "preco"]);
  const r = await c.ask({ faq: "preco" });
  assert.equal(r.resposta, "É grátis.");
  assert.deepEqual(r.perguntas.map((p) => p.id), ["instalar", "dados"], "the asked one leaves, the next one comes in");
  assert.deepEqual(c.calls, { chat: 0, embed: 0 });
});

test("several ready-made questions attached together are answered one after the other, still without AI", async () => {
  const c = client();
  const r = await c.ask({ faq: ["instalar", "preco"] });
  assert.equal(r.resposta, "Rode o convite do seu relay.\n\nÉ grátis.");
  assert.deepEqual(r.historico[0], { de: "visitante", texto: "", anexos: ["Como instalo?", "Quanto custa?"] });
  assert.deepEqual(r.perguntas.map((p) => p.id), ["dados"]);
  assert.deepEqual(c.calls, { chat: 0, embed: 0 });
});

test("attached questions with typed text go to the AI as context of the typed question", async () => {
  const c = client();
  let seen = "", matched = null;
  const fetch = c.deps.fetch;
  c.deps.fetch = async (url, init) => {
    if (url.endsWith("/chat/completions")) seen = JSON.parse(init.body).messages.at(-1).content;
    if (url.endsWith("/embeddings")) matched = JSON.parse(init.body).input;
    return fetch(url, init);
  };
  const r = await c.ask({ faq: ["preco"], texto: "e para empresa?" });
  assert.equal(r.resposta, "Resposta da IA.");
  assert.equal(seen, "Quanto custa?\ne para empresa?");
  assert.deepEqual(matched, ["e para empresa?"], "the FAQ match uses only what was typed, not the attached question");
  assert.deepEqual(r.perguntas.map((p) => p.id), ["instalar", "dados"]);
});

test("a typed question close to the FAQ is answered from it, paying only the embedding", async () => {
  const c = client();
  const r = await c.ask({ texto: "como faço pra instalar?" });
  assert.equal(r.resposta, "Rode o convite do seu relay.");
  assert.deepEqual(c.calls, { chat: 0, embed: 1 });
});

test("the AI answers until the budget cannot pay another reply, then the chat closes with a contextual message", async () => {
  const c = client({ cost: 0.04 });
  const first = await c.ask({ texto: "funciona no Mac?" });
  assert.equal(first.resposta, "Resposta da IA.");
  assert.equal(first.aberto, true);
  const second = await c.ask({ texto: "e no Linux?" });
  assert.equal(second.aberto, false, "after the second reply nothing is left but the reserve");
  assert.equal(second.resposta, "Fale no WhatsApp.");
  assert.deepEqual(second.historico.map((m) => m.de), ["visitante", "assistente", "visitante", "assistente", "assistente"]);
  assert.equal(second.canais[0].rotulo, "Falar no WhatsApp");
  assert.deepEqual(second.perguntas, []);
  const later = await c.state();
  assert.equal(later.aberto, false);
  assert.equal(later.historico.length, 5, "a returning visitor sees only the history");
  const after = await c.ask({ texto: "mais uma?" });
  assert.equal(after.aberto, false);
  assert.equal(c.calls.chat, 3, "no AI call once closed");
});

test("an answer outside the base closes the chat instead of guessing", async () => {
  const c = client({ reply: "##FECHAR##" });
  const r = await c.ask({ texto: "vocês têm desconto para ONG?" });
  assert.equal(r.aberto, false);
  assert.equal(r.resposta, "Fale no WhatsApp.");
  assert.ok(!r.historico.some((m) => m.texto.includes("##FECHAR##")));
});

test("the closing message falls back to the configured text when the AI fails", async () => {
  const c = client({ cost: 0.09 });
  c.deps.fetch = async (url) => url.endsWith("/embeddings") ? Response.json({ data: [{ index: 0, embedding: [0, 0, -1] }], usage: { prompt_tokens: 1 } }) : new Response("down", { status: 503 });
  const r = await c.ask({ texto: "oi?" });
  assert.equal(r.aberto, false);
  assert.equal(r.resposta, config.fechamento_padrao);
});

test("one address cannot spend past its daily cap across new visitors", async () => {
  const c = client({ cost: 0.04 });
  for (let i = 0; i < 30; i++) { c.setToken(""); await c.ask({ texto: `pergunta ${i}?` }) }
  c.setToken("");
  const r = await c.ask({ texto: "mais uma?" });
  assert.equal(r.aberto, false);
  c.setToken("");
  const other = await c.ask({ texto: "oi?" }, "2.2.2.2");
  assert.equal(other.aberto, true, "another address still gets answers");
});

test("a forged token starts a new visitor", async () => {
  const c = client();
  await c.ask({ faq: "preco" });
  c.setToken("abc.forged");
  const s = await c.state();
  assert.equal(s.historico.length, 0);
  assert.notEqual(s.visitante, "abc.forged");
});

test("forgetting deletes the conversation", async () => {
  const c = client();
  await c.ask({ faq: "preco" });
  await c.call("POST", "/esquecer", {});
  assert.equal((await c.state()).historico.length, 0);
});

test("a question past the length limit is refused", async () => {
  const c = client();
  assert.equal((await c.ask({ texto: "x".repeat(301) })).status, 400);
});

test("only the site's domains get CORS headers", () => {
  assert.equal(cors(["site.com"], "https://site.com")["access-control-allow-origin"], "https://site.com");
  assert.equal(cors(["site.com"], "http://site.com:3000")["access-control-allow-origin"], "http://site.com:3000");
  assert.deepEqual(cors(["site.com"], "https://evil.com"), {});
  assert.deepEqual(cors(["site.com"], null), {});
});

test("the FAQ match and the worst-case cost", () => {
  assert.equal(similarity([1, 0], [0, 1]), 0);
  assert.equal(bestMatch(faq, [0, 0, -1], 0.85), null);
  assert.equal(bestMatch(faq, [0, 0.6, 0.8], 0.85).id, "dados");
  assert.equal(worstCost({ entrada: 1, saida: 10 }, 40, 2), 30);
});
