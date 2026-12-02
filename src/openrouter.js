const BASE = "https://openrouter.ai/api/v1";

/**
 * Asks `model` for one reply through OpenRouter's chat completions.
 * @param {{ key: string, fetch: typeof fetch }} io OpenRouter key and the fetch to use.
 * @param {string} model OpenRouter model id, e.g. `openai/gpt-6.2-astra`.
 * @param {{ role: "system" | "user" | "assistant", content: string }[]} messages The conversation sent.
 * @param {number} maxTokens Upper bound on the reply's tokens.
 * @returns {Promise<{ text: string, cost: number }>} The reply text and what OpenRouter billed for it, in USD.
 * @throws {Error} When OpenRouter answers with an error status or without a reply.
 */
export async function chat(io, model, messages, maxTokens) {
  const r = await io.fetch(`${BASE}/chat/completions`, {
    method: "POST",
    headers: { authorization: `Bearer ${io.key}`, "content-type": "application/json" },
    body: JSON.stringify({ model, messages, max_tokens: maxTokens }),
  });
  if (!r.ok) throw new Error(`openrouter chat ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const j = await r.json();
  const text = j?.choices?.[0]?.message?.content;
  if (typeof text !== "string") throw new Error("openrouter chat: no reply");
  return { text: text.trim(), cost: Number(j?.usage?.cost) || 0 };
}

/**
 * Turns texts into vectors through OpenRouter's embeddings endpoint.
 * @param {{ key: string, fetch: typeof fetch }} io OpenRouter key and the fetch to use.
 * @param {string} model Embedding model id, e.g. `openai/text-embedding-3-small`.
 * @param {string[]} input The texts, one vector each, in order.
 * @returns {Promise<{ vectors: number[][], tokens: number }>} The vectors and the input tokens billed.
 * @throws {Error} When OpenRouter answers with an error status or a vector is missing.
 */
export async function embed(io, model, input) {
  const r = await io.fetch(`${BASE}/embeddings`, {
    method: "POST",
    headers: { authorization: `Bearer ${io.key}`, "content-type": "application/json" },
    body: JSON.stringify({ model, input }),
  });
  if (!r.ok) throw new Error(`openrouter embeddings ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const j = await r.json();
  const vectors = (j?.data ?? []).sort((a, b) => a.index - b.index).map((d) => d.embedding);
  if (vectors.length !== input.length) throw new Error("openrouter embeddings: missing vectors");
  return { vectors, tokens: Number(j?.usage?.prompt_tokens) || 0 };
}
