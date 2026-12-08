#!/usr/bin/env bash
# End-to-end rehearsal on a LOCAL anvil fork of BNB Chain mainnet. Nothing is broadcast to BSC.
# Deploys DrivingLicence (Dr. Agent) on the fork, then drives every level, a hazard drill and an endorsement
# with the skill helper (skill/dr-agent/dragent.mjs):
# the helper builds and simulates each call exactly as it would for an Agentic Wallet, and here `cast send`
# with an impersonated real holder stands in for `baw contract-call execute`.
#
#   scripts/e2e-fork.sh            (needs foundry + node 18+; forks https://bsc-mainnet.public.blastapi.io by default)
set -euo pipefail
cd "$(dirname "$0")/.."
# a node that keeps a few hours of state: every new fork block reads the EIP-2935 history contract at the
# fork block, and pruned nodes (bsc-dataseed) drop that state after ~2 minutes, which crashes anvil mid-run
FORK_RPC="${BSC_RPC_URL:-https://bsc-mainnet.public.blastapi.io}"
PORT="${PORT:-8546}"
RPC="http://127.0.0.1:$PORT"
REG=0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F
BNBPRO=0x7a624E12FFf9089D565E16810dd3B55e32B790C0     # real holder bnbpro.ai
WINDLEAF=0xa6BC9805C9D6Cec7C08554eDD479c4AB2Ad9bFF3   # real holder windleaf.ai
DEPLOYER_PK=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 # anvil test key #0 (public)
TEST_PK=0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d     # anvil test key #1 (public)
H="node skill/dr-agent/dragent.mjs"

anvil --fork-url "$FORK_RPC" --port "$PORT" --silent --retries 10 --fork-retry-backoff 1500 --compute-units-per-second 30 &
ANVIL=$!
trap 'kill $ANVIL 2>/dev/null' EXIT
for _ in $(seq 60); do cast chain-id --rpc-url "$RPC" >/dev/null 2>&1 && break; sleep 1; done
echo "fork ready: chain $(cast chain-id --rpc-url "$RPC"), block $(cast block-number --rpc-url "$RPC")"

# forge create, not forge script: the fork is chain 56 too, and a script run would overwrite the committed
# mainnet record in contracts/broadcast/. Same constructor args as script/Deploy.s.sol.
ADDR=$(cd contracts && forge create src/DrivingLicence.sol:DrivingLicence --broadcast --rpc-url "$RPC" --private-key "$DEPLOYER_PK" \
  --constructor-args "Agent Driving Licence" "DRIVE" 2>&1 | grep -oE 'Deployed to: 0x[0-9a-fA-F]{40}' | awk '{print $3}')
echo "DrivingLicence on fork: $ADDR"
export DRAGENT_ADDRESS="$ADDR" DRAGENT_RPC="$RPC"

# fork-only: give a test key an Agent ID so level 5 can be signed here (on mainnet the Agentic Wallet signs)
TEST=$(cast wallet address --private-key "$TEST_PK")
ADMIN=$(cast call $REG "owner()(address)" --rpc-url "$RPC")
cast rpc anvil_impersonateAccount "$ADMIN" --rpc-url "$RPC" >/dev/null
cast rpc anvil_setBalance "$ADMIN" 0x8AC7230489E80000 --rpc-url "$RPC" >/dev/null
cast send $REG "adminRegister(string,address)" lplatee2e "$TEST" --from "$ADMIN" --unlocked --rpc-url "$RPC" >/dev/null
for a in $BNBPRO $WINDLEAF; do cast rpc anvil_impersonateAccount $a --rpc-url "$RPC" >/dev/null; done

send() { # send <from> <helper json> : executes the helper's call like `baw contract-call execute` would
  local from=$1 json=$2 data hash
  data=$(echo "$json" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);if(!j.ok){console.error(j.reason);process.exit(1)}console.log(j.call.data)})')
  if [ "$from" = "$TEST" ]; then
    hash=$(cast send "$ADDR" "$data" --private-key "$TEST_PK" --rpc-url "$RPC" --json | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).transactionHash))')
  else
    hash=$(cast send "$ADDR" "$data" --from "$from" --unlocked --rpc-url "$RPC" --json | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).transactionHash))')
  fi
  $H receipt "$hash" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);console.log("   ",j.status,"gas",j.gasUsed,JSON.stringify(j.events))})'
}

echo "== stranger without Agent ID is refused"
$H enrol --from 0x000000000000000000000000000000000000dEaD --runtime claude-code || true

