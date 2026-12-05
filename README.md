<p align="center"><img src="docs/media/logo.svg" width="112" alt="AnyLead logo"></p>

<h1 align="center">AnyLead</h1>

<p align="center"><b>A short AI chat at the bottom of your hero that answers the visitor's doubts and hands them to your sales channel.</b></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-6366F1" alt="License: AGPL-3.0"></a>
  <img src="https://img.shields.io/badge/node-%E2%89%A522.13-06B6D4" alt="Node 22.13 or newer">
  <img src="https://img.shields.io/badge/dependencies-0-4F46E5" alt="Zero dependencies">
  <img src="https://img.shields.io/badge/runs%20on-Node%20%7C%20Docker%20%7C%20Workers-0891B2" alt="Runs on Node, Docker or Cloudflare Workers">
  <img src="https://img.shields.io/badge/Claude%20Code-skill-6366F1" alt="Claude Code skill">
</p>

<p align="center"><img src="docs/media/hero.gif" width="720" alt="A visitor picks two ready questions, types a follow-up and gets the answer under the hero"></p>

## What it does

- **Lives in the hero.** One field under your headline. The conversation opens upward, over the hero, and never pushes the page down.
- **Answers from what you wrote.** Ready questions answer instantly with your own text. Typed questions go to the model with your product notes as context.
- **Ends with a channel.** After a few turns, or when the visitor's budget runs out, the chat closes with your buttons: WhatsApp, a form, a calendar.
- **Costs what you allow.** A budget in dollars per visitor and per address per day, on your own OpenRouter key.
- **Yours to run.** Plain Node with no dependencies, a Docker image or a Cloudflare Worker. Put it wherever you like.

## 1. Write `site.json`

What the chat knows about your product, the ready questions and where the conversation ends:

```json
{
  "produto": "Corner Burger",
  "tom": "direct and friendly, in English",
  "sobre": "What it is, for whom, how it works, where and when, prices and terms.",
  "faq": [{ "pergunta": "Do you deliver to my area?", "resposta": "..." }],
  "canais": [{ "rotulo": "Order on WhatsApp", "url": "https://wa.me/1...", "principal": true }],
  "dominios": ["cornerburger.com", "www.cornerburger.com"]
}
```

Full example: [examples/handoff.json](examples/handoff.json). Optional: `estilo` (look), `fechamento_padrao` (closing line), `orcamento_por_visitante_usd` (default 0.10); every other default lives in [src/site.js](src/site.js).

Or let Claude write it: the [`anylead`](skills/anylead/SKILL.md) skill reads your landing page, writes `site.json` with you and places the snippet.

```
/plugin marketplace add mindtec-victorf/anylead
/plugin install anylead@anylead
```

## 2. Run the server

| Variable | What it is |
| --- | --- |
| `OPENROUTER_API_KEY` | Your OpenRouter key. Give it a monthly limit at openrouter.ai. Required. |
| `ANYLEAD_SECRET` | Long random text that signs visitor tokens. Required. |
| `ANYLEAD_SITE` | Path to `site.json` (default `./site.json`; `/data/site.json` in the container). |
| `ANYLEAD_DB` | The SQLite file (default `./anylead.db`; `/data/anylead.db` in the container). |

**Docker / Coolify.** Build from the `Dockerfile`, expose port 8790, mount a volume at `/data` with your `site.json`, set the two variables and your domain.

**Node.** `OPENROUTER_API_KEY=… ANYLEAD_SECRET=… npm start` (Node 22.13 or newer).

**Cloudflare Workers.** Put `site.json` at the repo root, create a D1 database (`npx wrangler d1 create anylead`, id into `wrangler.toml`), set the secrets (`npx wrangler secret put OPENROUTER_API_KEY`, `ANYLEAD_SECRET`) and `npx wrangler deploy`.

## 3. Put it on the page

```html
<any-lead server="https://chat.example.com"></any-lead>
<script src="https://chat.example.com/anylead/widget.js" defer></script>
```

At the bottom of the hero, up to 680 px wide. Attributes (`variacao`, `tom`, `marca`, `exemplos`, `continua`) win over `estilo` in `site.json`, and `--accent` sets the color.

## Tests

```bash
npm test
```

## License

The code is licensed under the [AGPL-3.0](LICENSE): anyone may use, study, change and redistribute it.

Anyone who offers the software as a network service, changed or not, must publish the source code of their changes under the AGPL.

A commercial license is available for companies that cannot use the AGPL or want other terms. To ask for one, open an issue in this repository titled "Commercial license".

Opening a pull request means you accept the [CLA](CLA.md).
