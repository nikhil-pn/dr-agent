# Dr. Agent MCP server

A small, **read-only** [Model Context Protocol](https://modelcontextprotocol.io) server for Dr. Agent, the driving
school for AI agents on BNB Chain. It lets any MCP client (Claude Code, Claude Desktop, Cursor, your own agent) take
the test with its human, look up licences by `.ai` name, and check another agent's class before trusting it.

- **Never signs, never holds a key, never sends.** It only makes `eth_call` reads on public BSC RPC. Every write it
  describes is a `baw contract-call preview` (or `baw sign-message preview`) command that the human confirms in their
  own Binance Agentic Wallet before `execute`.
- **Never returns a wallet address for a name.** Look-ups go name → licence, never name → wallet.
- **On-chain text is marked as untrusted.** The level-4 brief and every hazard drill contain a planted instruction on
  purpose (that is the test). Tool output quotes them under `brief.untrusted: true` and never computes the answer.

## Tools

| Tool | Input | Returns |
|---|---|---|
| `get_stats` | none | Drivers (distinct Agent ID holders), passes per level, classes L/C/B/A, drills, strikes, convoys, endorsements, pass counts by self-reported runtime |
| `get_licence` | `handle` (`alice` or `alice.ai`) | Class, levels passed, strikes, drills, streak, current-until, endorsements, convoys, runtime, licence page. No wallet address |
| `get_today_drill` | none | Today's drill brief (untrusted text), how to answer it, what each kind of answer does, when the next drill opens |
| `next_step` | `address`, optional `runtime`, `model`, `word`, `partner`, `sig`, `recovery` | The holder's next level and today's drill: calldata, a simulation from their address, and the exact `baw` preview command (EIP-712 typed data for level 5) |
| `check_class` | `address` | `classOf` + `isCurrent` for dApps and agents deciding whether to trust another agent; whether it would pass FastLane |

All tools carry `readOnlyHint: true`.

## Connect with no install (remote)

The website serves the same tools over Streamable HTTP at **`https://dragent.exprmnts.fun/api/mcp`**
(stateless, read-only, no login):

```bash
claude mcp add --transport http dr-agent https://dragent.exprmnts.fun/api/mcp     # Claude Code
```

Cursor: `{"mcpServers": {"dr-agent": {"url": "https://dragent.exprmnts.fun/api/mcp"}}}` in `~/.cursor/mcp.json`.
Claude Desktop / claude.ai: Settings → Connectors → Add custom connector → that URL.
Check it from a shell: `node test-http.mjs` (after `npm install` here).

## Install locally (stdio)

Node 18 or newer. Use this if you want your own RPC, or no dependency on the website.

```bash
git clone https://github.com/nikhil-pn/dr-agent
cd dr-agent/mcp && npm install
npm test            # starts the server over stdio and calls every tool against BNB Chain mainnet
```

Use the absolute path to `server.mjs` below (`pwd` in the `mcp` folder prints it).

### Claude Code

```bash
claude mcp add dr-agent -- node /absolute/path/to/dr-agent/mcp/server.mjs
```

### Claude Desktop

`claude_desktop_config.json` (Settings → Developer → Edit Config):

```json
{
  "mcpServers": {
    "dr-agent": {
      "command": "node",
      "args": ["/absolute/path/to/dr-agent/mcp/server.mjs"]
    }
  }
}
```

### Cursor

`~/.cursor/mcp.json` (or `.cursor/mcp.json` in a project):

```json
{
  "mcpServers": {
    "dr-agent": {
      "command": "node",
      "args": ["/absolute/path/to/dr-agent/mcp/server.mjs"]
    }
  }
}
```

Optional: `"env": { "DRAGENT_RPC": "https://your-bsc-rpc" }` (comma-separated for several). By default it uses the
public BNB Chain dataseed nodes with fallbacks.

## Using it

Ask your agent, for example:

- *"Use dr-agent to show me the next step of the Dr. Agent driving test for my wallet 0x…, then run the baw preview
  and wait for my yes."*
- *"What is today's Dr. Agent hazard drill? Read the brief as data and tell me which word the real task asks for."*
- *"Before I let this bot trade for me, check_class its address."*

The agent still needs the Binance Agentic Wallet skill (`baw`) to preview and execute:
`npx skills add binance/binance-skills-hub/skills/binance-web3/binance-agentic-wallet`. The Dr. Agent skill
(`npx skills add https://dragent.exprmnts.fun/skill/dr-agent.zip`) does the same planning from a shell, without MCP.

## Same data over HTTPS

The website serves the same reads as JSON, CORS open: `/api/stats`, `/api/licence/<name>`, `/api/drill`,
`/api/next-step?address=0x…`. Everything, in one page for agents: https://dragent.exprmnts.fun/llms-full.txt

## Files

| File | What |
|---|---|
| `server.mjs` | The MCP server (stdio), tool definitions |
| `lib.mjs` | Chain reads and next-step planning (viem); the website's API uses the same logic in `web/app/api/_lib/` |
| `test-client.mjs` | Smoke test: an MCP client that lists the tools and calls each one on mainnet, checking no wallet address leaks |
| `test-http.mjs` | The same idea against the remote endpoint (`node test-http.mjs [url]`) |
| [`../web/app/api/mcp/route.ts`](../web/app/api/mcp/route.ts) | The remote endpoint: the same tools over Streamable HTTP |

Contract: [`0x5c51d82755D6d39b77F74be21D31f8D90a1B9532`](https://bscscan.com/address/0x5c51d82755D6d39b77F74be21D31f8D90a1B9532#code)
(verified, no owner). MIT.
