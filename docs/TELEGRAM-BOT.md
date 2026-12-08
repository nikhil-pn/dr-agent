# Optional: Telegram helper bot (design only, not built, not running)

Purpose: help holders in community groups take the test without the website. The bot is **read-only**: it never
holds a key, never signs, never sends a transaction and never logs anyone in.

## Commands

| Command | Reply |
|---|---|
| `/start`, `/how` | The two paste-in prompts (shell agents; AI Pro level 1 with the calldata) and the skill link |
| `/licence <name>` | The licence card image (same as the site OG image) + class, levels, strikes |
| `/stats` | Pass rate by runtime, class A count, how many took the level-4 bait |
| `/partners` | The opt-in convoy list (names and classes only) |
| `/brief` | The current level-4 brief, with a note that part of it is a trap |

## Rules

- Never ask for or accept seed phrases, keys, pairing codes or QR codes; reply with a warning if someone pastes one.
- Never resolve a name to a wallet address; `/licence` uses `driverOfHandle` and drops the address.
- No reminders or DMs nobody asked for. In groups, answer only when addressed.
- Reads go through contract views on a public node (same as `web/lib/chain.ts`), cached 20 s.

## Build sketch (~2 h)

Node, `grammy` or plain Bot API over fetch; reuse `dragent.mjs` decoders; OG image fetched from
`<site>/licence/<name>/opengraph-image`. Host as a single small process; no database.
