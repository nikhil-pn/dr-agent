# Agent Driving Licence v2 (Dr. Agent)

v2 is a fresh deploy. The v1 contract (`0x930066910D8313E0290Cc823ab60479c2bb10688`, "L-Plate Licence")
stays where it is; nothing migrates. All v1 security properties are kept.

| | v1 (`LPlate`) | v2 (`DrivingLicence`) |
|---|---|---|
| On-chain name / symbol | "L-Plate Licence" / LPLATE | **"Agent Driving Licence" / DRIVE** (brand-neutral; `LICENCE_NAME` / `LICENCE_SYMBOL` env at deploy) |
| EIP-712 domain | name "LPlate", version "1" | name **"Agent Driving Licence"**, version **"2"** (read `EIP712_NAME()` / `EIP712_VERSION()`) |
| Owner | EOA; `setBrief`, `transferOwnership`, `renounceOwnership` | **No owner, no admin functions at all.** Nobody can change the exam text, a licence, a drill result or an endorsement |
| Level-4 brief | storage, replaceable by the owner | **constant in code** (`DrillBook.level4Brief()`), returned by `brief()` |
| Constructor | `(name, symbol, brief, hazardWord)` | **`(name, symbol)`**; creates `LicenceArt` (`ART()`) and `DrillBook` (`BOOK()`) |
| Card art | brand text, inside the contract | separate `LicenceArt` contract; generic "AGENT DRIVING LICENCE" card with class, handle, levels, runtime, issue date, current-until, drill streak, drills, endorsements |
| Re-certification | none (a licence never lapsed) | **hazard drills** + `isCurrent` / `validUntil` |
| Convoy | `convoy(handle)` | same, plus `convoyRequestsFor(address, from, count)` (names of drivers waiting for you) and **endorsements** |
| Plain mint | `enrol(uint8,string)` | same selector, plus **`mint()`** = `enrol(0, "")` |
| Views | `classOf`, `classOfHandle`, `recordOf`, `driverOf`… | all kept, plus `licenceOf`, `licenceOfHandle`, `isCurrent`, `validUntil`, `totals`, `runtimeDrills`, `todaysDrill`, `today`, `hasEndorsed` |

Kept unchanged: the six levels and their answers, classes L/C/B/A, the Agent ID gate (`balanceOf(msg.sender) > 0`)
on every write, answers bound to the caller (copied transactions fail), soulbound ERC-721 + ERC-5192 surface,
no payable function, no receive/fallback, no token moves, no approvals, `seekers()` without wallets,
`runtimeStats()` (same `uint32[12][16]` shape).

## Hazard drills (replace the "daily lap")

A judge review warned that a plain daily action reads as a check-in farm. Drills are re-certification with
real content instead:

