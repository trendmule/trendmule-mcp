# Installing the Trendmule MCP server

Trendmule's MCP server is hosted; there is nothing to download, build or run, and no API key to set.

1. Add a remote MCP server named `trendmule` with the Streamable HTTP URL `https://trendmule.com/mcp`. For clients that
   use an `mcpServers` config:

   ```json
   {
     "mcpServers": {
       "trendmule": {
         "type": "streamableHttp",
         "url": "https://trendmule.com/mcp"
       }
     }
   }
   ```

2. Connect. Listing the tools works straight away. The first tool call answers `401` and the client opens Trendmule's
   sign-in page in the browser (OAuth 2.1 with PKCE); the user signs in with their Trendmule account and clicks Allow.
3. If the client can't do OAuth, ask the user for a token from https://trendmule.com/account/mcp and send it as the
   header `Authorization: Bearer <token>`.

Calling tools needs a Trendmule account: a free one (one email, no card) includes 5 calls a month on today's worldwide
list, Starter 50 in every market, Pro is unlimited. Good first question to test it: "What's rising worldwide today?"
(tool `get_rising_keywords`).
