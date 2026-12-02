import assert from "node:assert/strict";
import { test } from "node:test";

import { DEFAULTS, fillVectors, loadSite } from "../src/site.js";

test("the site file goes over the defaults and every FAQ item gets a unique id", () => {
  const s = loadSite({ produto: "X", canais: [{ rotulo: "Zap", url: "https://wa.me/1" }], faq: [
    { pergunta: "Quanto custa?", resposta: "a" }, { pergunta: "Quanto custa?", resposta: "b" }, { id: "meu", pergunta: "Oi", resposta: "c" },
  ] });
  assert.equal(s.config.produto, "X");
  assert.equal(s.config.modelo, DEFAULTS.modelo);
  assert.equal(s.config.faq, undefined);
  assert.deepEqual(s.faq.map((f) => f.id), ["quanto-custa", "quanto-custa-2", "meu"]);
});

test("vectors are made once for the items that lack them, and a failed call leaves them out", async () => {
  const s = loadSite({ faq: [{ pergunta: "a", resposta: "1", vetor: [1] }, { pergunta: "b", resposta: "2" }] });
  assert.equal(await fillVectors(s, { key: "k", fetch: async () => new Response("no", { status: 500 }) }), false);
  assert.equal(s.faq[1].vetor, undefined);
  const asked = [];
  const ok = async (url, init) => { asked.push(JSON.parse(init.body).input); return Response.json({ data: [{ index: 0, embedding: [0, 1] }], usage: { prompt_tokens: 1 } }) };
  assert.equal(await fillVectors(s, { key: "k", fetch: ok }), true);
  assert.deepEqual(asked, [["b"]]);
  assert.deepEqual(s.faq[1].vetor, [0, 1]);
  assert.equal(await fillVectors(s, { key: "k", fetch: ok }), true);
  assert.equal(asked.length, 1);
});
