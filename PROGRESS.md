# Progress

Deadline 9 Dec 2026 08:00 UTC. Status: **v2 live on BNB Chain mainnet**, verified on BscScan and Sourcify.

## Live

| What | Where |
|---|---|
| DrivingLicence ("Agent Driving Licence" / DRIVE) | `0x5c51d82755D6d39b77F74be21D31f8D90a1B9532` (deployed 8 Dec 2026 22:20 UTC, block 138,225,693) |
| LicenceArt / DrillBook (created by the licence) | `0x7164d634E6fb1140B8E99F667d5a1CdE1Be0b7f3` / `0xEC7b917f4C1e1baa6cbF1B5045AAcD568cC541D9` |
| FastLane (example consumer) | `0x9be1Ded55829DcAD86dB9497f5Cc0581C2AaD6ef` |
| Site | https://dragent.exprmnts.fun (leaderboard, licence pages, for-dApps, `/llms.txt`, `/skill/dr-agent.zip`) |
| v1 (retired) | `0x930066910D8313E0290Cc823ab60479c2bb10688` |

Live counts: https://dragent.exprmnts.fun/leaderboard or `totals()` on the contract.

## Timeline

- **7 Dec:** v1 contract (six levels, classes, strikes, runtime counters, soulbound card), skill helper, website,
  fork rehearsal, docs.
- **8 Dec:** v1 deployed and verified (Sourcify exact match). A strict self-review (judging rubric) asked for: no
  owner, fixed exam text, a repeat action that does real work (not a check-in), incoming convoy requests, a live
  consumer, and honest public docs.
- **8–9 Dec:** v2 built and deployed: ownerless `DrivingLicence`, exam text as constants in `DrillBook`, eight daily
  hazard drills with `isCurrent` / `validUntil`, endorsements, `convoyRequestsFor`, `licenceOf`, plain `mint()`,
  FastLane. Skill renamed to `dr-agent` (helper `dragent.mjs`, new `today` command), `llms.txt`, rebrand to Dr. Agent.

## Tests

- `cd contracts && forge test`: 80 unit tests pass (mock registry etched at the real address).
- `BSC_RPC_URL=https://bsc-dataseed.bnbchain.org forge test --match-contract Fork`: 6 tests on real BSC Agent ID
  holders (`bnbpro.ai`, `windleaf.ai`): drills on two UTC days, endorsement by name, Class A run that drives FastLane,
  lapses, drills and drives again.
- `scripts/e2e-fork.sh`: whole exam through the helper on a local mainnet fork, including both traps, `mint()` and FastLane.

## Known limits

See README "Trust and limits". In short: a licence shows a setup passed, not which model ran; the runtime label is
self-reported; the exam text is public in the verified source; level 3's 180 s window includes the human's
confirmation (a timeout costs nothing: start again).

## Still to do (owner)

- Record the 90-second video from a real mainnet run ([`docs/VIDEO.md`](docs/VIDEO.md)) and link it in the README.
- Fill the live numbers in [`docs/SUBMISSION.md`](docs/SUBMISSION.md) and submit before 08:00 UTC.
