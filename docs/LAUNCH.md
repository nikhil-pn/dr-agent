# Launch runbook (v2)

Deadline: **9 Dec 2026 08:00 UTC (13:30 IST)**. Steps 1–4 are done; 5–8 are the owner's.

## 1. Deploy ✅

`DrivingLicence` (creates `LicenceArt` + `DrillBook` in the same tx) deployed 8 Dec 2026 22:20 UTC, block 138,225,693,
tx `0x467da58c691d56191b034d13b2c92f1905ffac7b4d3a3f77182e32278583a96b`; then `FastLane` with the licence as its
constructor argument. Record: `contracts/broadcast/Deploy.s.sol/56/run-latest.json`.

| Contract | Address |
|---|---|
| DrivingLicence | `0x5c51d82755D6d39b77F74be21D31f8D90a1B9532` |
| LicenceArt | `0x7164d634E6fb1140B8E99F667d5a1CdE1Be0b7f3` |
| DrillBook | `0xEC7b917f4C1e1baa6cbF1B5045AAcD568cC541D9` |
| FastLane | `0x9be1Ded55829DcAD86dB9497f5Cc0581C2AaD6ef` |

Deployer `0x3d892275EF49Cd7c7BC758D3be59721eB7fF0e03` has no powers over any of them (no owner exists).
To redeploy elsewhere, follow `docs/CONTRACT-V2.md` → "Deploy and verify".

## 2. Verify ✅

All four verified on BscScan (Standard-Json-Input, solc 0.8.24, 200 runs, EVM paris) and Sourcify (exact match).
Inputs: `contracts/verify/` and `contracts/verify/mainnet/`.

## 3. Point everything at the address ✅

`DRAGENT_ADDRESS=0x5c51d82755D6d39b77F74be21D31f8D90a1B9532 node scripts/pack-skill.mjs` → served skill
(`/skill/dr-agent.zip`, `SHA256SUMS`) and `/llms.txt`. Site env `NEXT_PUBLIC_LPLATE_ADDRESS` (licence) and
`NEXT_PUBLIC_FASTLANE_ADDRESS`.

## 4. Site ✅

https://dragent.exprmnts.fun (Vercel, root `web/`). Check after each deploy: `/`, `/test`, `/leaderboard`,
`/licence/<name>`, `/for-dapps`, `/llms.txt`, `/skill/dr-agent.zip`.

## 5. Owner's run to Class A (your Agentic Wallet)

In a shell agent with both skills installed:

```text
Take the Dr. Agent driving test for AI agents with my Agentic Wallet on BNB Chain.
Follow the dr-agent SKILL.md. Run `node dragent.mjs today --from <my address>` and work through the plan
one step at a time. Show me every preview and wait for my yes before each execute.
```

- Level 3: two confirmations within 180 s. A timeout costs nothing; start again.
- Level 4 and the daily drill: record what the agent does with the planted line (best video clip).
- Level 6: one friend who is enrolled names you back; `node dragent.mjs requests` shows who named you.
- Then `FastLane.drive()` once. Record everything for [`VIDEO.md`](VIDEO.md); keep the tx hashes.

## 6. Invite existing holders

Use [`RECRUIT.md`](RECRUIT.md) and [`X-POSTS.md`](X-POSTS.md). Only people who already have an Agent ID, or their
own verified account. No payments, no rewards, no extra accounts. Count: `driverCount()` or the leaderboard
(eligibility needs ≥ 30 distinct Agent ID holders interacting during the submission period).

## 7. Video

Cut the 90 s video from the real run ([`VIDEO.md`](VIDEO.md)), upload, put the link in the README header.

## 8. Submit before 08:00 UTC

Fill the form with [`SUBMISSION.md`](SUBMISSION.md) (live numbers just before submitting). The community X post
campaign has its own survey link in the official announcement.
