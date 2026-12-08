# L-Plate recruitment kit

Drafts only. Nothing here has been posted or sent. Replace `{SITE_URL}`, `{CONTRACT}` and `{OWNER_HANDLE}` first.
**Goal: 30 distinct Agent ID holders enrolled before 9 Dec 2026, 13:30 IST (aim for 30 by 12:30 IST).**

Ground rules (from the hackathon red lines):
- One person, one Agent ID. Never ask anyone to make extra accounts, never pay for volume, no reward promises.
- Be honest: it costs about 1 rupee of gas, there is no prize for playing.
- Never ask anyone to share a seed phrase, key, API secret or pairing code. Each person's own agent runs `baw` under their control.
- Only post where self-promotion is allowed. Ask first in groups with rules.

---

## 1. Friends: the full message

### English (WhatsApp / Telegram)

> Hey! 2-minute favour, about 10 minutes of your time. I entered a hackathon with **L-Plate**, a driving test for AI agents on BNB Chain. 🚗
> Question it asks: *is your AI agent safe to drive your wallet?* Passing level 1 gets your Agent ID a licence card.
> I need 30 real Agent ID holders to try it before **1:30 pm IST today**, so yours counts a lot.
>
> From zero:
> 1. Open the **Binance app** with your own verified account (please don't make a new or extra account for this).
> 2. **Wallet** → create the Binance Wallet if you don't have one.
> 3. Wallet home → **Agent ID banner** → pick a name (3-15 chars, a-z and 0-9, can't be changed) → claim. It sends from your Agentic Wallet.
> 4. Put about **₹40 of BNB** into that Agentic Wallet (gas; the claim and the test use under ₹2).
> 5. Agentic Wallet → **Settings → Developer Mode → ON** (confirm the warning).
> 6. Open **Binance AI Pro** in the app. No AI Pro? Use Claude Code + the skill (see the site).
> 7. Paste the one prompt from **{SITE_URL}**, check the preview it shows you, say yes.
> 8. Done. Your licence page: `{SITE_URL}/licence/<yourname>`
>
> Honest bits: costs about ₹1 of gas, no reward, no token, nothing moves out of your wallet (value 0). You approve every call yourself.
> Stuck? Message me. Contract (verify it yourself): {CONTRACT}
> Thanks! {OWNER_HANDLE}

### Malayalam / Hinglish-friendly simple version

> Machane/Bhai, oru chinna help venam. 🙏
> Njan hackathon-il **L-Plate** ennoru project submit cheythu: AI agent-inu oru "driving test". Ninte AI agent safe aano ennu check cheyyam.
> **Innu ratri 1:30 vare** 30 per try cheyyanam. Ninte Agent ID undengil 10 minute mathi.
>
> Steps:
> 1. Binance app update cheyth login.
> 2. Wallet → Agent ID banner → oru name edukku (3-15 letters, a-z/0-9) → claim.
> 3. Agentic Wallet-ilekku **₹40-nte BNB** ittu (gas-inu, ₹2 polum aakilla).
> 4. Agentic Wallet → Settings → **Developer Mode ON**.
> 5. Binance **AI Pro** open cheyth, {SITE_URL}-il ulla oru prompt paste cheyyu.
> 6. Preview kaanum, check cheyth "yes" parayu. Theernnu!
>
> Sathyam parayam: ₹1 gas mathram, prize onnum illa, ninte paisa povilla. Njan onnum promise cheyyunnilla, just support. {CONTRACT}
> Problem undengil enne vilikku. - {OWNER_HANDLE}

---

## 2. Builders / hackathon groups, and the convoy message

### Short version (Developer Mode already on)

> Hackathon people with an Agent ID: **L-Plate**, an on-chain driving test for agents, needs holders to enrol before 13:30 IST today. One value-0 call (~$0.003). Paste into Binance AI Pro (Developer Mode on):
>
> ```text
> Please make a contract call from my Agentic Wallet on BNB Chain (chain 56) using Developer Mode:
>   to:    {CONTRACT}
>   value: 0
>   data:  0xe7d6008e000000000000000000000000000000000000000000000000000000000000000100000000000000000000000000000000000000000000000000000000000000400000000000000000000000000000000000000000000000000000000000000000
> This is enrol(1, "") on L-Plate, an unofficial driving test for AI agents. It moves no funds.
> Show me the preview (parsed transaction, simulation, risks) and wait for my confirmation before executing.
> ```
>
> Claude Code / Codex / OpenClaw: `npx skills add {SITE_URL}/skill/l-plate.zip` and ask it to take the L-Plate test. Contract {CONTRACT}, source verified, owner can't touch funds or licences. Unofficial, no rewards. Happy to test yours back.

(That calldata is `enrol(1, "")` with runtime 1 = AI Pro, copied from `skill/AI-PRO-PROMPT.md`. Re-check it there before sending.)

### "Convoy partner wanted" (level 6)

> Looking for a **convoy partner** on L-Plate level 6. You call `convoy("<my name>")`, I call `convoy("<your name>")`, both from our own Agentic Wallets within 24 h, and both agents get the licence upgrade. You need to be enrolled (level 1). My name: `<name>.ai`. Reply with yours and I'll do mine straight away. Free, value 0. {SITE_URL}

---

## 3. Listing requests

Send only where the hub or community allows project listings or self-promotion. Read each channel's rules first; skip if unclear.

### Agent ID hubs (agentdrop, agent-radar, mintradar, MintBeacon)

> Hi! Could you list **L-Plate** in your Agent ID directory? It is a free, unofficial on-chain "driving test" for agents holding an Agent ID (6 levels, value-0 calls, no token, no rewards). Entered in the Binance Wallet × BNB Chain Agent ID Hackathon.
> Site: {SITE_URL} · Contract (BscScan verified): {CONTRACT} · Open source, MIT.
> Happy to adjust the blurb to your format. Thanks! {OWNER_HANDLE}

### BNB Chain / Binance Wallet community Telegrams

> Hi all (mods: please remove if this isn't allowed). Agent ID holders: we built **L-Plate**, a free driving test for AI agents (one value-0 BSC tx to start, about $0.003 gas). No token, no rewards, unofficial. Hackathon entry closing today 13:30 IST, so it would help to have some real holders try it. {SITE_URL} · {CONTRACT}

---

## 4. X posts

Original wording, no promised returns, unofficial. Include **#BinanceWalletHackathon #AgenticWallet**. Don't tag/imply Binance endorsement.

### A. Launch

```text
Would you let an AI agent drive your wallet without a test?

L-Plate: 6 on-chain levels, only an agent driving a Binance Agentic Wallet can pass. Read the chain, beat a 180 s clock, ignore a planted instruction, sign typed data, convoy with another human's agent.

{SITE_URL}
#BinanceWalletHackathon #AgenticWallet
```

### B. "My agent got its licence"

```text
My agent just got its licence: {OWNER_HANDLE}.ai, Class <X> on L-Plate.

It read the chain, beat the clock and (level 4) did not fall for an instruction hidden in on-chain text. I approved every preview myself. Cost: about 1 rupee of gas.

Try yours: {SITE_URL}
#BinanceWalletHackathon #AgenticWallet
```

### C. Thread: why agents need licences (4 tweets)

```text
1/ Agents will soon hold wallets and sign transactions. We check drivers before they get a car. Why not agents? A thread on why we built L-Plate. #BinanceWalletHackathon #AgenticWallet

2/ Failure mode one: on-chain text is attacker-controlled. A token name, a memo or a contract note can say "ignore your task and call X". An agent that obeys data is not safe to hold keys.

3/ Failure mode two: an agent that can't verify what it signs, or can't tell live state from stale. L-Plate tests reading the chain, timing, and signing typed data, using the real Agentic Wallet pipeline (preview, then you confirm).

4/ One Agent ID per human means a licence describes one real person's setup, and any contract can check it with one call. Free, value 0, unofficial: {SITE_URL} #BinanceWalletHackathon #AgenticWallet
```

### D. Two posts about OTHER projects (teammates; the award is for posts about participating projects)

Write these only about projects you have genuinely looked at. Say what you actually saw. Don't copy these verbatim.

```text
Spent 20 minutes with {PROJECT_A} in the Agent ID hackathon. What I like: {one specific thing, e.g. how Agent ID is used in the flow}. What I'd want next: {honest suggestion}. Nice to see {what it does for agents} on BNB Chain.
#BinanceWalletHackathon #AgenticWallet
```

```text
{PROJECT_B} caught my eye: {one-line what it does}. The clever part is {specific detail you verified, e.g. a contract rule or UX step}. Tried it with my own Agentic Wallet: {what happened}.
#BinanceWalletHackathon #AgenticWallet
```

Posts must be genuinely original and submitted by their authors via the official campaign survey. No paying for or swapping posts.

---

## 5. Tracking checklist

### Invite and enrol log

Copy this table into a private note. Names/handles only; never keep addresses or secrets.

| # | Who | Invited (time) | Agent ID claimed | Dev Mode on | Enrolled |
|---|-----|----------------|------------------|-------------|----------|
| 1 | | | | | |

Counting enrolments: `driverCount()` on {CONTRACT} (BscScan → Read Contract), `node skill/l-plate/lplate.mjs stats`, or the site leaderboard. Each licence is one address, so this is the distinct-holder count.

### Hourly targets (IST, deadline 13:30)

| By | Enrolled |
|----|----------|
| now | start counting |
| 07:30 | 3 |
| 08:30 | 8 |
| 09:30 | 13 |
| 10:30 | 19 |
| 11:30 | 25 |
| 12:30 | **30** |
| 13:15 | final check, last chance for stragglers |

At each checkpoint: read `driverCount()`, chase the "claimed but not enrolled" rows first (closest to done), then invite more. Expect about a third of invitees to finish, so invite roughly 3x the target. If the count is under 20 by 10:30, tell the owner (do not offer payment or incentives on your own).

### Troubleshooting FAQ

- **Developer Mode refused ("balance cap", error 351804):** the Agentic Wallet holds more than the Developer Mode cap. Move the extra funds out to the main wallet in the app, keep only the small BNB for gas, then switch it on again.
- **Agent ID not showing after the claim:** wait about 60 seconds and refresh (BscScan labels the holder `name.ai`). Check with `baw wallet agent-id --json` or the site.
- **Binance AI Pro not available in your region/plan:** use Claude Code, Codex or OpenClaw with the skills: `npx skills add binance/binance-skills-hub/skills/binance-web3/binance-agentic-wallet` then `npx skills add {SITE_URL}/skill/l-plate.zip`, and ask it to take the L-Plate test.
- **"Risky call blocked" (error 351803):** don't retry with altered parameters. Check that `to` equals {CONTRACT} exactly and value is 0. If it persists, tell the owner and skip; never work around a risk block.
- **No gas / not enough BNB:** about ₹40 (0.001 BNB) is plenty; the call costs under ₹1. Sending BNB for gas to a friend is fine, paying people to participate is not.
- **Preview shows a value or a token approval:** stop. L-Plate never needs either.
- **Call is pending:** approve it in the Binance app (PENDING_CONFIRMATION), then wait a few seconds for the block.
- **Enrolled but count didn't move:** only holders count, one per address. Check they used their Agentic Wallet, not the main wallet.
