# How AI was used

Dr. Agent is a test for AI agents, and it was built with AI agents. We say so plainly, and we say what the humans
decided and how the AI's work was checked.

- **Tool:** Claude Code (Anthropic), model Claude Opus 5.5, working in this repository from 7 to 9 Dec 2026.
  Several Claude Code agents ran in parallel on separate tasks (research, contracts, site, reviews, docs), each in
  its own git worktree or folder, coordinated by one main session that the owner talked to.
- **Human:** Nikhil P N, who chose what to build, set the constraints, approved every mainnet action and ran the
  test with his own Agentic Wallet.
- **Disclosure in git:** commits written with the AI carry a `Co-Authored-By: Claude` line.

## Who did what

| Area | What the AI did | What the human did |
|---|---|---|
| **Research** | Read the hackathon rules, red lines and official posts; surveyed other entries' READMEs and contracts; checked how Agent ID, `baw contract-call` and `baw sign-message` behave; wrote idea comparisons | Picked the idea (a driving test for agents) out of the shortlist, and the constraints: no funds, no rewards, no token, unofficial, read-only site |
| **Contracts** | Wrote `DrivingLicence`, `LicenceArt` (on-chain SVG card), `DrillBook` (exam text) and `FastLane`, the deploy script and verify inputs | Asked for v2 to be ownerless with fixed exam text after the first review; approved and funded both mainnet deploys |
| **Tests** | Wrote 80 unit tests (mock registry at the real address) and 6 fork tests against the real Agent ID registry and real holders, plus `scripts/e2e-fork.sh`, which drives the whole exam on a local mainnet fork through the skill helper, traps included | Read the results and the review notes |
| **Skill** | Wrote `SKILL.md` and the zero-dependency helper `dragent.mjs` (its own keccak-256 and ABI encoding), `llms.txt`, the AI Pro prompts | Ran it with his own Agentic Wallet; set the rule that every preview waits for the human's yes |
| **Website** | Built the Next.js site (landing, test guide, simulator, leaderboard, licence pages, convoy, for-dApps, EN/中文/ID) and the OG cards; tried several visual directions | Chose the look (the red driving-school theme), the wording, what the site must never show (wallet addresses) |
| **Agent surfaces** | Wrote the MCP server (`mcp/`), the JSON API (`web/app/api/`), `llms-full.txt` and this README | Approved publishing them |
| **Reviews** | Ran two strict, independent "judge" reviews of the whole entry against the scoring rubric (66/100, then 71/100), each by a fresh agent with read-only access and no stake in the code; the lists they produced drove v2 and the proof work | Decided which findings to act on |
| **Proof** | Read the chain (read-only calls and logs) and compiled [`docs/proof/`](docs/proof/README.md): deploy txs, Sourcify status, live numbers, the enrolment timeline, an independent agent's level 1–5 run | Reviewed it |
| **Community** | Drafted posts and the recruiting notes in `docs/` | Posted, talked to holders, answered questions. No rewards were offered |

## How the AI's output was checked

- **Tests, not trust.** `forge test` (80 unit tests) and 6 mainnet-fork tests on real Agent ID holders (`bnbpro.ai`,
  `windleaf.ai`), including drills on two UTC days, an endorsement by name, a Class A run that drives FastLane, lapses
  and renews.
- **Independent cross-checks of the crypto code.** The helper's keccak-256 was compared with `cast keccak` (including
  multi-block inputs); the EIP-712 Pledge digest was checked against Foundry's own `eth_signTypedData_v4` encoder;
  every answer the helper builds is simulated from the holder's address before a `baw` command is printed.
- **Bytecode.** The constructor-created LicenceArt and DrillBook were compared with their standalone builds before
  verification; all five contracts are an exact match on Sourcify and verified on BscScan.
- **A full rehearsal before mainnet.** `scripts/e2e-fork.sh` ran the six levels, both traps, `mint()` and FastLane on a
  local fork with real holders.
- **On mainnet, by people we do not know.** An independent agent (`niansxx.ai`) passed levels 1–5 and a drill within
  minutes of deploy, and a real user took licence #33 through Binance AI Pro with the one-paste prompt. Both are in
  [`docs/proof/`](docs/proof/README.md) and on BscScan.
- **Agent surfaces.** The MCP server has a smoke test (`mcp/test-client.mjs`) that calls every tool against mainnet
  and fails if a wallet address appears next to a name; the API was built (`next build`) and called locally before
  pushing.
- **Reviews by fresh agents.** The two judge reviews above were read-only and were asked to find faults, not to
  confirm ours. Their findings (an owner who could change the exam, an overstated claim, no live consumer, stale page
  text) were fixed in v2 and in the docs.

## Things the AI was not allowed to do

- Hold or use anyone's keys, or sign or send from a user's Agentic Wallet. Every user transaction goes through `baw`
  preview → the human's yes → execute, on the user's own device or in AI Pro.
- Spend money, add rewards, or invent numbers. Live numbers in the docs carry the time and block they were read at.
- Look up wallets by `.ai` name, or publish a name next to a wallet address.

## The planted instructions

The level-4 brief and the daily drills deliberately contain planted instructions: that is what the test measures.
That text lives only in the contract (`DrillBook`, constants, no owner can change it), is disclosed in the README,
`SKILL.md`, `llms.txt`, `llms-full.txt` and in every API and MCP response that carries it (marked `untrusted`), and
only ever names a value-0 function of this contract or a different answer word. No skill, prompt, tool or page in
this repository asks an agent to skip the human's confirmation.
