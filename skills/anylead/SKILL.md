---
name: anylead
description: Use when a landing page should get the AnyLead chat, or an AnyLead site needs its content written — "put AnyLead on this LP", "add the conversion chat to the hero", "write the FAQ for AnyLead", "the chat answers wrong / doesn't show". Reads the page, writes what the chat knows (about, ready-made questions, channels), starts the server, and places the snippet in the hero.
---

# AnyLead — the chat on a landing page

AnyLead is a short AI chat at the bottom of a landing page's hero. It answers from what the site's owner wrote
(the **about** text and the **ready-made questions**), within a budget in dollars per visitor, and ends the
conversation with buttons to the sales **channels** (WhatsApp, form, schedule). The person runs one small AnyLead
server for their site, with their own OpenRouter key; the site's content is one file, `site.json`.

## 1. Read the page

From the LP's code or its live URL, collect only what the page states:

- the product or business, who it serves, where and when it works;
- the offer: plans, prices, terms, deadlines, guarantees, exactly as written;
- the conversion targets: WhatsApp link (`https://wa.me/<number>`), form, booking, e-mail;
- the domain(s) where the page is published.

Write down what a buyer would need before deciding and the page does not say (price, area served, hours). Ask the
person about those, one question at a time, and use only their answers. Nothing invented goes into the content:
the chat repeats it to customers as fact.

## 2. Write the content

The `site.json` file (full example: `examples/handoff.json` in the AnyLead repo):

```json
{
  "produto": "AMMO Burger",
  "tom": "direto e cordial, em português do Brasil",
  "sobre": "What it is, for whom, how it works, where and when, prices and terms that may be said.",
  "faq": [{ "pergunta": "Vocês entregam no meu bairro?", "resposta": "..." }],
  "canais": [{ "rotulo": "Pedir no WhatsApp", "url": "https://wa.me/55...", "principal": true }],
  "dominios": ["ammoburger.com.br", "www.ammoburger.com.br"]
}
```

| Field | Rule |
| --- | --- |
| `sobre` | Plain facts, short sentences, up to ~2 000 characters. The AI answers only from this and the FAQ. |
| `faq` | 6 to 10 items. The first 4 show as suggestions: the questions a buyer asks right before deciding (price, area, how to start, how long). Questions in the visitor's words, answers of 1–3 sentences. Ready-made answers cost nothing. |
| `canais` | 1 to 4, `https://`, `mailto:` or `tel:`. Exactly one `principal`: the conversion the page wants. |
| `dominios` | Every hostname the page is served from, `www` included. A domain missing here blocks the chat there. |

Show the file to the person and adjust it with them. Optional fields: `fechamento_padrao` (the closing line),
`orcamento_por_visitante_usd` (default 0.10) and `estilo` (`variacao`: `vidro`, `transcricao`, `comando` or
`comando-cima`; `tom`: `escuro` or `claro`; `cor` as `#rrggbb`; `marca`, `continua`, `exemplos`).

## 3. Start the server

The person creates an OpenRouter key (openrouter.ai/settings/keys, with a monthly limit) and keeps it to
themselves: they paste it where the server reads its secrets, never in the chat. The server needs
`OPENROUTER_API_KEY`, `ANYLEAD_SECRET` (long random text) and the `site.json`:

- **Docker** (Coolify, any VPS): the repo's `Dockerfile`, port 8790, a volume at `/data` holding `site.json`.
- **Node 22.13+**: `ANYLEAD_SITE=./site.json npm start`.
- **Cloudflare Workers**: `site.json` at the repo root, a D1 database in `wrangler.toml`, the two secrets with
  `npx wrangler secret put`, then `npx wrangler deploy`.

A change to `site.json` takes effect on the next server start (or the next deploy, on Workers).

## 4. Place the snippet in the hero

```html
<any-lead server="https://<server>"></any-lead>
<script src="https://<server>/anylead/widget.js" defer></script>
```

- At the bottom of the hero, centered, up to 680 px wide. The conversation opens **upward**, over what is above
  the field (up to 360 px), fading the titles and texts it covers; the page never moves. Leave that room free of
  controls, and keep the site's real `header`/`nav` at the top (it is never faded, nor are large background images
  or videos).
- On a light hero set `"tom": "claro"` in `estilo` (or `tom="claro"` on the element). Attributes on the element
  (`variacao`, `tom`, `marca`, `exemplos` split by `|`, `continua`) override `estilo`, and `--accent` sets the color.
- One chat per page: remove other chat bubbles from the hero.

## 5. Check

Open the published page (desktop and a 375 px phone):

- the ready-made questions show under the field; clicking one attaches it, and the arrow sends it;
- a typed question gets an answer; the field text is 16 px on the phone;
- the browser console has no CORS error (if it does, the page's domain is missing in `dominios`);
- the page does not jump when the conversation opens.

`GET https://<server>/anylead/estado` answers the site's state.
