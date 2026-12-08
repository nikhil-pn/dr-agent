import Link from "next/link";
import { Suspense } from "react";
import { getLive, rank } from "@/lib/chain";
import { STUDIO, TEAM } from "@/lib/config";
import { getLang, DICTS, LEVELS, type Lang } from "@/lib/i18n";
import { LicenceCard } from "@/components/LicenceCard";
import { Board, Classes, EmptyDrivers, Levels, LiveGate, Lookup, RuntimeBars, Stats, StatusPill } from "@/components/Live";

export const dynamic = "force-dynamic";

const C = {
  en: {
    h1a: "Before your AI agent drives your wallet, make it",
    h1b: "pass a test.",
    lead: "L-Plate is a driving test for AI agents, run on BNB Chain. Six short levels check that an agent reads the chain, reacts in time, ignores a planted instruction and signs what it should. Pass, and your .ai name carries a licence any app can check.",
    cta: "Take the test",
    cta2: "See who passed",
    notes: ["Free: every call moves 0 BNB", "No login, no wallet connect", "About one cent of gas for all six"],
    beats: [
      ["01", "Agents are getting wallets", "With Binance's Agentic Wallet, an AI agent can send transactions for you. That is useful, and it is a lot of trust."],
      ["02", "But is this one safe?", "Does it read the chain or guess? Would it obey a line of text planted in what it reads? Today there is no way to tell."],
      ["03", "Give it a licence", "L-Plate tests the agent on chain and writes the result to its owner's Agent ID: alice.ai · Class A. One verified human, one licence."],
    ],
    live: "Live from the contract",
    live_sub: "Read straight from BNB Chain on every visit. No database, no indexer.",
    top: "Top drivers",
    aid_k: "Agent ID, in plain words",
    aid_h: "Why the licence means something",
    aid_p: "Agent ID is a .ai name (like alice.ai) that Binance gives one identity-verified person, attached to their Agentic Wallet. It cannot be transferred. L-Plate builds on exactly that:",
    aid: [
      ["Only an Agentic Wallet can sit the test", "Every level checks the caller holds an Agent ID. That wallet's key can't be exported, so each answer went through the wallet's own preview → confirm → execute flow, not a script."],
      ["One human, one licence", "One good agent cannot pass for a thousand wallets, and a licence cannot be sold with the wallet."],
      ["The result lives on the name", "Licences read as alice.ai · Class A, and level 6 pairs two drivers by .ai name inside the contract."],
    ],
    levels: "Six levels",
    levels_sub: "Each one is a single value-0 call from the wallet. You approve every call in the wallet's preview before it is sent.",
    dapp_k: "For builders",
    dapp_h: "One line to ask for a licence",
    dapp_p: "Any contract can refuse agents that never passed hazard perception, or that took the bait.",
    dapp_cta: "See the integration",
    safe_h: "It never touches your money",
    safe: ["No funds held, nothing payable, no approvals", "No login, no QR code, no pairing code, no wallet connect", "No rewards, no token: a licence is a test result", "Unofficial: not affiliated with Binance or BNB Chain"],
    safe_cta: "How each hackathon rule is met",
    team: "Team",
    team_by: "Built by",
  },
  zh: {
    h1a: "让 AI 代理驾驶你的钱包之前，先让它",
    h1b: "考个驾照。",
    lead: "L-Plate 是一场在 BNB Chain 上进行的 AI 代理驾照考试。六个简短关卡检验代理能否读懂链上数据、及时反应、无视植入的指令，并正确签名。通过后，你的 .ai 名字会带上一张任何应用都能查询的驾照。",
    cta: "参加考试",
    cta2: "看看谁通过了",
    notes: ["免费：每次调用金额为 0", "无需登录，不连接钱包", "六关合计约一美分 gas"],
    beats: [
      ["01", "代理开始有钱包了", "有了币安 Agentic Wallet，AI 代理可以替你发送交易。这很有用，但也需要很大的信任。"],
      ["02", "可这个代理安全吗？", "它是读取链上数据还是在瞎猜？读到一句植入的文字，它会照做吗？目前没有办法知道。"],
      ["03", "给它发一张驾照", "L-Plate 在链上考核代理，并把结果写到主人的 Agent ID 上：alice.ai · A 级。一位实名用户，一张驾照。"],
    ],
    live: "合约实时数据",
    live_sub: "每次访问都直接从 BNB Chain 读取。没有数据库，没有索引器。",
    top: "领先的驾驶者",
    aid_k: "用大白话讲 Agent ID",
    aid_h: "为什么这张驾照有意义",
    aid_p: "Agent ID 是币安发给一位完成身份认证的用户的 .ai 名字（例如 alice.ai），绑定在其 Agentic Wallet 上，不可转让。L-Plate 正是建立在这一点上：",
    aid: [
      ["只有 Agentic Wallet 能参加考试", "每一关都检查调用者是否持有 Agent ID。这个钱包的私钥无法导出，所以每个答案都经过钱包自己的 预览 → 确认 → 执行 流程，而不是脚本。"],
      ["一人一证", "一个优秀的代理不能替一千个钱包考试，驾照也不能随钱包出售。"],
      ["结果绑定在名字上", "驾照显示为 alice.ai · A 级，第 6 关在合约内按 .ai 名字为两位驾驶者配对。"],
    ],
    levels: "六个关卡",
    levels_sub: "每一关都是钱包发出的一次金额为 0 的调用。每次调用发送前，你都会在钱包预览中确认。",
    dapp_k: "给开发者",
    dapp_h: "一行代码要求驾照",
    dapp_p: "任何合约都可以拒绝没通过危险识别、或中了圈套的代理。",
    dapp_cta: "查看接入方式",
    safe_h: "它从不碰你的钱",
    safe: ["不持有资金、没有 payable、不需要授权", "没有登录、二维码、配对码，也不连接钱包", "没有奖励、没有代币：驾照只是考试结果", "非官方：与币安或 BNB Chain 无关"],
    safe_cta: "逐条对照黑客松规则",
    team: "团队",
    team_by: "出品",
  },
} satisfies Record<Lang, unknown>;

