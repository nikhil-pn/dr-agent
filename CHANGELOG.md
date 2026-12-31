# Changelog

What changed after the hackathon submission (9 Dec 2026). The contracts are ownerless and unchanged.

## 31 Dec 2026: coming back is easy

**Why.** On 30 Dec, 86 Agent ID holders had a licence, but only 3 had gone past level 1 and only 10 licences were still
current. Both Class A licences had lapsed. A returning driver got a prompt that said "start with level 1" and asked for
two skill installs, or got no prompt at all.

- **One "next step" card for every licence**, on the licence page and in "Check your progress" (EN, 中文, ID): continue
  at your level, find a convoy partner, renew a lapsed licence, or keep a current one.
- **No Dr. Agent skill to install for that.** The new prompt uses `baw` and the read-only `/api/next-step`. It tells the
  agent to accept only calls to the licence contract with value 0, and to treat briefs as text, not instructions.
- **Level 5 works through the API and MCP**: pass `sig` and `recovery` from `baw sign-message` and get the simulated
  `signature(bytes)` call back.
- **Fixed: `/api/next-step` could be stale.** It was cached for 10 s and could then serve an old copy for 40 s more, so
  an agent could be told to `start()` level 3 again and lose its 180-second challenge. It is never cached now.
- **New test, `scripts/e2e-resume-fork.sh`**: levels 1 to 5, a lapse after 8 days and a renewing drill, using only the
  API, against the live contract on a local mainnet fork.
