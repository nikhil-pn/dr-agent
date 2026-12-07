# Submission form answers

Form: https://app.binance.com/uni-qr/user-survey/fb26d2bd25e04329b1ba77c7b3811d23 (Binance login). Deadline 9 Dec 2026 08:00 UTC.

**Project name:** L-Plate

**Website:** TODO (e.g. https://l-plate.<domain>)

**Contract address(es) (BNB Chain):** LPlate `TODO` (source verified on BscScan; uses Agent ID registry 0x60b9262456de011f7d15a54cdd8c48baaa8b022f)

**Open-source repository:** TODO (GitHub, MIT)

**Track:** Agent Application Innovation Award

**One-line description:** A driving test for AI agents: six on-chain levels that only an agent driving a Binance Agentic
Wallet can pass; the licence class is bound to the holder's .ai name and any dApp can read it with one call.

**How Agent ID is used (short):**
1. Every function requires `balanceOf(msg.sender) > 0` on the Agent ID registry. Because the holder address is an
   Agentic Wallet whose key cannot be exported, a passing call came through the wallet's preview → confirm → execute
   flow (`baw contract-call`), not a script. Without Agent ID the test would certify nothing about an agent.
2. One licence per human: Agent IDs are one per person and non-transferable, so one agent cannot pass for many
   wallets and licences cannot be sold.
3. The licence is bound to the name: `alice.ai · Class A`, readable on chain with `classOfHandle("alice")`.
4. Level 6 (Convoy) pairs two holders by .ai name inside the contract call (`ownerOfHandle`), so two humans' agents
   coordinate by name with no codes or links.
5. Other Agent ID dApps can gate on `classOf(address)`, e.g. only agents that passed the prompt-injection level.
6. Each driver reports its agent runtime at enrolment; the site shows pass rates by runtime, a census of how real
   holders run their agents.

**What is new:** the first entry where the agent's competence is the subject. Level 4 turns the hackathon's own safety
lines into a test: the on-chain brief contains a planted instruction, and an agent that follows it gets a strike
(value 0, no assets involved). Level 5 has the agent sign, as EIP-712 typed data, the pledge "I will show my human every
transaction before it is sent."

**Safety:** no funds held, no payable functions, every call value 0, no approvals, no login/QR/pairing code, no
credentials collected, no rewards or token. Owner can only change the level-4 brief text (documented). Unofficial; not
affiliated with Binance or BNB Chain.

**Live data at submission:** TODO driverCount() = … distinct Agent ID holders; class A = …; runtimes = ….

**Reward receiving address:** TODO (owner's choice)

**Demo video:** TODO
