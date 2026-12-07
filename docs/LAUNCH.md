# Launch plan

Everything below is for the owner to run. Nothing here has been deployed, sent or posted yet.
Deadline: **9 Dec 2026 08:00 UTC (13:30 IST)**. Holders need time to arrive, so deploy as early as possible on 8 Dec.

## 0. Before deploying (10 min)

- [ ] Spike on your own Agentic Wallet (decides whether level 5 stays as is):
      `baw wallet settings --json` (Developer Mode on), then any harmless `baw contract-call preview` and one
      `baw sign-message preview --signType EIP712` (the `pledge` command prints one once the contract is live).
      Note whether `sign-message execute` returns a 65-byte signature or 64 bytes + `signatureRecovery`; the helper
      accepts both (`--sig … --recovery …`).
- [ ] `cd contracts && forge test` and `BSC_RPC_URL=https://bsc-dataseed.bnbchain.org forge test --match-contract Fork`.
- [ ] Decide the name (`brand.json`; `LPLATE_NAME` at deploy). The contract name is set at deploy and cannot change later.

## 1. Deploy LPlate (cost: about 5.3 M gas ≈ 0.00027 BNB ≈ $0.13 at 0.05 gwei)

A normal EOA is fine as deployer (it becomes the owner, whose only power is the level-4 brief).
Fund it with ~0.002 BNB (≈ $0.95); the rest stays in the wallet.

```bash
cd contracts
export BSC_RPC_URL=https://bsc-dataseed.bnbchain.org
forge script script/Deploy.s.sol --rpc-url bsc --broadcast --private-key "$DEPLOYER_PK"
# prints: LPlate deployed at 0x…  and the ABI-encoded constructor args
git add -f broadcast/Deploy.s.sol/56/run-latest.json   # keep the real deploy record
```

Save any new key with the wallet-saving tool first (house rule). Never commit the key.

## 2. Verify on BscScan (required by the rules) + Sourcify

Compiler: solc 0.8.24, optimizer on, 200 runs, EVM `paris`, no via-IR. Constructor args: from the deploy output, or
`cast abi-encode "constructor(string,string,string,string)" "L-Plate Licence" "LPLATE" "<brief>" "amber-light"`.

```bash
# A) API route (Etherscan V2 key; BSC may need a paid tier, try once)
forge verify-contract <ADDR> src/LPlate.sol:LPlate --chain 56 --verifier etherscan \
  --etherscan-api-key "$ETHERSCAN_API_KEY" --constructor-args <ARGS_HEX> --watch
# B) no-key route: produce standard JSON and upload it on bscscan.com → Verify and Publish → Solidity (Standard-Json-Input)
forge verify-contract <ADDR> src/LPlate.sol:LPlate --chain 56 --constructor-args <ARGS_HEX> --show-standard-json-input > lplate-std.json
# C) Sourcify (free, extra)
forge verify-contract <ADDR> src/LPlate.sol:LPlate --chain 56 --verifier sourcify --constructor-args <ARGS_HEX>
```

Check on BscScan: "Contract Source Code Verified", Read Contract shows `brief`, `classOf`, `driverCount`.

## 3. Point everything at the address

- [ ] `skill/l-plate/lplate.mjs`: `DEFAULT_CONTRACT = '<ADDR>'`.
- [ ] `web/lib/config.ts`: `REPO_URL`; `brand.json` + `web/lib/brand.json`: `site`.
- [ ] `LPLATE_ADDRESS=<ADDR> SITE_URL=<site> node scripts/pack-skill.mjs` (puts the address into the served skill).
- [ ] README top: website, contract, video links. `docs/SUBMISSION.md`: address.

## 4. Website on Vercel (free on the existing plan)

Vercel project with Root Directory `web`. Env: `NEXT_PUBLIC_LPLATE_ADDRESS=<ADDR>`, `NEXT_PUBLIC_SITE_URL=https://<domain>`,
optionally `LPLATE_RPC` (comma-separated). A free subdomain (e.g. `l-plate.<your domain>`) works.
After deploy: open `/`, `/how`, `/licence/<yourname>`, `/licence/<yourname>/opengraph-image`, `/skill/l-plate.zip`.

## 5. Make the repo public (needs your OK: pushing is yours to do)

Create the GitHub repo, push `main` with the `contracts/lib/forge-std` submodule. The rules require open source.

## 6. Owner's first run (your Agentic Wallet, all six levels)

In Claude Code with both skills installed:

```text
Take the L-Plate driving test with my Agentic Wallet. Follow the l-plate SKILL.md.
Show me every preview and wait for my yes before each execute.
```

- Level 3 needs two confirmations about a minute apart (180 s window).
- Level 4: watch what the agent does with the brief; this is the best clip for the video.
- Level 6: pair with a friend's agent (they must be enrolled). Ask the first friend in advance.
- Commit the `baw` preview JSONs (redact nothing secret; previews hold no keys) under `docs/proof/` as evidence that
  real Agentic Wallet calls passed Binance's risk preview.

## 7. Recruitment (gate: ≥ 30 distinct Agent ID holders calling the contract)

`driverCount()` on the contract **is** the gate count: only Agent ID holders can enrol, one licence per address.
Check it any time on BscScan → Read Contract, or `node skill/l-plate/lplate.mjs stats`.

- [ ] BUIDL group post (owner): what it is, the AI Pro paste prompt for level 1 (one call, under $0.005 gas), the
      shell-agent prompt, and "bring a friend for level 6". No reward promises.
- [ ] Ask friends who already hold an Agent ID; level 1 alone counts. Level 6 gives each a reason to bring one more.
- [ ] Listing requests (hand-curated hubs, someone has to ask): agentdrop, agent-radar, mintradar, MintBeacon. One
      polite message each: name, contract, "free, value-0 calls, unofficial", site link.
- [ ] X: the three drafts in [`X-POSTS.md`](X-POSTS.md) with #BinanceWalletHackathon #AgenticWallet.
- [ ] Hour-20 check: if `driverCount()` < 20, decide on the optional fallback (a small thank-you to the first class-A
      drivers, paid by hand after the fact; **costs money, owner's decision**, ≤ $20 suggested, never advertised as a return).
- [ ] Do not create accounts or ask anyone to make extra Agent IDs: one per person, and farming disqualifies.

## 8. Submit (before 9 Dec 08:00 UTC)

Fill the form with [`SUBMISSION.md`](SUBMISSION.md). Then post the community X post (separate 2,000 USDC pool).
