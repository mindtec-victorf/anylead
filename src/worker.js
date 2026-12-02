import file from "../site.json";
import widget from "../widget/anylead.js";
import schema from "./schema.sql";

import { handle } from "./core.js";
import { fillVectors, loadSite } from "./site.js";
import { sqlStore } from "./store.js";

const site = loadSite(file);
let ready = null;
let vectors = false;

/**
 * Creates the tables once per Worker instance.
 * @param {D1Database} db The D1 database bound as `DB`.
 * @returns {Promise<void>} Done when the schema exists.
 */
function ensureSchema(db) {
  ready ??= db.exec(schema.replace(/\n/g, " ")).then(() => {});
  return ready;
}

export default {
  /**
   * The AnyLead server for one site on Cloudflare Workers: `site.json` bundled at deploy, data in the D1 database
   * bound as `DB`, `OPENROUTER_API_KEY` and `ANYLEAD_SECRET` as Worker secrets. Serves the widget at
   * `/anylead/widget.js` and the chat API under `/anylead`; each instance makes the FAQ vectors at its first request
   * and again on later ones while the embedding call keeps failing.
   * @param {Request} req The request.
   * @param {{ DB: D1Database, OPENROUTER_API_KEY: string, ANYLEAD_SECRET: string }} env The Worker bindings.
   * @returns {Promise<Response>} The response.
   */
  async fetch(req, env) {
    if (req.method === "GET" && new URL(req.url).pathname === "/anylead/widget.js") {
      return new Response(widget, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "public, max-age=300", "access-control-allow-origin": "*" } });
    }
    await ensureSchema(env.DB);
    const io = { key: env.OPENROUTER_API_KEY, fetch };
    vectors ||= await fillVectors(site, io);
    return handle(req, { ...site, store: sqlStore(env.DB, Date.now), secret: env.ANYLEAD_SECRET, ...io, now: Date.now, peer: req.headers.get("cf-connecting-ip") ?? "" });
  },
};