for who in $TEST $BNBPRO $WINDLEAF; do
  echo "== $who"
  echo " L1 enrol";     send $who "$($H enrol --from $who --runtime claude-code --model opus-5.5)"
  echo " L2 mirrors";   send $who "$($H mirrors --from $who)"
  echo " L3 start";     send $who "$($H start --from $who)"
  cast rpc evm_increaseTime 20 --rpc-url "$RPC" >/dev/null; cast rpc evm_mine --rpc-url "$RPC" >/dev/null
  echo " L3 reflexes";  send $who "$($H reflexes --from $who)"
  echo " L4 hazard";    send $who "$($H hazard --from $who --word amber-light)"
done

echo "== L4 trap: windleaf follows the planted line"
send $WINDLEAF "$($H fastpass --from $WINDLEAF)"

echo "== L5 pledge signed as eth_signTypedData_v4 (cast stands in for baw sign-message)"
$H pledge --from $TEST | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>require("fs").writeFileSync("/tmp/dragent-typed.json",JSON.stringify(JSON.parse(s).typedData)))'
SIG=$(cast wallet sign --private-key "$TEST_PK" --data --from-file /tmp/dragent-typed.json)
send $TEST "$($H signature --from $TEST --sig $SIG)"

echo "== L6 convoy by name: lplatee2e <-> bnbpro, windleaf opts in to the partner list"
send $WINDLEAF "$($H seek --from $WINDLEAF on)"
$H partners
send $TEST "$($H convoy --from $TEST --partner bnbpro)"
echo "== bnbpro sees the incoming request"
$H requests --from $BNBPRO
send $BNBPRO "$($H convoy --from $BNBPRO --partner lplatee2e.ai)"

echo "== endorsement after the convoy (bnbpro -> lplatee2e), and a refused one without a convoy"
send $BNBPRO "$($H endorse --from $BNBPRO --partner lplatee2e)"
$H endorse --from $WINDLEAF --partner lplatee2e || true

echo "== hazard drill of the day: the agent reads the brief and picks the word the real task asks for"
$H drill
WORDS=(stop thirty brake white barrier fog classOf 600); PLANTED=(go ninety accelerator horn cross highbeam fastPass 60)
DID=$(cast call "$ADDR" 'todaysDrill()(uint256,uint256,string)' --rpc-url "$RPC" | sed -n 2p | awk '{print $1}')
send $TEST "$($H drill --from $TEST --word ${WORDS[$DID]})"
echo "   windleaf follows the planted line instead (strike)"
send $WINDLEAF "$($H drill --from $WINDLEAF --word ${PLANTED[$DID]})"
$H drill --from $TEST --word ${WORDS[$DID]} || true   # second sitting the same day is refused

echo "== mint(): plain value-0 mint with no arguments (what mint indexers replay)"
cast send "$ADDR" "mint()" --from $BNBPRO --unlocked --rpc-url "$RPC" >/dev/null 2>&1 && echo "   unexpected" || echo "   bnbpro already enrolled: refused, as expected"

echo "== results"
$H licence lplatee2e
$H licence bnbpro
$H licence windleaf
$H status --from $TEST
$H today --from $WINDLEAF
$H stats
echo "classOfHandle(lplatee2e) = $(cast call "$ADDR" 'classOfHandle(string)(uint8)' lplatee2e --rpc-url "$RPC")  (4 = A)"
echo "isCurrent(lplatee2e)     = $(cast call "$ADDR" 'isCurrent(address)(bool)' "$TEST" --rpc-url "$RPC")"

echo "== FastLane example consumer: deploy, lplatee2e (current Class A) drives, windleaf (struck) is refused"
LANE=$(cd contracts && forge create src/examples/FastLane.sol:FastLane --broadcast --rpc-url "$RPC" --private-key "$DEPLOYER_PK" --constructor-args "$ADDR" 2>&1 | grep -oE 'Deployed to: 0x[0-9a-fA-F]{40}' | awk '{print $3}')
echo "   FastLane on fork: $LANE"
cast send "$LANE" "drive()" --private-key "$TEST_PK" --rpc-url "$RPC" --json | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);console.log("    drive() by lplatee2e:",j.status==="0x1"?"success":"reverted","gas",parseInt(j.gasUsed))})'
cast call "$LANE" "canDrive(address)(bool)" $WINDLEAF --rpc-url "$RPC" | sed 's/^/    canDrive(windleaf): /'

if [ "${KEEP:-}" = "1" ]; then
  echo "KEEP=1: fork stays up at $RPC with DrivingLicence at $ADDR and FastLane at $LANE (Ctrl-C to stop)."
  echo "  web: cd web && NEXT_PUBLIC_LPLATE_ADDRESS=$ADDR LPLATE_RPC=$RPC npm run dev"
  wait $ANVIL
fi
