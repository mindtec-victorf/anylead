import { embed } from "./openrouter.js";

export const DEFAULTS = {
  produto: "", tom: "direto e cordial, em português do Brasil", sobre: "",
  orcamento_por_visitante_usd: 0.10, reserva_fechamento: 0.2, orcamento_por_ip_dia_usd: 0.5,
  modelo: "openai/gpt-6.2-astra", modelo_vetor: "openai/text-embedding-3-small", similaridade: 0.85,
  preco_por_token: { entrada: 0.000008, saida: 0.00004 }, preco_vetor_por_token: 0.00000002,
  resposta_max_caracteres: 400, pergunta_max_caracteres: 300, perguntas_prontas: 4,
  canais: [], fechamento_padrao: "Para continuar, fale com a gente: uma pessoa responde por lá.", dominios: [], estilo: {},
};

/**
 * Turns a site file (`{ produto, tom, sobre, canais, dominios, estilo, ..., faq: [{ pergunta, resposta }] }`, as in
 * `examples/handoff.json`) into what `handle` takes: every field but `faq` over `DEFAULTS`, and the FAQ with an id
 * on every item (its own, or one taken from its question, made unique with `-2`, `-3`...).
 * @param {{ faq?: { id?: string, pergunta: string, resposta: string, vetor?: number[] }[] }} file The parsed site file.
 * @returns {{ config: object, faq: { id: string, pergunta: string, resposta: string, vetor?: number[] }[] }} The site.
 */
export function loadSite(file) {
  const { faq = [], ...rest } = file;
  const ids = new Set();
  return {
    config: { ...DEFAULTS, ...rest },
    faq: faq.map((f) => {
      let id = String(f.id ?? "").trim() || f.pergunta.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "pergunta";
      for (let n = 2; ids.has(id); n++) id = `${id.replace(/-\d+$/, "")}-${n}`;
      ids.add(id);
      return { ...f, id };
    }),
  };
}

/**
 * Gives a vector to every FAQ item that lacks one, embedding their questions in one call with the site's
 * `modelo_vetor`. When the call fails the items stay without a vector: they still answer as ready-made questions,
 * but typed questions never match them.
 * @param {{ config: object, faq: object[] }} site The site from `loadSite`, changed in place.
 * @param {{ key: string, fetch: typeof fetch }} io The OpenRouter key and the fetch to use.
 * @returns {Promise<boolean>} Whether every item has a vector.
 */
export async function fillVectors(site, io) {
  const todo = site.faq.filter((f) => !f.vetor);
  if (!todo.length) return true;
  try {
    const { vectors } = await embed(io, site.config.modelo_vetor, todo.map((f) => f.pergunta));
    todo.forEach((f, i) => { f.vetor = vectors[i] });
    return true;
  } catch { return false }
}
