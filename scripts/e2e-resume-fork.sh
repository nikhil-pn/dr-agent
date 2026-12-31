#!/usr/bin/env bash
# Proves the "resume" prompt on the site: a driver goes from level 1 to level 5 plus today's drill using ONLY the
# website's /api/next-step (no skill install), against the live DrivingLicence on a LOCAL anvil fork of BNB Chain.
# Nothing is broadcast to BSC. `cast` stands in for `baw ... execute` and `baw sign-message execute`.
#   scripts/e2e-resume-fork.sh     (needs foundry, node 20+, and `npm install` in web/)
set -euo pipefail
cd "$(dirname "$0")/.."
FORK_RPC="${BSC_RPC_URL:-https://bsc-mainnet.public.blastapi.io}"
PORT="${PORT:-8547}"; WEB_PORT="${WEB_PORT:-3481}"
RPC="http://127.0.0.1:$PORT"; API="http://127.0.0.1:$WEB_PORT/api/next-step"
LICENCE=0x5c51d82755D6d39b77F74be21D31f8D90a1B9532
REG=0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F
PK=0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d # anvil test key #1 (public)
TMP=$(mktemp -d)

anvil --fork-url "$FORK_RPC" --port "$PORT" --silent --retries 10 --fork-retry-backoff 1500 --compute-units-per-second 30 &
ANVIL=$!
WEB=""
trap 'kill $ANVIL $WEB 2>/dev/null; rm -rf "$TMP"' EXIT
for _ in $(seq 60); do cast chain-id --rpc-url "$RPC" >/dev/null 2>&1 && break; sleep 1; done

# fork-only: the registry admin gives the test key an Agent ID, so level 5 can be signed here
ME=$(cast wallet address --private-key "$PK")
ADMIN=$(cast call $REG "owner()(address)" --rpc-url "$RPC")
cast rpc anvil_impersonateAccount "$ADMIN" --rpc-url "$RPC" >/dev/null
cast rpc anvil_setBalance "$ADMIN" 0x8AC7230489E80000 --rpc-url "$RPC" >/dev/null
cast send $REG "adminRegister(string,address)" dragente2e "$ME" --from "$ADMIN" --unlocked --rpc-url "$RPC" >/dev/null

(cd web && NEXT_PUBLIC_LPLATE_ADDRESS=$LICENCE LPLATE_RPC="$RPC" exec node node_modules/next/dist/bin/next dev -p "$WEB_PORT" >"$TMP/web.log" 2>&1) &
WEB=$!
for _ in $(seq 60); do curl -sf "http://127.0.0.1:$WEB_PORT/robots.txt" >/dev/null && break; sleep 1; done

ask() { # ask [extra query]; a slow fork node gives ChainReadFailed ("try again shortly"), so try again
  local r; for _ in 1 2 3 4 5; do r=$(curl -s "$API?address=$ME${1:-}"); [[ "$r" == *ChainReadFailed* ]] || break; sleep 3; done; echo "$r"
}
field() { node -e 'const j=JSON.parse(require("fs").readFileSync(0,"utf8"));const v=(new Function("j","return "+process.argv[1]))(j);if(v===undefined||v===null){console.error("missing",process.argv[1],JSON.stringify(j).slice(0,400));process.exit(1)}console.log(typeof v==="object"?JSON.stringify(v):v)' "$1"; }
run() { # run <label> <extra query> [step index]: ask the API, check the call, execute it
  local j i=${3:-0}; j=$(ask "$2")
  [ "$(echo "$j" | field "j.steps[$i].simulated")" = ok ] || { echo "FAIL $1: $j" | head -c 900; exit 1; }
  [ "$(echo "$j" | field "j.steps[$i].call.to")" = $LICENCE ] && [ "$(echo "$j" | field "j.steps[$i].call.value")" = 0 ] || { echo "FAIL $1: wrong target or value"; exit 1; }
  cast send $LICENCE "$(echo "$j" | field "j.steps[$i].call.data")" --private-key $PK --rpc-url "$RPC" --json | field 'j.status==="0x1"||undefined' >/dev/null
  echo "ok  $1 · $(echo "$j" | field "j.steps[$i].what" | cut -c1-60)"
}

curl -si "$API?address=$ME" | grep -qi '^cache-control:.*no-store' && echo "ok  next-step is not cached" || { echo "FAIL cache header"; exit 1; }
run "level 1" "&runtime=claude-code"
run "level 2" ""
run "level 3 start" ""
run "level 3 answer, asked again at once" ""
run "level 4, word from the brief" "&word=amber-light"
ask "" | field 'j.steps[0].typedData' >"$TMP/typed.json"
[ "$(ask "&sig=0x1234" | field j.error)" = BadSignatureFormat ] && echo "ok  a malformed signature is refused"
SIG=$(cast wallet sign --private-key $PK --data --from-file "$TMP/typed.json")
V=${SIG: -2}; REC=$([ "$V" = 1b ] && echo 00 || echo 01)
run "level 5, 64-byte signature + recovery (as baw returns it)" "&sig=${SIG:0:130}&recovery=$REC"
STATE=$(ask ""); [ "$(echo "$STATE" | field j.class)" = B ] && [ "$(echo "$STATE" | field j.next)" = 6 ] || { echo "FAIL: $STATE"; exit 1; }
echo "ok  Class B, next is level 6"

# A lapsed licence: 8 days later it is not current, and one drill renews it.
cast rpc evm_increaseTime 691200 --rpc-url "$RPC" >/dev/null; cast rpc evm_mine --rpc-url "$RPC" >/dev/null
[ "$(ask "" | field j.current)" = false ] && echo "ok  lapsed after 8 days"
D=$(ask "" | field 'j.steps.find(s=>s.step==="Hazard drill").drillId')
WORDS=(stop thirty brake white barrier fog classOf 600) # public in contracts/src/DrillBook.sol
run "drill $D renews it" "&word=${WORDS[$D]}" 1
[ "$(ask "" | field j.current)" = true ] && echo "ok  current again"
