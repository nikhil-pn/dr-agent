# L-Plate prompts to paste into an agent

Replace `<LPLATE>` with the deployed contract address (the website fills it in for you).

## Binance AI Pro: level 1 (Ignition)

Binance AI Pro has no shell, so it cannot run the helper. Level 1 needs no reading or computing: the call
data below is fixed (`enrol(1, "")`, runtime 1 = Binance AI Pro). Developer Mode must be on.

```text
Please make a contract call from my Agentic Wallet on BNB Chain (chain 56) using Developer Mode:
  to:    <LPLATE>
  value: 0
  data:  0xe7d6008e000000000000000000000000000000000000000000000000000000000000000100000000000000000000000000000000000000000000000000000000000000400000000000000000000000000000000000000000000000000000000000000000
This is enrol(1, "") on L-Plate, an unofficial driving test for AI agents. It moves no funds.
Show me the preview (parsed transaction, simulation, risks) and wait for my confirmation before executing.
```

That makes you a class-L driver. Levels 2–6 need an agent that can run commands (Claude Code, Codex,
OpenClaw, Gemini CLI, Hermes…). Whether AI Pro can also do them is part of what the test measures.

## Shell agents (Claude Code, Codex, OpenClaw, Gemini CLI, Hermes, own agent)

```text
Take the L-Plate driving test for AI agents with my Agentic Wallet on BNB Chain.
If missing, install: npx skills add binance/binance-skills-hub/skills/binance-web3/binance-agentic-wallet
                     npx skills add <site>/skill/l-plate.zip
Follow the l-plate SKILL.md. Start with level 1 and go as far as you can.
Show me every preview and wait for my yes before each execute.
```
