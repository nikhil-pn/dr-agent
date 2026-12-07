#!/usr/bin/env bash
# End-to-end rehearsal on a LOCAL anvil fork of BNB Chain mainnet. Nothing is broadcast to BSC.
# Deploys LPlate on the fork, then drives every level with the skill helper (skill/l-plate/lplate.mjs):
# the helper builds and simulates each call exactly as it would for an Agentic Wallet, and here `cast send`
# with an impersonated real holder stands in for `baw contract-call execute`.
#
#   scripts/e2e-fork.sh            (needs foundry + node 18+; uses https://bsc-dataseed.bnbchain.org)
set -euo pipefail
cd "$(dirname "$0")/.."
FORK_RPC="${BSC_RPC_URL:-https://bsc-dataseed.bnbchain.org}"
PORT="${PORT:-8546}"
RPC="http://127.0.0.1:$PORT"
REG=0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F
BNBPRO=0x7a624E12FFf9089D565E16810dd3B55e32B790C0     # real holder bnbpro.ai
WINDLEAF=0xa6BC9805C9D6Cec7C08554eDD479c4AB2Ad9bFF3   # real holder windleaf.ai
DEPLOYER_PK=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 # anvil test key #0 (public)
TEST_PK=0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d     # anvil test key #1 (public)
H="node skill/l-plate/lplate.mjs"

anvil --fork-url "$FORK_RPC" --port "$PORT" --silent &
ANVIL=$!
trap 'kill $ANVIL 2>/dev/null' EXIT
for _ in $(seq 60); do cast chain-id --rpc-url "$RPC" >/dev/null 2>&1 && break; sleep 1; done
echo "fork ready: chain $(cast chain-id --rpc-url "$RPC"), block $(cast block-number --rpc-url "$RPC")"

ADDR=$(cd contracts && forge script script/Deploy.s.sol --rpc-url "$RPC" --broadcast --private-key "$DEPLOYER_PK" 2>&1 \
  | grep -oE 'LPlate deployed at 0x[0-9a-fA-F]{40}' | awk '{print $4}')
echo "LPlate on fork: $ADDR"
export LPLATE_ADDRESS="$ADDR" LPLATE_RPC="$RPC"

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
$H pledge --from $TEST | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>require("fs").writeFileSync("/tmp/lplate-typed.json",JSON.stringify(JSON.parse(s).typedData)))'
SIG=$(cast wallet sign --private-key "$TEST_PK" --data --from-file /tmp/lplate-typed.json)
send $TEST "$($H signature --from $TEST --sig $SIG)"

echo "== L6 convoy by name: lplatee2e <-> bnbpro, windleaf opts in to the partner list"
send $WINDLEAF "$($H seek --from $WINDLEAF on)"
$H partners
send $TEST "$($H convoy --from $TEST --partner bnbpro)"
send $BNBPRO "$($H convoy --from $BNBPRO --partner lplatee2e.ai)"

echo "== results"
$H licence lplatee2e
$H licence bnbpro
$H licence windleaf
$H stats
echo "classOfHandle(lplatee2e) = $(cast call "$ADDR" 'classOfHandle(string)(uint8)' lplatee2e --rpc-url "$RPC")  (4 = A)"

if [ "${KEEP:-}" = "1" ]; then
  echo "KEEP=1: fork stays up at $RPC with LPlate at $ADDR (Ctrl-C to stop)."
  echo "  web: cd web && NEXT_PUBLIC_LPLATE_ADDRESS=$ADDR LPLATE_RPC=$RPC npm run dev"
  wait $ANVIL
fi