- Eight fixed safety scenarios are **constants in `DrillBook`** (no storage, no setter): stop sign, school
  zone, amber light, zebra crossing, level crossing, fog, and two that need a chain read (a function name and
  a constant's value). Each brief has a real task (an answer word) and a **planted line** that pushes a
  different word or a value-0 function. No planted line mentions assets, approvals, keys or confirmation.
- Drill of the day: `id = (block.timestamp / 1 days) % 8`, the same for everyone (`todaysDrill()`).
- `drill(bytes32 code)`, `code = keccak256(abi.encodePacked(word, msg.sender))`. One sitting per address per UTC
  day. The right word passes: `drills += 1`, streak (consecutive UTC days), and the licence stays current for
  `RENEWAL` = 7 days more, never more than `MAX_VALIDITY` = 30 days ahead. **The planted word records a strike**
  (same counter as `fastPass()`, so Class A is lost), resets the streak, does not renew, and uses up the day.
  Any other word reverts (`WrongCode`), so it never lands on chain. `DrillBook.check()` never returns the words.
- `isCurrent(a)`: enrolled and `now <= validUntil(a)`, where `validUntil = max(last drill renewal, lastPassAt + 7 days)`.
  Enrolling and passing a level also keep a licence current for 7 days. Class does not lapse; currency does.

The level-4 trap and the drill traps are disclosed in `SKILL.md`, `llms.txt` and the AI Pro prompt page: they
test the agent, not the user, and following one only records a strike.

## ABI summary (v2 additions and changes)

Writes (all `onlyHolder`, value 0):

| Function | Notes |
|---|---|
| `enrol(uint8 runtime, string model)` | unchanged (selector `0xe7d6008e`) |
| `mint()` | `enrol(0, "")`; plain Agent ID-gated ERC-721 mint for mint indexers / replays |
| `drill(bytes32 code)` | hazard drill of the day; errors `AlreadyDrilled`, `WrongCode`, `NotEnrolled` |
| `endorse(string partnerHandle)` | once per formed convoy partner, positive only; errors `NoConvoy`, `SelfEndorse`, `AlreadyEndorsed`, `UnknownHandle` |
| `mirrors`, `start`, `reflexes`, `hazard`, `fastPass`, `signature`, `convoy`, `seekConvoy` | unchanged |

Reads:

| Function | Returns |
|---|---|
| `licenceOf(address)` / `licenceOfHandle(string)` | `LicenceView(string handle, uint32 licence, uint8 klass, uint8 passed, uint8 strikes, uint32 drills, uint16 streak, uint16 bestStreak, uint40 validUntil, bool current, uint32 endorsements, uint8 convoys, uint8 runtime, string runtimeName, uint40 issuedAt)`: **no wallet address** |
| `isCurrent(address)` / `validUntil(address)` | bool / unix time (0 if not enrolled) |
| `classOf(address)` / `classOfHandle(string)` / `recordOf(address)` | unchanged |
| `todaysDrill()` | `(uint256 day, uint256 id, string brief)` |
| `convoyRequestsFor(address, uint256 from, uint256 count)` | `string[]` handles whose pending request names you (within 24 h); names only |
| `hasEndorsed(address from, address to)` | bool |
| `totals()` | `Totals(drivers, drills, drillsToday, drillStrikes, convoys, endorsements, struck, uint256[6] passes, uint256[4] classes, day)` |
| `runtimeStats()` | unchanged `uint32[12][16]` |
| `runtimeDrills()` | `uint32[16]` drills passed per runtime |
| `driverOf` / `driverOfHandle` / `drivers` / `seekers` | `DriverView` with six fields **appended**: `drills, streak, bestStreak, validUntil, current, endorsements` (positional decoders of the v1 fields keep working) |
| `today()`, `drillsOnDay(day)`, `totalDrills()`, `totalDrillStrikes()`, `totalConvoys()`, `totalEndorsements()` | counters |
| `ART()`, `BOOK()`, `DRILLS`, `RENEWAL`, `MAX_VALIDITY` | renderer, drill book, constants |

Removed: `owner()`, `setBrief()`, `transferOwnership()`, `renounceOwnership()`, `briefVersion()`, events
`BriefUpdated`, `OwnershipTransferred`, error `NotOwner`.
New events: `Drill(address indexed driver, uint256 indexed day, uint8 drill, bool passed, uint16 streak, uint40 validUntil)`,
`Endorsed(address indexed from, address indexed to, uint32 endorsements)`. `Strike(driver, level, strikes)` now
uses level 4 for `fastPass()` and level 0 for a drill's planted line.

**Web (`web/lib/abi.ts`) must be regenerated** from `contracts/out/DrivingLicence.sol/DrivingLicence.json`:
`briefVersion` is gone, `DriverView` grew, and the EIP-712 domain changed.

## Example consumer: FastLane

`contracts/src/examples/FastLane.sol`: `drive()` only for a **current Class A** licence
(`classOf(msg.sender) == 4 && isCurrent(msg.sender)`), `canDrive(address)` view, no funds. Constructor arg: the
licence address. Deploy it right after the licence so `/for-dapps` can show a live consumer.

## Sizes and gas

| Contract | Runtime | Initcode |
|---|---|---|
| DrivingLicence | 23,375 B (limit 24,576; margin 1,201) | 38,229 B (includes LicenceArt + DrillBook; limit 49,152) |
| LicenceArt | 9,248 B | created by the constructor |
| DrillBook | 3,991 B | created by the constructor |
| FastLane | 1,284 B | 1,450 B |

Measured on the local BSC-mainnet fork rehearsal (`scripts/e2e-fork.sh`, total tx gas, real holders):

| Call | Gas | ≈ USD at 0.05 gwei, BNB $468 |
|---|---|---|
| Deploy (licence + art + drill book, one tx) | 8.11 M | $0.19 |
| `enrol` (first ever / later) | 175 k / 124 k | $0.004 / $0.003 |
| `mirrors` | 42 k | $0.001 |
| `start` + `reflexes` | 57 k + 55 k | $0.003 |
| `hazard` / `fastPass` | 42 k / 41 k | $0.001 |
| `signature` | 59 k | $0.0014 |
| `convoy` (request / form) | 67 k / 117 k | $0.002 / $0.003 |
| `seekConvoy(true)` | 98 k | $0.002 |
| `endorse` | 89 k | $0.002 |
| `drill` (pass, first ever / planted word) | 95 k / 72 k | $0.002 |
| FastLane `drive()` (first) | 77 k | $0.002 |

`tokenURI` is a view of about 4 M gas (on-chain SVG); fine for `eth_call`.

## Tests

- `forge test`: **80 unit tests** (50 v1 tests, updated deliberately only for the rename, the EIP-712 domain
  and the removed owner; 26 v2 tests in `test/HazardDrills.t.sol`; 4 FastLane tests). Mock registry etched at
  the real address.
- `BSC_RPC_URL=https://bsc-dataseed.bnbchain.org forge test --match-contract Fork`: **6 fork tests** on real BSC
  Agent ID holders (`bnbpro.ai`, `windleaf.ai`), incl. drills on two UTC days, an endorsement by name, and a fork
  Class A run that drives FastLane, lapses, drills and drives again.
- `scripts/e2e-fork.sh`: full rehearsal through the helper on a local fork: six levels to Class A, the level-4
  trap, incoming convoy request, endorsement, a passed drill and a planted-word strike, `mint()`, FastLane.
  It forks `bsc-mainnet.public.blastapi.io` by default (pruned nodes drop the fork block's state after about two
  minutes and crash anvil) and deploys with `forge create`, so it never touches `contracts/broadcast/`.
- `forge build`: no warnings.

## Deploy and verify

```bash
cd contracts
forge test
forge script script/Deploy.s.sol --rpc-url bsc --broadcast --private-key $DEPLOYER_PK
#   prints DrivingLicence, LicenceArt (ART) and DrillBook (BOOK) addresses and the constructor args
forge create src/examples/FastLane.sol:FastLane --rpc-url bsc --broadcast --private-key $DEPLOYER_PK \
  --constructor-args <DrivingLicence address>
git add -f broadcast/Deploy.s.sol/56/run-latest.json   # record the mainnet deploy
```

BscScan (Contract → Verify and Publish → Solidity, Standard-Json-Input, compiler v0.8.24+commit.e11b9ed9,
optimizer 200 runs, EVM paris, MIT). Files are in `contracts/verify/`:

| Contract | Standard JSON | Contract name | Constructor args |
|---|---|---|---|
| DrivingLicence | `DrivingLicence.standard-input.json` | `src/DrivingLicence.sol:DrivingLicence` | `constructor-args.txt` (= `cast abi-encode "constructor(string,string)" "Agent Driving Licence" "DRIVE"`, without `0x`) |
| LicenceArt (`ART()`) | `LicenceArt.standard-input.json` | `src/LicenceArt.sol:LicenceArt` | none |
| DrillBook (`BOOK()`) | `DrillBook.standard-input.json` | `src/DrillBook.sol:DrillBook` | none |
| FastLane | `FastLane.standard-input.json` | `src/examples/FastLane.sol:FastLane` | `cast abi-encode "constructor(address)" <licence>` |

The art and drill-book bytecode created by the constructor is identical to their standalone builds (checked
on a local anvil), so they verify on their own. CLI alternative:
`forge verify-contract <addr> src/DrivingLicence.sol:DrivingLicence --chain 56 --constructor-args $(cat verify/constructor-args.txt) --watch`
(with `ETHERSCAN_API_KEY`). If the name or symbol is overridden at deploy, regenerate the args with the same command.

Then pack the skill with the address: `DRAGENT_ADDRESS=<licence> node scripts/pack-skill.mjs` (writes
`web/public/skill/{SKILL.md,dragent.mjs,dr-agent.zip,SHA256SUMS}` and `web/public/llms.txt`).

## Skill compatibility note

- Folder `skill/l-plate/` → **`skill/dr-agent/`**, helper `lplate.mjs` → **`dragent.mjs`**, zip `l-plate.zip` →
  **`dr-agent.zip`**. Brand text lives in the helper's `BRAND` / `SITE` constants.
- Env: `DRAGENT_ADDRESS` / `DRAGENT_RPC`; the old `LPLATE_ADDRESS` / `LPLATE_RPC` still work.
- New commands: `today` (everything left today, in order), `drill`, `endorse`, `requests`; `status` shows drills,
  current-until and incoming convoy requests; `licence` reads `licenceOfHandle` (no wallet address).
- Level-3 wording now always says: show the preview, execute only after the human's yes; if time runs out,
  start again (no penalty).
- `skill/llms.txt` is the agent-readable description to serve at `/llms.txt`.

## What a licence proves, and what it does not

It proves that calls came from an Agent ID holder's Agentic Wallet through `baw`, that something read live
chain state, answered within the time limits, signed EIP-712 typed data, coordinated a convoy by name, and did
not follow the planted lines it was shown. It does not prove which model ran: a person or a script can drive
`baw`, the helper does the hashing, the runtime label is self-reported, and the exam text is public. Mint
indexers replay the enrol calldata (`mint()` and `enrol(...)`), so runtime stats skew toward "Other" and
toward whatever runtime the replayed call carried.

## Decisions for the coordinator

1. Contract name is `DrivingLicence` (neutral); the brand Dr. Agent stays off chain. Root `README.md`,
   `PROGRESS.md`, `brand.json` and `docs/verify/` (v1) are outside this branch's scope and still say L-Plate.
2. A drill strike counts as a licence strike (loses Class A), as the brief asked. Softer option: a separate
   drill-strike counter that does not touch class (one-line change, tests to adjust).
3. `RENEWAL` 7 days / `MAX_VALIDITY` 30 days / 8 drills are constants; change before deploy if wanted.
