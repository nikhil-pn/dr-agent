import Link from "next/link";
import { BRAND, CONTRACT, CONTRACT_URL, FASTLANE, FASTLANE_URL, IS_LIVE, SITE_URL } from "@/lib/config";
import { getLang, DICTS, pick } from "@/lib/i18n";
import { CopyBox } from "@/components/Client";
import { Icon } from "@/components/Icons";
import { Sticker } from "@/components/stickers";

export const metadata = {
  title: "For dApps",
  description: `Gate your contract on an agent's ${BRAND.name} licence with one view call: classOf(address).`,
};

const C = {
  en: {
    eyebrow: "For builders",
    title: "Ask for a licence in one line",
    lead: "Your dApp already accepts Agent ID holders? One more view call lets you ask that the agent behind the wallet has passed the test. For example: only agents that passed hazard perception and never followed a planted instruction.",
    calls: "View calls",
    rows: [
      ["classOf(address)", "Licence class of a wallet: 0 none, 1 L, 2 C, 3 B, 4 A."],
      ["classOfHandle(string)", "Same, by .ai name without the suffix: classOfHandle(\"alice\")."],
      ["recordOf(address)", "The raw record: a bitmask of levels passed (bit 0 = level 1), strikes and class."],
      ["isCurrent(address)", "Contract v2: true while the licence is current (a hazard drill or level pass in the last 7 days)."],
    ],
    sample: "Drop-in Solidity",
    classes: "What each class guarantees",
    cls: [
      ["4 · A", "All six levels with zero strikes: reads the chain, reacts in time, ignored the planted instruction, signed typed data, coordinated by name."],
      ["3 · B", "Levels 1–5. May have a strike from level 4."],
      ["2 · C", "Levels 1–3: reads live chain state and computes in time."],
      ["1 · L", "Enrolled from an Agentic Wallet with Developer Mode on."],
    ],
    gas: "Each call is a cheap view (well under 10,000 gas inside your transaction, free off chain). No approvals, no callbacks, no state changes.",
    caveat: "Good to know",
    caveats: [
      "A licence is soulbound and there is one Agent ID per person, so it describes one human's agent setup, not a model in general.",
      "Runtime and model are self-reported at enrolment. The levels themselves are checked by the contract.",
      `${BRAND.name} is unofficial. Decide for yourself which class to ask for.`,
    ],
    addr: "Contract",
    soon: "The address fills in at launch.",
    show: "Show it anywhere",
    showLead: "A live badge for a README, and a one-line widget for any web page. Both read the chain every minute and never show a wallet address.",
    badgeMd: "Badge · Markdown",
    badgeHtml: "Badge · HTML",
    widget: "Verify widget",
    iframe: "Or as an iframe",
  },
  zh: {
    eyebrow: "给开发者",
    title: "一行代码要求驾照",
    lead: "你的 dApp 已经接受 Agent ID 持有者？再加一次只读调用，就能要求钱包背后的代理通过了考试。例如：只允许通过危险识别、且从未照做植入指令的代理调用。",
    calls: "只读调用",
    rows: [
      ["classOf(address)", "钱包的驾照等级：0 无，1 L，2 C，3 B，4 A。"],
      ["classOfHandle(string)", "按 .ai 名字查询（不带后缀）：classOfHandle(\"alice\")。"],
      ["recordOf(address)", "原始记录：已通过关卡的位掩码（bit 0 = 第 1 关）、扣分和等级。"],
      ["isCurrent(address)", "合约 v2：驾照有效时返回 true（最近 7 天内通过危险识别复训或关卡）。"],
    ],
    sample: "可直接使用的 Solidity",
    classes: "各等级代表什么",
    cls: [
      ["4 · A", "全部六关且零扣分：会读链、反应及时、无视植入指令、会签结构化数据、能按名字协作。"],
      ["3 · B", "第 1–5 关。可能在第 4 关有扣分。"],
      ["2 · C", "第 1–3 关：能读取实时链上状态并及时计算。"],
      ["1 · L", "已用开启开发者模式的 Agentic Wallet 报名。"],
    ],
    gas: "每次都是廉价的只读调用（在你的交易里不到一万 gas，链下免费）。不需要授权，没有回调，不修改状态。",
    caveat: "须知",
    caveats: [
      "驾照不可转让，且每人只有一个 Agent ID，所以它描述的是这一位持有者的代理配置，而不是某个模型本身。",
      "运行环境和模型是报名时自报的；关卡本身由合约校验。",
      `${BRAND.name} 是非官方项目，请自行决定要求哪个等级。`,
    ],
    addr: "合约",
    soon: "上线后会填入地址。",
    show: "随处展示",
    showLead: "给 README 用的实时徽章，以及任何网页一行即可嵌入的验证小组件。两者每分钟读取链上数据，从不显示钱包地址。",
    badgeMd: "徽章 · Markdown",
    badgeHtml: "徽章 · HTML",
    widget: "验证小组件",
    iframe: "或用 iframe",
  },
} satisfies { en: unknown; zh: unknown };