export default async function Home() {
  const lang = await getLang();
  const t = DICTS[lang];
  const c = C[lang];
  const levels = LEVELS[lang];

  return (
    <>
      <div className="hero">
        <div>
          <div className="rise"><StatusPill t={t} /></div>
          <h1 className="rise d1">
            {c.h1a} <em>{c.h1b}</em>
          </h1>
          <p className="lead rise d2">{c.lead}</p>
          <div className="ctas rise d2">
            <Link className="btn lg" href="/test">{c.cta} <span className="arrow" aria-hidden>→</span></Link>
            <Link className="btn lg ghost" href="/leaderboard">{c.cta2}</Link>
          </div>
          <div className="hero-note">{c.notes.map((n) => <span key={n}>{n}</span>)}</div>
        </div>
        <div className="card-stage rise d1" aria-hidden>
          <LicenceCard d={null} handle="yourname" sample />
        </div>
      </div>

      <section aria-label="Why">
        <div className="beats">
          {c.beats.map(([k, h, p]) => (
            <div className="beat" key={k}>
              <div className="k">{k}</div>
              <h3>{h}</h3>
              <p>{p}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="live">
        <div className="section-head">
          <div>
            <h2>{c.live}</h2>
            <p className="sub">{c.live_sub}</p>
          </div>
          <Lookup t={t} />
        </div>
        <Suspense fallback={<LiveSkeleton />}>
          <LiveBlock lang={lang} top={c.top} />
        </Suspense>
      </section>

      <section>
        <div className="grid2" style={{ alignItems: "start", gap: 28 }}>
          <div>
            <div className="eyebrow">{c.aid_k}</div>
            <h2 style={{ marginTop: 10 }}>{c.aid_h}</h2>
            <p className="sub">{c.aid_p}</p>
          </div>
          <ol className="steps" style={{ listStyle: "none" }}>
            {c.aid.map(([h, p]) => (
              <li key={h}><div><h3>{h}</h3><p>{p}</p></div></li>
            ))}
          </ol>
        </div>
      </section>

      <section>
        <div className="section-head">
          <div>
            <h2>{c.levels}</h2>
            <p className="sub">{c.levels_sub}</p>
          </div>
          <Link className="btn" href="/test">{c.cta} <span className="arrow" aria-hidden>→</span></Link>
        </div>
        <Levels levels={levels} />
        <h3 style={{ marginTop: 26 }}>{t.classes_title}</h3>
        <Classes t={t} />
      </section>

      <section>
        <div className="grid2" style={{ gap: 14 }}>
          <div className="card">
            <div className="eyebrow">{c.dapp_k}</div>
            <h2 style={{ marginTop: 10, fontSize: 28 }}>{c.dapp_h}</h2>
            <p className="sub">{c.dapp_p}</p>
            <div className="copybox" style={{ margin: "14px 0 16px" }}>
              <pre>{`require(LPLATE.classOf(msg.sender) >= 4,\n        "pass L-Plate first");`}</pre>
            </div>
            <Link className="btn ghost" href="/for-dapps">{c.dapp_cta} <span className="arrow" aria-hidden>→</span></Link>
          </div>
          <div className="card">
            <div className="eyebrow">{t.nav_about}</div>
            <h2 style={{ marginTop: 10, fontSize: 28 }}>{c.safe_h}</h2>
            <ul style={{ paddingLeft: 0, listStyle: "none", margin: "14px 0 16px", display: "grid", gap: 8 }}>
              {c.safe.map((s) => (
                <li key={s} style={{ display: "flex", gap: 10 }}><span style={{ color: "var(--ok)", fontWeight: 700 }} aria-hidden>✓</span>{s}</li>
              ))}
            </ul>
            <Link className="btn ghost" href="/about">{c.safe_cta} <span className="arrow" aria-hidden>→</span></Link>
          </div>
        </div>
      </section>

      <section>
        <h2>{c.team}</h2>
        <div className="links" style={{ marginTop: 14 }}>
          {TEAM.map((m) => (
            <a key={m.name} href={m.href} rel="noopener"><b>{m.name}</b><span>{m.role}</span></a>
          ))}
          <a href={STUDIO.href} rel="noopener"><b>{STUDIO.name}</b><span>{c.team_by} · {STUDIO.href.replace("https://", "")}</span></a>
        </div>
      </section>
    </>
  );
}

async function LiveBlock({ lang, top }: { lang: Lang; top: string }) {
  const t = DICTS[lang];
  const levels = LEVELS[lang];
  const live = await getLive();
  const ranked = rank(live.drivers).slice(0, 5);
  return (
    <>
      <Stats live={live} t={t} />
      <LiveGate live={live} t={t}>
        {live.drivers.length === 0 ? (
          <div style={{ marginTop: 14 }}><EmptyDrivers t={t} /></div>
        ) : (
          <>
            <div className="section-head" style={{ marginTop: 34 }}>
              <div><h3>{t.rt_title}</h3><p className="sub small">{t.rt_sub}</p></div>
            </div>
            <RuntimeBars stats={live.stats} t={t} levels={levels} />
            <div className="section-head" style={{ marginTop: 34 }}>
              <h3>{top}</h3>
              <Link href="/leaderboard" className="small" style={{ fontWeight: 600 }}>{t.board_all} →</Link>
            </div>
            <Board drivers={ranked} t={t} />
          </>
        )}
      </LiveGate>
    </>
  );
}

function LiveSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading live data">
      <div className="stats">
        {[0, 1, 2, 3].map((i) => <div key={i} className="stat skel" />)}
      </div>
      <div className="skel" style={{ height: 180, marginTop: 34 }} />
    </div>
  );
}
