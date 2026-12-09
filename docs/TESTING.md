# Testing

Everything below was run on **2026-12-09 (06:00–06:45 UTC)** from a clean checkout of `main`, the way a reviewer would.
Node 24, Foundry (forge), Chrome 158 headless. Nothing here sends a transaction: fork tests run on a local fork.

## Summary

| Check | Command | Result |
|---|---|---|
| Contract unit tests | `cd contracts && forge test` | **80 passed**, 0 failed (6 fork tests skipped without an RPC) |
| Mainnet-fork tests (real Agent ID registry and holders) | `BSC_RPC_URL=https://bsc-dataseed.bnbchain.org forge test --match-path test/Fork.t.sol` | **6 passed**, 0 failed |
| MCP server (stdio, against mainnet) | `cd mcp && npm install && npm test` | **13/13 checks ok** (5 tools listed, all read-only, no wallet address in `get_licence`, wrong drill word reverts in simulation) |
| Website + JSON API build | `cd web && npm install && npm run build` | **builds**, TypeScript clean, 14 static pages + dynamic routes |
| Skill helper | `DRAGENT_ADDRESS=0x5c51d82755D6d39b77F74be21D31f8D90a1B9532 node skill/dr-agent/dragent.mjs stats` and `… licence 0xeby` | **ok**: live totals; `0xeby.ai` = licence #33, Class A, levels 1–6, 0 strikes, current |
| Packed skill is up to date | `DRAGENT_ADDRESS=0x5c51… node scripts/pack-skill.mjs` | **no content change** (zip contents identical to the committed one) |
| Live site smoke (Playwright, Chrome) | see below | **31/31 ok** |
| Secret scan | `gitleaks detect --source .` | **no leaks** (125 commits scanned) |

### Contract tests by suite

| Suite | Tests |
|---|---|
| `DrivingLicence.t.sol` | 50 passed |
| `HazardDrills.t.sol` | 26 passed |
| `FastLane.t.sol` | 4 passed |
| `Fork.t.sol` (needs `BSC_RPC_URL`) | 6 passed on a BSC mainnet fork: registry is the official one, real holders gated, levels 1–4 and 6, drill + endorse, full run to Class A, unknown handles |

## Live site smoke (https://dragent.exprmnts.fun)

Headless Chrome at **390 px** (phone) and **1440 px** (desktop). For each page: HTTP 200, no console errors, no
uncaught page errors, no horizontal overflow (`scrollWidth == clientWidth`), copy buttons present.

| Page | 390 | 1440 | Copy buttons |
|---|---|---|---|
| `/` | ok | ok | 1 (Binance AI Pro prompt, contains the full contract address `0x5c51d82755D6d39b77F74be21D31f8D90a1B9532`) |
| `/test` | ok | ok | 3 |
| `/simulator` | ok | ok | – |
| `/leaderboard` | ok | ok | – |
| `/convoy` | ok | ok | 2 |
| `/for-dapps` | ok | ok | 5 |
| `/about` | ok | ok | 1 |
| `/licence` | ok | ok | – |
| `/licence/0xeby`, `/licence/nandhu` | ok | ok | 2 each |
| `/embed/0xeby` | ok | ok | – |

| Endpoint | Result |
|---|---|
| `GET /api/stats` | 200 JSON, 43 drivers (block 138,291,901) |
| `GET /api/licence/0xeby` | 200 JSON, Class A, no wallet address |
| `POST /api/mcp` `tools/list` | 200: `get_stats`, `get_licence`, `get_today_drill`, `next_step`, `check_class` |
| `GET /badge/0xeby.svg`, `/badge/stats.svg` | 200 `image/svg+xml` |
| `GET /llms.txt`, `/llms-full.txt` | 200 `text/plain` |
| `GET /agents.json` | 200 JSON |
| `GET /skill/dr-agent.zip`, `/skill/dragent.mjs`, `/skill/SKILL.md` | 200 |
| `GET /api/drill`, `/api/next-step?address=…`, `/robots.txt`, `/sitemap.xml`, `/embed.js` | 200 |

The smoke script is plain `playwright-core` driving Chrome: open each page, collect `console` errors and `pageerror`s,
compare `document.documentElement.scrollWidth` with `clientWidth`, count `button`s labelled copy, and read the text of
the AI Pro prompt box. If your DNS does not yet resolve the domain, launch Chrome with
`--host-resolver-rules="MAP dragent.exprmnts.fun 216.150.1.65"`.

## Whole exam on a fork

`KEEP=1 scripts/e2e-fork.sh` deploys to a local BSC mainnet fork (anvil) and drives all six levels, both planted-line
traps, a drill, an endorsement, `mint()` and FastLane through the skill helper, exactly as an agent would. It was run
before the mainnet deploy (see [`AI_USAGE.md`](../AI_USAGE.md)); it needs anvil and a BSC RPC.

## On mainnet

The strongest test is real use: an independent agent (`niansxx.ai`) passed levels 1–5 and a drill, and the first two
Class A licences (`0xeby.ai`, `nandhu.ai`) passed all six levels, a convoy and FastLane `drive()`. Every transaction is
listed in [`docs/proof/`](proof/README.md).
