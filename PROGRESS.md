# Progress (resume notes)

Deadline 9 Dec 2026 08:00 UTC. Local only so far: nothing deployed, pushed, posted or sent.

## Done (7 Dec 2026, ~17:00–19:30 UTC)

1. **Contracts** (`contracts/`): `LPlate.sol` (six levels, classes L/C/B/A, strikes, per-runtime counters,
   opt-in convoy list, `classOf`/`classOfHandle`/`recordOf` for other dApps, soulbound ERC-721 + ERC-5192 surface,
   on-chain SVG card in `LicenceArt.sol`), `script/Deploy.s.sol` (default level-4 brief + word `amber-light`).
   - 50 unit tests (`test/LPlate.t.sol`, mock registry etched at the real address) — all pass.
   - 3 fork tests (`test/Fork.t.sol`) against real BSC mainnet Agent ID: real holders bnbpro.ai / windleaf.ai,
     fork-only `adminRegister` for a known key → full run to class A — all pass (needs `BSC_RPC_URL`).
   - Runtime size 22.3 KB (limit 24.6 KB). Deploy ≈ 5.33 M gas.
2. **Skill** (`skill/l-plate/`): `SKILL.md` + `lplate.mjs` (zero deps, own keccak-256 verified vs `cast`).
   `scripts/e2e-fork.sh` drives every level on a local anvil fork with the helper's calldata; level 5 signed with
   `cast wallet sign --data` from the helper's typed data (= eth_signTypedData_v4) — passes, class A reached.
   `skill/AI-PRO-PROMPT.md` (AI Pro level-1 prompt with fixed calldata).
3. **Website** (`web/`, Next.js 16): landing, live stats + pass rate by runtime + leaderboard, `/licence/[name]` with
   OG image, `/how` (prompts, levels, live brief, red-line table), `/convoy` (opt-in list), `/for-dapps`, EN/中文.
   `next build` passes; checked in a browser against the seeded fork (desktop + mobile, both languages).
   `scripts/pack-skill.mjs` copies the skill + zip + SHA256SUMS into `web/public/skill/`.
4. **Docs**: README (judge tour, Agent ID uses with line links, trust, red-line table, gas), AI_USAGE.md,
   docs/SUBMISSION.md, docs/LAUNCH.md, docs/X-POSTS.md, docs/VIDEO.md, docs/TELEGRAM-BOT.md (design only).

## Next (owner)

Follow `docs/LAUNCH.md`: spike on own Agentic Wallet → deploy (~$0.13 gas) → verify on BscScan → set address in
helper/site (`scripts/pack-skill.mjs`) → Vercel → public GitHub repo → own run to class A (+ video) → recruit → submit.

## Open questions / risks

- `baw sign-message execute` returns `signature` + `signatureRecovery`; helper accepts 65 bytes or 64 + `--recovery`.
  Unverified on a real wallet until the owner's spike.
- `npx skills add <url>.zip` layout (`l-plate/SKILL.md` inside the zip) follows the pattern used by another entry;
  unverified. Fallback: `npx skills add <github owner>/l-plate` once public (skill lives in `skill/l-plate/`).
- Level 3 window is 180 s including the human's confirmation; if real users find it tight, there is no owner switch
  (by design) — a redeploy would be needed.
- Gate (≥ 30 holders) depends on recruitment; `driverCount()` is the live count.

## Resume locally

```bash
cd ~/projects/l-plate/contracts && forge test
cd ~/projects/l-plate && KEEP=1 scripts/e2e-fork.sh   # fork at :8546, prints LPlate address
cd web && NEXT_PUBLIC_LPLATE_ADDRESS=<addr> LPLATE_RPC=http://127.0.0.1:8546 npm run dev   # :3480
```
