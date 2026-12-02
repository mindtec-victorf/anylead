import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { handle } from "./core.js";
import { fillVectors, loadSite } from "./site.js";
import { d1Like, sqlStore } from "./store.js";

const HERE = dirname(fileURLToPath(import.meta.url));

/**
 * Turns a Node request into a web `Request` (body read whole, at most 64 KB).
 * @param {import("node:http").IncomingMessage} req The Node request.
 * @returns {Promise<Request>} The web request.
 * @throws {Error} When the body passes 64 KB.
 */
async function toRequest(req) {
  const chunks = [];
  let size = 0;
  for await (const c of req) { size += c.length; if (size > 65536) throw new Error("corpo grande demais"); chunks.push(c) }
  const body = ["GET", "HEAD", "OPTIONS"].includes(req.method) ? undefined : Buffer.concat(chunks);
  return new Request(`http://${req.headers.host ?? "localhost"}${req.url}`, { method: req.method, headers: req.headers, body });
}

/**
 * Starts the AnyLead server for one site on Node, from the environment:
 * - `OPENROUTER_API_KEY` and `ANYLEAD_SECRET` (long random text that signs visitor tokens), both required.
 * - `ANYLEAD_SITE` (default `./site.json`): the site file, read once at start.
 * - `ANYLEAD_DB` (default `./anylead.db`): the SQLite file. `ANYLEAD_BIND` (default `0.0.0.0:8790`).
 * Serves the widget at `/anylead/widget.js` and the chat API under `/anylead`. The FAQ vectors are made at the
 * first request and made again on later ones while the embedding call keeps failing.
 * @param {{ fetch?: typeof fetch }} [o] The fetch used to call OpenRouter.
 * @returns {import("node:http").Server} The listening server.
 * @throws {Error} When the key or the secret is missing, or the site file cannot be read.
 */
export function start(o = {}) {
  const key = process.env.OPENROUTER_API_KEY, secret = process.env.ANYLEAD_SECRET;
  if (!key || !secret) throw new Error("defina OPENROUTER_API_KEY e ANYLEAD_SECRET");
  const io = { key, fetch: o.fetch ?? fetch };
  const site = loadSite(JSON.parse(readFileSync(process.env.ANYLEAD_SITE ?? "./site.json", "utf8")));
  const store = sqlStore(d1Like(new DatabaseSync(process.env.ANYLEAD_DB ?? "./anylead.db"), readFileSync(join(HERE, "schema.sql"), "utf8")), Date.now);
  const widget = readFileSync(join(HERE, "..", "widget", "anylead.js"));
  let vectors = false;
  const [host, port] = (process.env.ANYLEAD_BIND ?? "0.0.0.0:8790").split(":");
  const server = createServer(async (req, res) => {
    try {
      if (req.method === "GET" && req.url === "/anylead/widget.js") {
        res.writeHead(200, { "content-type": "text/javascript; charset=utf-8", "cache-control": "public, max-age=300", "access-control-allow-origin": "*" });
        return res.end(widget);
      }
      vectors ||= await fillVectors(site, io);
      const r = await handle(await toRequest(req), { ...site, store, secret, ...io, now: Date.now, peer: req.socket.remoteAddress });
      res.writeHead(r.status, Object.fromEntries(r.headers));
      res.end(Buffer.from(await r.arrayBuffer()));
    } catch (e) {
      console.error(`anylead: ${req.method} ${req.url}: ${e.message}`);
      res.writeHead(400, { "content-type": "application/json" });
      res.end(JSON.stringify({ erro: String(e.message).slice(0, 120) }));
    }
  });
  server.listen(Number(port), host, () => console.error(`anylead: http://${host}:${port}/anylead (${site.config.produto})`));
  return server;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) start();
