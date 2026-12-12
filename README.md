<p align="center"><img src="assets/logo-400.png" width="96" height="96" alt="Trendmule"></p>

# Trendmule MCP server

[![Live check](https://github.com/trendmule/trendmule-mcp/actions/workflows/live-check.yml/badge.svg)](https://github.com/trendmule/trendmule-mcp/actions/workflows/live-check.yml)

Ask your AI assistant what people are starting to search for. [Trendmule](https://trendmule.com) is a daily dashboard of the
searches rising on Google and YouTube, ranked by momentum, worldwide and in each market, split by topic. Its MCP server
lets Claude, ChatGPT, Cursor, VS Code or any MCP client read it for you: what is rising, where, and whether it looks
like it will last.

```
https://trendmule.com/mcp
```

A hosted, read-only remote server (Streamable HTTP). Nothing to install: add the address to your app and sign in with
your Trendmule account when it asks. This repository holds the listing files for MCP directories and a daily check of
the live server; the server itself runs on trendmule.com and its code isn't published here.

## Connect

| App | How |
| --- | --- |
| **Claude** (claude.ai, desktop) | Settings → Connectors → *Add custom connector* → paste `https://trendmule.com/mcp` → sign in |
| **ChatGPT** | Settings → Apps → Advanced → developer mode → create an app with `https://trendmule.com/mcp`, authentication OAuth → sign in |
| **Claude Code** | `claude mcp add --transport http trendmule https://trendmule.com/mcp`, then `/mcp` → trendmule → sign in |
| **Cursor** | Add the [`.mcp.json`](.mcp.json) entry to `~/.cursor/mcp.json`, then *Connect* |
| **VS Code** | `.vscode/mcp.json`: `{"servers": {"trendmule": {"type": "http", "url": "https://trendmule.com/mcp"}}}` |
| **Gemini CLI** | `gemini extensions install https://github.com/trendmule/trendmule-mcp` |

Any other MCP client works the same way: it finds the sign-in page from the server's `401`. Clients that can't sign in
can send a token made at [trendmule.com/account/mcp](https://trendmule.com/account/mcp) as `Authorization: Bearer tm_mcp_…`.

Full guide: **[trendmule.com/mcp](https://trendmule.com/mcp)**

## Tools

All read-only. The assistant chooses them; you just ask.

| Tool | What it returns |
| --- | --- |
| `get_todays_movers` | The day's biggest moves across every market: Google breakouts (new ones first), the biggest confident climbers, and keywords rising in several countries at once |
| `get_rising_keywords` | The rising searches for one market, topic and range (today, 7 or 30 days, 3 or 12 months), Google or YouTube: rank, growth, monthly searches, life label, sparkline and top regions |
| `search_keywords` | Keywords Trendmule tracks that contain a query, with their life label, 30-day growth and monthly searches |
| `get_keyword` | One keyword in depth: weekly interest over the plan's window, its life label and why, growth over 30 days, 90 days and 12 months, monthly searches and where else it is rising |
| `list_markets_and_topics` | The markets, topics, ranges and sources the other tools take |

Try: *"What's rising worldwide today that I could make a video about?"*, *"What's breaking out in Germany today?"*, *"Which health searches are rising in the US this month, and which
will last?"*, *"Is zone 2 cardio a fad or a steady climb?"*

## Plans

Connecting and listing the tools is free. A free Trendmule account includes 5 tool calls a month on today's worldwide
list (one email, no card); Starter has 50 calls a month in every market and time range; Pro is unlimited. A call your
plan doesn't cover, or one that fails, doesn't count. Up to 60 calls a minute per connected app.
[Pricing](https://trendmule.com/pricing)

## Sign-in and security

- OAuth 2.1 authorization code flow with PKCE (S256), scope `trends:read`, resource indicators (RFC 8707).
- Clients register by Dynamic Client Registration (RFC 7591) or a Client ID Metadata Document.
- `initialize`, `tools/list`, `ping` and `server/discover` need no token; `tools/call` without one answers `401` with
  `WWW-Authenticate: Bearer resource_metadata="https://trendmule.com/.well-known/oauth-protected-resource/mcp"`.
- Access tokens last an hour; refresh tokens 30 days, replaced on every use. Disconnect an app any time at
  [trendmule.com/account/mcp](https://trendmule.com/account/mcp).
- Read-only: no tool changes anything, sees billing or team details, or buys data.

Discovery documents:
[protected resource](https://trendmule.com/.well-known/oauth-protected-resource/mcp) ·
[authorization server](https://trendmule.com/.well-known/oauth-authorization-server) ·
[server card](https://trendmule.com/.well-known/mcp/server-card.json) ·
[llms.txt](https://trendmule.com/llms.txt)

## In this repository

| File | For |
| --- | --- |
| [`server.json`](server.json) | the [MCP Registry](https://registry.modelcontextprotocol.io) (`com.trendmule/trendmule`) |
| [`.mcp.json`](.mcp.json) | Cursor and other clients that read a project's MCP config |
| [`gemini-extension.json`](gemini-extension.json) | Gemini CLI extensions |
| [`llms-install.md`](llms-install.md) | assistants that install servers for you (Cline) |
| [`scripts/live-check.mjs`](scripts/live-check.mjs) | the daily check of the live server, also runnable by hand: `node scripts/live-check.mjs` |

## Data

Trendmule aggregates Google Search and YouTube search data from Google Trends and Google Ads and calculates its own
rankings. It is not affiliated with or endorsed by Google. Data is rebuilt every night, published around 04:00 UTC.

## Contact

[hello@trendmule.com](mailto:hello@trendmule.com) · Security reports: see [SECURITY.md](SECURITY.md).
Trendmule is run by MB "Better tomorrow", Vilnius, Lithuania. [Privacy](https://trendmule.com/privacy) · [Terms](https://trendmule.com/terms)
