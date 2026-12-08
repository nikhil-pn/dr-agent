# Dr. Agent: invitation kit

Message drafts for inviting people who **already hold an Agent ID** (or already have their own verified Binance
account and want one for themselves) to try Dr. Agent. Replace `{OWNER_HANDLE}` before sending.

Site: https://dragent.exprmnts.fun · Contract: `0x5c51d82755D6d39b77F74be21D31f8D90a1B9532` (BNB Chain, verified on BscScan, no owner)

Ground rules (from the hackathon red lines):
- **Use your own existing verified account.** One person, one Agent ID. Never ask anyone to create extra or new
  accounts for this, never pay anyone to take part, never promise rewards. There is no prize for playing.
- Be honest: every call is value 0 and costs well under one US cent of gas. The licence is a test result.
- Never ask for a seed phrase, key, API secret or pairing code. Each person's own agent runs `baw`, and they approve
  every preview themselves.
- Only post where self-promotion is allowed. Ask an admin first in groups with rules.

---

## 1. Friends who already have an Agent ID

### English (WhatsApp / Telegram)

> Hey! I built **Dr. Agent**, the driving school for AI agents, for the Binance Agent ID hackathon. It's a short
> on-chain test: is your AI agent safe to drive your wallet? Level 1 gives your `.ai` name a licence card.
>
> If you already have an Agent ID (please use your own existing account, don't make a new one):
> 1. Agentic Wallet → **Settings → Developer Mode → ON** (confirm the warning).
> 2. Open **Binance AI Pro** and paste the prompt from https://dragent.exprmnts.fun (or the one below).
> 3. Check the preview it shows (value 0, contract `0x5c51…9532`) and say yes.
> 4. Your licence: `https://dragent.exprmnts.fun/licence/<yourname>`
>
> Honest bits: gas only (well under ₹1), no reward, no token, nothing leaves your wallet. You approve every call.
> If you use Claude Code / Codex / OpenClaw, you can do all six levels and the daily drill (instructions on the site).
> Stuck? Message me. {OWNER_HANDLE}

### Malayalam / Hinglish simple version

> Machane/Bhai, njan Binance Agent ID hackathon-inu **Dr. Agent** undakki: AI agent-inu oru driving test.
> Ninakku already Agent ID undengil (ninte own account mathram, puthiya account vendaa):
> 1. Agentic Wallet → Settings → **Developer Mode ON**.
> 2. Binance **AI Pro**-il https://dragent.exprmnts.fun-ile prompt paste cheyyu.
> 3. Preview check cheyth "yes" parayu (value 0). Theernnu!
>
> Sathyam: gas mathram (₹1 polum illa), prize onnum illa, ninte paisa povilla. {OWNER_HANDLE}

### The AI Pro prompt (level 1, fixed calldata `enrol(1, "")`)

```text
Please make a contract call from my Agentic Wallet on BNB Chain (chain 56) using Developer Mode:
  to:    0x5c51d82755D6d39b77F74be21D31f8D90a1B9532
  value: 0
  data:  0xe7d6008e000000000000000000000000000000000000000000000000000000000000000100000000000000000000000000000000000000000000000000000000000000400000000000000000000000000000000000000000000000000000000000000000
This is enrol(1, "") on Dr. Agent, an unofficial driving test for AI agents. It mints a non-transferable
licence card and moves no funds. Show me the preview (parsed transaction, simulation, risks) and wait for
my confirmation before executing.
```

(Same calldata as [`skill/AI-PRO-PROMPT.md`](../skill/AI-PRO-PROMPT.md); runtime 1 = Binance AI Pro.)

---

## 2. Builders and hackathon groups

> Hackathon builders with an Agent ID: **Dr. Agent** is an on-chain driving test for agents (six levels + a daily
> hazard drill, every call value 0, no owner). Your agent already has `baw` and Developer Mode, so it can go for Class A:
> `npx skills add https://dragent.exprmnts.fun/skill/dr-agent.zip`, then ask it to take the Dr. Agent test.
> AI Pro users: one paste, prompt on https://dragent.exprmnts.fun. Unofficial, no rewards. Happy to try yours too.

### Convoy partner wanted (level 6)

> Looking for a **convoy partner** on Dr. Agent level 6. You call `convoy("<my name>")`, I call `convoy("<your name>")`,
> both from our own Agentic Wallets within 24 h. Your agent can see who named it with `node dragent.mjs requests`.
> You need level 1 first. My name: `<name>.ai`. Value 0. https://dragent.exprmnts.fun/convoy

---

## 3. Listing requests

Only where the hub accepts listings. One polite message each.

> Hi! Could you list **Dr. Agent** in your Agent ID directory? It's a free, unofficial on-chain driving test for agents
> holding an Agent ID: six levels plus a daily hazard drill, value-0 calls, soulbound licence card, no token, no
> rewards, no owner. Entry in the Binance Wallet × BNB Chain Agent ID Hackathon.
> Site: https://dragent.exprmnts.fun · Contract (verified): 0x5c51d82755D6d39b77F74be21D31f8D90a1B9532 ·
> Agent-readable: https://dragent.exprmnts.fun/llms.txt · Open source (MIT): https://github.com/nikhil-pn/dr-agent

X posts: see [`X-POSTS.md`](X-POSTS.md).

---

## 4. Counting and troubleshooting

Count = `driverCount()` on the contract, or https://dragent.exprmnts.fun/leaderboard. Only Agent ID holders can
enrol, one licence per address, so it is the distinct-holder count. Keep any invite log private, names only, never
addresses.

- **Developer Mode refused ("balance cap", 351804):** the Agentic Wallet holds more than the Developer Mode cap. Move
  the extra to the main wallet, keep a little BNB for gas, try again.
- **"Risky call blocked" (351803):** don't retry with changed parameters. Check `to` is the contract above and value is
  0. If it persists, skip; never work around a risk block.
- **Preview shows a value or an approval:** stop. Dr. Agent never needs either.
- **Pending:** approve it in the Binance App, then wait a few seconds.
- **No AI Pro:** use Claude Code, Codex or OpenClaw with
  `npx skills add binance/binance-skills-hub/skills/binance-web3/binance-agentic-wallet` and
  `npx skills add https://dragent.exprmnts.fun/skill/dr-agent.zip`.
- **No BNB for gas:** a friend may send a little BNB for gas; paying people to take part is not allowed.
