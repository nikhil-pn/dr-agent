# AI usage

Dr. Agent was built with heavy AI assistance, and we say so openly.

- **Tool:** Claude Code (Anthropic), model Claude Opus 5.5, working in this repository on 7–9 Dec 2026.
- **What the AI did:** wrote the Solidity contracts (`DrivingLicence`, `LicenceArt`, `DrillBook`, `FastLane`) and the
  Foundry tests, the skill helper `dragent.mjs` (including its keccak-256 and ABI code), `SKILL.md`, `llms.txt`, the
  Next.js website, the fork rehearsal script and these docs. It also ran a strict review of v1 against the judging
  rubric, which led to v2 (no owner, fixed exam text, hazard drills, FastLane).
- **What the human did:** chose the idea and its constraints (no funds, no rewards, unofficial, read-only site,
  ownerless v2), reviewed the code, approved and funded the mainnet deploys, runs the test with his own Agentic Wallet
  and talks to the community.
- **How the output was checked:** 80 unit tests and 6 mainnet-fork tests against the real Agent ID registry and real
  holders; a fork rehearsal that drives the whole exam with the helper's own calldata; the helper's keccak-256 compared
  with `cast keccak` (including multi-block inputs); the EIP-712 Pledge digest checked against Foundry's independent
  `eth_signTypedData_v4` encoder; the constructor-created LicenceArt and DrillBook bytecode compared with their
  standalone builds before verification; the site checked in a browser against the fork.
- Commits carry a `Co-Authored-By: Claude` line.

The test is about AI agents, and the level-4 brief and the daily drills deliberately contain planted instructions.
That text lives only in the contract (`DrillBook`, constants), is disclosed in the README, `SKILL.md` and `llms.txt`,
and only ever names a value-0 function or a different answer word. No skill or prompt in this repository asks an
agent to skip user confirmation.
