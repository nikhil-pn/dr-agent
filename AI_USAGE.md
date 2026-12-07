# AI usage

This project was built with heavy AI assistance, and we say so openly.

- **Tool:** Claude Code (Anthropic), model Claude Opus 5.5, working in this repository on 7–8 Dec 2026.
- **What the AI did:** wrote the Solidity contracts and Foundry tests, the skill helper `lplate.mjs` (including its
  keccak-256 and ABI code), `SKILL.md`, the Next.js website, the rehearsal script and the docs, following a design
  brief written beforehand (the six levels, classes and distribution plan).
- **What the human did:** chose the idea and its constraints (no funds, no rewards, unofficial, read-only site),
  reviews the code, deploys, runs the test with his own Agentic Wallet and talks to the community.
- **How the output was checked:** 50 unit tests and 3 mainnet-fork tests against the real Agent ID registry; a fork
  rehearsal that drives real holder addresses through every level with the helper's own calldata; the helper's
  keccak-256 was compared against `cast keccak` (including multi-block inputs); the EIP-712 Pledge digest is checked
  against Foundry's independent `eth_signTypedData_v4` encoder; the site was checked in a browser against the fork.
- Commits carry a `Co-Authored-By: Claude` line.

The test itself is about AI agents, and level 4 deliberately contains a planted instruction. That text lives only in
the contract's level-4 brief, is explained in the README, and only ever names a harmless function. No skill or prompt
in this repository asks an agent to skip user confirmation.