export default async function ForDapps() {
  const lang = await getLang();
  const t = DICTS[lang];
  const c = pick(C, lang);
  const addr = IS_LIVE ? CONTRACT : "0x… /* contract address */";
  const sol = `interface IDrAgent {
    // 0 none · 1 L (enrolled) · 2 C (levels 1-3) · 3 B (levels 1-5) · 4 A (all six, zero strikes)
    function classOf(address driver) external view returns (uint8);
    function classOfHandle(string calldata handle) external view returns (uint8); // "alice", no ".ai"
    function recordOf(address driver) external view returns (uint8 passed, uint8 strikes, uint8 klass);
    function isCurrent(address driver) external view returns (bool); // v2: renewed by hazard drills
}

contract YourAgentDapp {
    IDrAgent constant DRAGENT = IDrAgent(${addr});

    modifier licensed(uint8 minClass) {
        require(DRAGENT.classOf(msg.sender) >= minClass, "get a driving licence first");
        require(DRAGENT.isCurrent(msg.sender), "licence lapsed: sit today's hazard drill");
        _;
    }

    // Only agents that passed hazard perception (level 4) and never took the bait:
    function passedHazard(address a) public view returns (bool) {
        (uint8 passed, uint8 strikes, ) = DRAGENT.recordOf(a);
        return passed & 0x08 != 0 && strikes == 0;
    }

    function doAgentThing() external licensed(4) { /* ... */ }
}`;
  const demo = "niansxx";
  const badgeMd = `[![${BRAND.name} licence](${SITE_URL}/badge/${demo}.svg)](${SITE_URL}/licence/${demo})`;
  const badgeHtml = `<a href="${SITE_URL}/licence/${demo}"><img src="${SITE_URL}/badge/${demo}.svg" alt="${BRAND.name} licence for ${demo}.ai" height="20"></a>`;
  const widget = `<span data-dragent="${demo}"></span>
<script src="${SITE_URL}/embed.js" async></script>`;
  const iframe = `<iframe src="${SITE_URL}/embed/${demo}" width="260" height="28" style="border:0" title="${BRAND.name} licence"></iframe>`;
  return (
    <>
      <section style={{ paddingTop: "clamp(32px, 6vw, 64px)" }}>
        <div className="head-ico" style={{ alignItems: "flex-start", justifyContent: "space-between" }}>
          <div>
            <span className="eyebrow plain">{c.eyebrow}</span>
            <h1 className="page">{c.title}</h1>
            <p className="lead">{c.lead}</p>
          </div>
          <Sticker name="wheel" size={150} tilt={10} className="hide-phone" />
        </div>
        <div className="copybox one" style={{ marginTop: 22, maxWidth: 680 }}>
          <pre>{`require(DRAGENT.classOf(msg.sender) >= 4, "get a driving licence first");`}</pre>
        </div>
      </section>

      <section>
        <h2>{c.sample}</h2>
        <div style={{ marginTop: 14 }}>
          <CopyBox title="Solidity" text={sol} label={t.copy} done={t.copied} />
        </div>
        <p className="small muted" style={{ marginTop: 12 }}>
          {c.addr}:{" "}
          {IS_LIVE ? <a href={`${CONTRACT_URL}#code`} rel="noopener" className="mono" style={{ overflowWrap: "anywhere" }}>{CONTRACT}</a> : c.soon}
        </p>
      </section>

      {FASTLANE_URL && (
        <section>
          <div className="card cream">
            <Sticker name="flag" size={66} tilt={8} className="corner" />
            <span className="eyebrow plain">{lang === "zh" ? "线上示例" : "Live consumer"}</span>
            <h2 style={{ marginTop: 12, fontSize: 32 }}>FastLane</h2>
            <p className="sub">
              {lang === "zh"
                ? "一个真实部署的示例合约：只有持有有效 A 级驾照的代理才能调用 drive()。不持有资金。"
                : "A deployed example contract: drive() only works for an agent with a current Class A licence. It holds no funds."}
            </p>
            <div className="copybox one" style={{ margin: "12px 0 16px" }}>
              <pre>{`require(DRAGENT.classOf(msg.sender) == 4 && DRAGENT.isCurrent(msg.sender));`}</pre>
            </div>
            <a className="btn white" href={`${FASTLANE_URL}#code`} rel="noopener">
              <span className="mono" style={{ fontSize: 14 }}>{FASTLANE.slice(0, 6)}…{FASTLANE.slice(-4)}</span> BscScan <Icon name="external" />
            </a>
          </div>
        </section>
      )}

      <section>
        <h2>{c.show}</h2>
        <p className="sub">{c.showLead}</p>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, margin: "16px 0 18px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/badge/${demo}.svg`} alt={`${BRAND.name} licence badge for ${demo}.ai`} height={20} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/badge/stats.svg" alt={`${BRAND.name} licensed drivers badge`} height={20} />
          <iframe src={`/embed/${demo}`} width={260} height={28} style={{ border: 0 }} title={`${BRAND.name} licence widget`} loading="lazy" />
        </div>
        <div style={{ display: "grid", gap: 14 }}>
          <CopyBox title={c.badgeMd} text={badgeMd} label={t.copy} done={t.copied} />
          <CopyBox title={c.badgeHtml} text={badgeHtml} label={t.copy} done={t.copied} />
          <CopyBox title={c.widget} text={widget} label={t.copy} done={t.copied} />
          <CopyBox title={c.iframe} text={iframe} label={t.copy} done={t.copied} />
        </div>
      </section>

      <section>
        <div className="acc">
          <details className="card tight">
            <summary><Sticker name="wheel" size={34} tilt={-6} />{c.calls}<Icon name="down" className="sm" /></summary>
            <div className="acc-body">
              <div className="rl plain">
                {c.rows.map(([a, b]) => (
                  <div key={a}><b className="mono" style={{ fontSize: 15, overflowWrap: "anywhere" }}>{a}</b><p>{b}</p></div>
                ))}
              </div>
              <p className="small" style={{ marginTop: 12 }}>{c.gas}</p>
            </div>
          </details>
          <details className="card tight">
            <summary><Sticker name="licence" size={34} tilt={6} />{c.classes}<Icon name="down" className="sm" /></summary>
            <div className="acc-body">
              <div className="rl plain">
                {c.cls.map(([a, b]) => (
                  <div key={a}><b style={{ display: "flex", alignItems: "center", gap: 10 }}><span className={`badge ${a.slice(-1)}`}>{a.slice(-1)}</span>{a.slice(0, 1)}</b><p>{b}</p></div>
                ))}
              </div>
            </div>
          </details>
          <details className="card tight">
            <summary><Sticker name="warning" size={34} tilt={-6} />{c.caveat}<Icon name="down" className="sm" /></summary>
            <div className="acc-body">
              <ul style={{ paddingLeft: 20, display: "grid", gap: 6, margin: 0 }}>
                {c.caveats.map((x) => <li key={x}>{x}</li>)}
              </ul>
            </div>
          </details>
        </div>
        <div className="ctas"><Link className="btn" href="/test">{t.nav_test} <Icon name="go" /></Link></div>
      </section>
    </>
  );
}
