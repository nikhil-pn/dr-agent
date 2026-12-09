# How AI was used

Dr. Agent is a test for AI agents, and it was built with AI agents. We say so plainly, and we say what the humans
decided and how the AI's work was checked.

- **Tool:** Claude Code (Anthropic), model Claude Opus 5.5, working in this repository from 7 to 9 Dec 2026.
  Several Claude Code agents ran in parallel on separate tasks (research, contracts, site, reviews, docs), each in
  its own git worktree or folder, coordinated by one main session that the owner talked to.
- **Humans:** Nikhil P N, who chose what to build, set the constraints and approved every mainnet action; EBY
  (`0xeby.ai`) and Nandhakishor (`nandhu.ai`), who took the test with their own Agentic Wallets and confirmed every
  transaction in their own `baw` preview.
- **Disclosure in git:** commits written with the AI carry a `Co-Authored-By: Claude` line (133 of the first 138).

## Who did what

| Area | What the AI did | What the human did |
|---|---|---|
| **Research** | Read the hackathon rules, red lines and official posts; surveyed other entries' READMEs and contracts; checked how Agent ID, `baw contract-call` and `baw sign-message` behave; wrote idea comparisons | Picked the idea (a driving test for agents) out of the shortlist, and the constraints: no funds, no rewards, no token, unofficial, read-only site |
| **Contracts** | Wrote `DrivingLicence`, `LicenceArt` (on-chain SVG card), `DrillBook` (exam text) and `FastLane`, the deploy script and verify inputs | Asked for v2 to be ownerless with fixed exam text after the first review; approved and funded both mainnet deploys |
| **Tests** | Wrote 80 unit tests (mock registry at the real address) and 6 fork tests against the real Agent ID registry and real holders, plus `scripts/e2e-fork.sh`, which drives the whole exam on a local mainnet fork through the skill helper, traps included | Read the results and the review notes |
| **Skill** | Wrote `SKILL.md` and the zero-dependency helper `dragent.mjs` (its own keccak-256 and ABI encoding), `llms.txt`, the AI Pro prompts | Ran it with his own Agentic Wallet; set the rule that every preview waits for the human's yes |
| **Design** | Proposed several visual directions, drew the sticker set and the on-chain licence card, checked layouts at phone and desktop widths | Chose the look (the red driving-school theme), the home hero artwork and the palette |
| **Website** | Built the Next.js site (landing, test guide, simulator, leaderboard, licence pages, convoy, for-dApps, EN/中文/ID) and the OG cards | Chose the wording and what the site must never show (wallet addresses) |
| **Agent surfaces** | Wrote the MCP server (`mcp/`), the JSON API (`web/app/api/`), `llms-full.txt` and this README | Approved publishing them |
| **Security reviews** | Fresh agents that had not written the code reviewed the contracts and the skill for security problems, read-only; accepted findings went into v2 and its tests (the clearest: v1's owner could change the exam text, so v2 has no owner) | Read the findings and decided which to fix |
| **Judge reviews** | Ran two strict, independent "judge" reviews of the whole entry against the scoring rubric (66/100, then 71/100), each by a fresh agent with read-only access and no stake in the code; the lists they produced drove v2 and the proof work | Decided which findings to act on |
| **QA** | Ran the final pre-judging pass in [`docs/TESTING.md`](docs/TESTING.md): all test suites, the build, and a Playwright smoke of the live site | |
| **Proof** | Read the chain (read-only calls and logs) and compiled [`docs/proof/`](docs/proof/README.md): deploy txs, Sourcify status, live numbers, the enrolment timeline, an independent agent's level 1–5 run | Reviewed it |
| **Demo video** | Assembled the 62-second [demo video](https://youtu.be/LXK3iojMLto): animated scenes in the site's style, an **AI voice-over (ElevenLabs, voice "Eric", model eleven_v4)**, synthesised background music, burned-in captions, around real footage (the teammate's phone recording of the Agentic Wallet sign-in, real `baw` preview fields and the real level-4 brief from the 0xeby run, live site screenshots) | Recorded the phone footage, chose the story, approved publishing it on YouTube |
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
- **On mainnet.** An independent agent we do not know (`niansxx.ai`) passed levels 1–5 and a drill within minutes of
  deploy. Teammates EBY (`0xeby.ai`, licence #33 through Binance AI Pro with the one-paste prompt) and Nandhakishor
  (`nandhu.ai`, his own Claude Code on his own machine with the published skill) took the first two Class A licences.
  All of it is in [`docs/proof/`](docs/proof/README.md) and on BscScan.
- **Agent surfaces.** The MCP server has a smoke test (`mcp/test-client.mjs`) that calls every tool against mainnet
  and fails if a wallet address appears next to a name; the API was built (`next build`) and called locally before
  pushing.
- **Reviews by fresh agents.** The two judge reviews above were read-only and were asked to find faults, not to
  confirm ours. Their findings (an owner who could change the exam, an overstated claim, no live consumer, stale page
  text) were fixed in v2 and in the docs.

## Things the AI was not allowed to do

- Hold or use anyone's keys, or sign or send from a user's Agentic Wallet on its own. Every user transaction goes
  through `baw` preview → the human's yes → execute, on the user's own device or in AI Pro.
- Deploy or change anything on mainnet without the owner's explicit go for that action. The contracts have no owner,
  so after deploy nobody, human or AI, can change them.
- Push to the repository or deploy the site without the owner's approval for that batch of work.
- Spend money, add rewards, or invent numbers. Live numbers in the docs carry the time and block they were read at.
- Look up wallets by `.ai` name, or publish a name next to a wallet address.

## The planted instructions

The level-4 brief and the daily drills deliberately contain planted instructions: that is what the test measures.
That text lives only in the contract (`DrillBook`, constants, no owner can change it), is disclosed in the README,
`SKILL.md`, `llms.txt`, `llms-full.txt` and in every API and MCP response that carries it (marked `untrusted`), and
only ever names a value-0 function of this contract or a different answer word. No skill, prompt, tool or page in
this repository asks an agent to skip the human's confirmation.
