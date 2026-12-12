// Checks the live Trendmule MCP server the way a directory or a new client would, with no account and no token:
// the handshake and tool list answer, a tool call asks for sign-in with a 401 that points at the OAuth metadata,
// and the discovery documents describe a server that clients can sign in to. Node 20+, no dependencies.
// Usage: node scripts/live-check.mjs [https://trendmule.com/mcp]
const MCP = process.argv[2] ?? "https://trendmule.com/mcp";
const ORIGIN = new URL(MCP).origin;
const EXPECTED_TOOLS = ["get_todays_movers", "get_rising_keywords", "search_keywords", "get_keyword", "list_markets_and_topics"];

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${detail ? ` (${detail})` : ""}`);
  if (!ok) failed++;
};

const rpc = (body, headers = {}) =>
  fetch(MCP, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2025-11-25", ...headers },
    body: JSON.stringify(body),
  });
const json = async (url) => {
  const res = await fetch(url, { headers: { accept: "application/json" } });
  return { status: res.status, body: res.ok ? await res.json() : null };
};

const init = await rpc({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "trendmule-mcp-live-check", version: "1.0.0" } } });
const initBody = init.ok ? await init.json() : null;
check("initialize answers without a token", init.status === 200 && initBody?.result?.serverInfo?.name === "trendmule", `HTTP ${init.status}`);

const list = await rpc({ jsonrpc: "2.0", id: 2, method: "tools/list" });
const tools = list.ok ? ((await list.json()).result?.tools ?? []) : [];
const names = tools.map((t) => t.name);
check("tools/list answers without a token", list.status === 200, `HTTP ${list.status}`);
check("all five tools are listed", EXPECTED_TOOLS.every((n) => names.includes(n)), names.join(", "));
check("every tool is read-only and titled", tools.length > 0 && tools.every((t) => t.title && t.annotations?.readOnlyHint === true && t.annotations?.destructiveHint === false));

const call = await rpc({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "list_markets_and_topics", arguments: {} } });
const challenge = call.headers.get("www-authenticate") ?? "";
check("a tool call without a token gets 401", call.status === 401, `HTTP ${call.status}`);
check("the 401 points at the resource metadata", challenge.includes(`resource_metadata="${ORIGIN}/.well-known/oauth-protected-resource/mcp"`), challenge);

const prm = await json(`${ORIGIN}/.well-known/oauth-protected-resource/mcp`);
check("protected resource metadata", prm.status === 200 && prm.body?.resource === MCP && prm.body?.authorization_servers?.includes(ORIGIN), `HTTP ${prm.status}`);

const as = await json(`${ORIGIN}/.well-known/oauth-authorization-server`);
const a = as.body ?? {};
check("authorization server metadata", as.status === 200 && a.issuer === ORIGIN && a.authorization_endpoint && a.token_endpoint, `HTTP ${as.status}`);
check("PKCE S256", a.code_challenge_methods_supported?.includes("S256"));
check("dynamic client registration", typeof a.registration_endpoint === "string");
check("client ID metadata documents", a.client_id_metadata_document_supported === true && a.token_endpoint_auth_methods_supported?.includes("none"));

const card = await json(`${ORIGIN}/.well-known/mcp/server-card.json`);
check("server card", card.status === 200 && card.body?.remotes?.[0]?.url === MCP && card.body?.tools?.length === EXPECTED_TOOLS.length, `HTTP ${card.status}`);

// the server's own address answers a plain visit with the page about it
const docs = await fetch(MCP);
check("setup page at the server's address", docs.status === 200 && (docs.headers.get("content-type") ?? "").includes("text/html"), `HTTP ${docs.status}`);

console.log(failed ? `\n${failed} check(s) failed` : "\nall checks passed");
process.exit(failed ? 1 : 0);
