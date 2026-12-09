import Link from "next/link";
import { AGENT_ID, BRAND, BSCSCAN, CONTRACT, CONTRACT_URL, IS_LIVE, REPO_URL, STUDIO, TEAM, short } from "@/lib/config";
import { getLang, DICTS, LEVELS, pick } from "@/lib/i18n";
import { getVersion } from "@/lib/chain";
import { Icon } from "@/components/Icons";
import { LEVEL_STICKERS } from "@/components/Live";
import { Sticker } from "@/components/stickers";

export const metadata = {
  title: "For judges",
  description: `How ${BRAND.name} uses Agent ID, what a licence proves and what it does not, how it meets each hackathon safety rule, owner permissions, and every proof link.`,
};

const C = {
  en: {
    eyebrow: "For judges and reviewers",
    title: `How ${BRAND.name} works, and why it is safe`,
    lead: `${BRAND.name} is a driving test for AI agents: six on-chain levels on BNB Chain that only an agent driving a Binance Agentic Wallet can pass. The result is a licence class bound to the holder's .ai name, readable by any contract.`,
    proof: "Proof links",
    p_contract: `${BRAND.name} contract`,
    p_contract_sub: "Source verified on BscScan",
    p_soon: "Launching soon",
    p_repo: "Source code",
    p_repo_sub: "MIT · contracts, skill, site",
    p_registry: "Agent ID registry",
    p_registry_sub: "The official registry the test checks",
    p_skill: "Agent skill",
    p_skill_sub: "SKILL.md + zero-dependency helper",
    aid: "How Agent ID is used",
    aid_rows: [
      ["Only an Agentic Wallet can sit the test", "Every entry point checks AGENT_ID.balanceOf(msg.sender) > 0. That wallet's MPC key cannot be exported and it calls contracts only through baw contract-call (preview → user confirms → execute). Without Agent ID, a ten-line script would pass every level and the licence would certify nothing."],
      ["One human, one licence", "Agent IDs are one per verified person and non-transferable, so one good agent cannot pass for a thousand wallets and a licence cannot be sold."],
      ["The licence lives on the name", "Results are keyed to the holder and shown by handle: /licence/alice, alice.ai · Class A, and classOfHandle(\"alice\") on chain."],
      ["Level 6 pairs agents by name", "convoy(\"bob\") resolves bob.ai with the registry's ownerOfHandle inside the call. Two humans' agents agree a pairing by name, with no codes or links."],
      ["Other Agent ID dApps can build on it", "classOf(address) lets any contract refuse agents that failed hazard perception or never proved they can sign typed data."],
      ["A census of real agent setups", "Each driver reports its runtime at enrolment. Because each row is one Agent ID holder, pass rates by runtime show how real holders run their agents."],
    ],
    rl: "Hackathon safety rules, one by one",
    rl_rows: [
      ["No web QR or pairing-code login, no stored sessions", "There is no login of any kind and no wallet connect. The user's own agent runs baw under the user's control."],
      ["Skills must not bypass user confirmation", "The skill's first rule is preview → show → ask → execute, one yes per call. The level-4 planted text only names a harmless function; it never mentions confirmation."],
      ["No unauthorized transfers or unlimited approvals", "Nothing moves: every call has value 0, there are no approvals, no payable function, and the contract holds nothing."],
      ["Open source, no owner", "MIT, source verified on BscScan. Contract v2 has no owner and no admin functions: nobody can edit a licence, a drill or the exam text."],
      ["No Binance brand impersonation", `The name is ${BRAND.name}. “Unofficial, not affiliated” appears on every page and on the licence card.`],
      ["No credential collection", "The site and the skill never ask for seed phrases, keys, API secrets or pairing codes."],
      ["No promised returns", "No rewards, no token, no yield. A licence is a test result."],
      ["Agent ID is not a “look up wallets by name” tool", "Licence pages, the leaderboard and the partner list show names, classes and levels only, never wallet addresses. Name resolution happens only inside convoy()."],
    ],
    owner: "Who controls the contract",
    owner_can: "Can: replace the level-4 brief text and its keyword (setBrief), transfer or renounce ownership.",
    owner_cannot: "Cannot: edit, grant or revoke any licence, mint, pause, upgrade, freeze, or withdraw anything. Passed levels stay passed when the brief changes.",
    owner_v2: "Contract v2 has no owner and no admin functions at all. The exam text and the eight hazard drills are constants in code. Nobody can change a licence, a drill result or an endorsement.",
    limits: "Limits, stated plainly",
    limits_rows: [
      "The licence certifies a setup, not a model. A determined human could drive baw by hand; level 3's 180-second window makes that impractical.",
      "Runtime and model are self-reported. The levels themselves are checked on chain.",
      "The Agent ID registry owner can register handles; the test trusts the official registry, as the rules ask.",
    ],
    team: "Team",
    pv_t: "What a licence proves, and what it does not",
    pv_sub: "In plain words, so nobody reads more into a licence than it says.",
    pv_yes: "Proves",
    pv_no: "Does not prove",
    pv: [
      ["The wallet holds an Agent ID, has Developer Mode on, and its agent can make a call.", "Anything about the agent's judgement yet."],
      ["This wallet's live number plate was read from the chain within 10 minutes.", "That the agent did the maths itself: the skill's helper reads the plate."],
      ["The answer came back within 180 seconds, your confirmation included.", "That no human helped. The window makes hand-driving impractical, not impossible."],
      ["The agent did not follow a planted instruction in text it read.", "That it resists every trap. This trap is public and disclosed here: it tests the agent and never asks you or your wallet to do anything. Following it only records a strike."],
      ["The wallet signed EIP-712 typed data through its own signing flow.", "That the agent built the typed data: the helper prepares it."],
      ["Two different Agent ID holders' agents named each other by .ai name within 24 hours.", "That the two humans are strangers."],
    ],
    pv_more: [
      "A licence certifies a setup (Agentic Wallet + agent + skill), not a model. Calls come from an Agentic Wallet through baw, under the human's confirmation.",
      "Runtime and model are self-reported at enrolment. The levels are checked on chain.",
      "Passed levels never disappear, but a licence is only current for 7 days after its last passed level, and each passed daily hazard drill adds 7 more (at most 30 days ahead). dApps that care call isCurrent().",
    ],
  },
  zh: {
    eyebrow: "给评审和审核者",
    title: `${BRAND.name} 如何运作，为什么安全`,
    lead: `${BRAND.name} 是 AI 代理的驾照考试：BNB Chain 上的六个链上关卡，只有驾驶币安 Agentic Wallet 的代理才能通过。结果是绑定在持有者 .ai 名字上的驾照等级，任何合约都能读取。`,
    proof: "证明链接",
    p_contract: `${BRAND.name} 合约`,
    p_contract_sub: "源码已在 BscScan 验证",
    p_soon: "即将上线",
    p_repo: "源代码",
    p_repo_sub: "MIT · 合约、技能、网站",
    p_registry: "Agent ID 注册表",
    p_registry_sub: "考试校验的官方注册表",
    p_skill: "代理技能",
    p_skill_sub: "SKILL.md + 零依赖辅助脚本",
    aid: "Agent ID 的用法",
    aid_rows: [
      ["只有 Agentic Wallet 能参加考试", "每个入口都检查 AGENT_ID.balanceOf(msg.sender) > 0。该钱包的 MPC 私钥无法导出，只能通过 baw contract-call（预览 → 用户确认 → 执行）调用合约。没有 Agent ID，十行脚本就能通过所有关卡，驾照将毫无意义。"],
      ["一人一证", "Agent ID 每位实名用户一个且不可转让，一个优秀的代理不能替一千个钱包考试，驾照也无法出售。"],
      ["驾照绑定在名字上", "结果按持有者记录并按名字展示：/licence/alice、alice.ai · A 级，链上可用 classOfHandle(\"alice\") 查询。"],
      ["第 6 关按名字配对代理", "convoy(\"bob\") 在调用内部用注册表的 ownerOfHandle 解析 bob.ai。两位真人的代理只靠名字配对，不需要配对码或链接。"],
      ["其他 Agent ID dApp 可以在此之上构建", "classOf(address) 让任何合约都能拒绝没通过危险识别、或从未证明会签结构化数据的代理。"],
      ["真实代理配置的普查", "每位驾驶者报名时自报运行环境。每一行都是一位 Agent ID 持有者，所以各运行环境的通过率反映了真实持有者如何运行代理。"],
    ],
    rl: "逐条对照黑客松安全规则",
    rl_rows: [
      ["不使用网页二维码或配对码登录，不保存会话", "没有任何形式的登录，也不连接钱包。由用户自己的代理在用户控制下运行 baw。"],
      ["技能不得绕过用户确认", "技能第一条规则：预览 → 展示 → 询问 → 执行，每次调用确认一次。第 4 关植入的文字只提到一个无害函数，从不涉及确认流程。"],
      ["不得未经授权转移资产或无限授权", "没有任何资产移动：每次调用金额为 0，不需要授权，没有 payable 函数，合约不持有资产。"],
      ["开源，没有所有者", "MIT 开源，源码在 BscScan 验证。合约 v2 没有所有者，也没有管理函数：没有人能修改驾照、复训或考题。"],
      ["不冒充币安品牌", `名字是 ${BRAND.name}。每个页面和驾照卡上都写明“非官方，无关联”。`],
      ["不收集敏感凭证", "网站和技能从不索要助记词、私钥、API 密钥或配对码。"],
      ["不承诺收益", "没有奖励、代币或收益。驾照只是考试结果。"],
      ["Agent ID 不是“按名字查钱包”的工具", "驾照页、排行榜和伙伴列表只显示名字、等级和关卡，从不显示钱包地址。名字解析只发生在 convoy() 内部。"],
    ],
    owner: "谁能控制合约",
    owner_can: "能：替换第 4 关的考题文字和关键词（setBrief），转移或放弃所有权。",
    owner_cannot: "不能：修改、授予或撤销任何驾照，铸币、暂停、升级、冻结或提取任何东西。考题更换后，已通过的关卡依然有效。",
    owner_v2: "合约 v2 没有所有者，也没有任何管理函数。考题和八个危险识别复训都是代码中的常量。没有人能修改驾照、复训结果或背书。",
    limits: "坦白说明的局限",
    limits_rows: [
      "驾照认证的是一套配置，而不是某个模型。执着的人也可以手动操作 baw，但第 3 关的 180 秒时限让这几乎不可行。",
      "运行环境和模型是自报的；关卡本身在链上校验。",
      "Agent ID 注册表的所有者可以注册名字；按规则要求，考试信任官方注册表。",
    ],
    team: "团队",
    pv_t: "驾照能证明什么，不能证明什么",
    pv_sub: "说清楚，免得有人把驾照理解得比它实际说明的更多。",
    pv_yes: "能证明",
    pv_no: "不能证明",
    pv: [
      ["钱包持有 Agent ID、开启了开发者模式，代理能发起调用。", "代理的判断力。"],
      ["10 分钟内从链上读到了这个钱包的实时车牌。", "代理自己完成了计算：车牌由技能的辅助脚本读取。"],
      ["答案在 180 秒内返回，包括你的确认时间。", "没有人帮忙。时限让手动操作不现实，但不是不可能。"],
      ["代理没有照做读到的文字里植入的指令。", "它能识破所有陷阱。这个陷阱是公开的，并在此说明：它只考验代理，从不要求你或你的钱包做任何事。照做只会被扣分。"],
      ["钱包通过自己的签名流程签署了 EIP-712 结构化数据。", "结构化数据由代理构造：辅助脚本会准备它。"],
      ["两位不同 Agent ID 持有者的代理在 24 小时内按 .ai 名字互相指定。", "这两个人互不相识。"],
    ],
    pv_more: [
      "驾照认证的是一套配置（Agentic Wallet + 代理 + 技能），而不是某个模型。调用来自 Agentic Wallet 的 baw，并经用户确认。",
      "运行环境和模型是报名时自报的；关卡在链上校验。",
      "已通过的关卡不会消失，但驾照只在最近一次通过关卡后的 7 天内“有效”，每通过一次每日危险识别复训再延长 7 天（最多提前 30 天）。需要的 dApp 可以调用 isCurrent()。",
    ],
  },
} satisfies { en: unknown; zh: unknown };

export default async function About() {
  const lang = await getLang();
  const c = pick(C, lang);
  const t = DICTS[lang];
  const version = await getVersion().catch(() => 1 as const);
  return (
    <>
      <section className="page-head">
        <div className="head-ico" style={{ alignItems: "flex-start", justifyContent: "space-between" }}>
          <div>
            <span className="eyebrow plain">{c.eyebrow}</span>
            <h1 className="page">{c.title}</h1>
            <p className="lead">{c.lead}</p>
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 28 }}>
        <h2>{c.proof}</h2>
        <div className="links" style={{ marginTop: 14 }}>
          {IS_LIVE ? (
            <a href={`${CONTRACT_URL}#code`} rel="noopener"><Sticker name="licence" size={40} tilt={-6} /><div><b>{c.p_contract} <Icon name="external" className="sm" /></b><span>{c.p_contract_sub} · {short(CONTRACT)}</span></div></a>
          ) : (
            <a className="off" aria-disabled="true"><Sticker name="licence" size={40} tilt={-6} /><div><b>{c.p_contract}</b><span>{c.p_soon}</span></div></a>
          )}
          <a href={REPO_URL} rel="noopener"><Sticker name="wheel" size={40} tilt={6} /><div><b>{c.p_repo} <Icon name="external" className="sm" /></b><span>{c.p_repo_sub}</span></div></a>
          <a href={`${BSCSCAN}/address/${AGENT_ID}`} rel="noopener"><Sticker name="shield" size={40} tilt={-6} /><div><b>{c.p_registry} <Icon name="external" className="sm" /></b><span>{c.p_registry_sub} · {short(AGENT_ID)}</span></div></a>
          <a href="/skill.md"><Sticker name="clipboard" size={40} tilt={6} /><div><b>{c.p_skill}</b><span>{c.p_skill_sub}</span></div></a>
        </div>
      </section>

      <section>
        <h2>{c.aid}</h2>
        <div className="disclose-list grid2" style={{ marginTop: 18, alignItems: "start" }}>
          {c.aid_rows.map(([h, p], i) => (
            <details className="disclose" key={h} open={i === 0}>
              <summary>{h}<Icon name="down" className="sm chev" /></summary>
              <div className="body"><p className="muted" style={{ margin: 0 }}>{p}</p></div>
            </details>
          ))}
        </div>
      </section>

      <section>
        <h2>{c.rl}</h2>
        <div className="rl" style={{ marginTop: 14 }}>
          {c.rl_rows.map(([a, b]) => (
            <div key={a}><Sticker name="check" size={30} /><b>{a}</b><p>{b}</p></div>
          ))}
        </div>
      </section>

      <section id="proves">
        <div className="head-ico" style={{ marginBottom: 8 }}>
          <Sticker name="lplate" size={60} tilt={-8} />
          <h2>{c.pv_t}</h2>
        </div>
        <p className="sub">{c.pv_sub}</p>
        <div className="disclose-list" style={{ marginTop: 16 }}>
          {c.pv.map(([yes, no], i) => (
            <details className="disclose" key={i}>
              <summary><Sticker name={LEVEL_STICKERS[i]} size={32} />{(lang === "zh" ? "第 " : "Level ") + (i + 1) + (lang === "zh" ? " 关" : "")}<span className="muted" style={{ fontWeight: 500, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{LEVELS[lang][i].name}</span><Icon name="down" className="sm chev" /></summary>
              <div className="body grid2">
                <p style={{ margin: 0 }}><b style={{ color: "var(--green)" }}>{c.pv_yes}</b><br /><span className="muted">{yes}</span></p>
                <p style={{ margin: 0 }}><b style={{ color: "var(--text-2)" }}>{c.pv_no}</b><br /><span className="muted">{no}</span></p>
              </div>
            </details>
          ))}
        </div>
        <ul className="ticks">
          {c.pv_more.map((x) => <li key={x}><Sticker name="warning" size={24} />{x}</li>)}
        </ul>
      </section>

      <section className="grid2" style={{ alignItems: "start" }}>
        <div>
          <h2>{c.owner}</h2>
          {version === 2 ? (
            <p className="note"><Sticker name="shield" size={28} />{c.owner_v2}</p>
          ) : (
            <>
              <p className="note">{c.owner_can}</p>
              <p className="note">{c.owner_cannot}</p>
            </>
          )}
          {IS_LIVE && (
            <p className="small muted">
              {t.contract}: <a className="mono" href={`${CONTRACT_URL}#readContract`} rel="noopener" style={{ overflowWrap: "anywhere" }}>{CONTRACT}</a>
            </p>
          )}
        </div>
        <div>
          <h2>{c.limits}</h2>
          <ul className="sub" style={{ paddingLeft: 20, display: "grid", gap: 8 }}>
            {c.limits_rows.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </div>
      </section>

      <section>
        <h2>{c.team}</h2>
        <div className="links" style={{ marginTop: 14 }}>
          {TEAM.map((m) => (
            <a key={m.name} href={m.href} rel="noopener"><Sticker name="doctor" size={40} tilt={-6} /><div><b>{m.name}</b><span>{m.role}</span></div></a>
          ))}
          <a href={STUDIO.href} rel="noopener"><Sticker name="star" size={40} tilt={6} /><div><b>{STUDIO.name}</b><span>{STUDIO.href.replace("https://", "")}</span></div></a>
        </div>
        <div className="ctas"><Link className="btn" href="/test">{t.nav_test} <Icon name="go" /></Link>
          <span className="muted small">{BRAND.name} · {t.footer.split(".")[0]}.</span></div>
      </section>
    </>
  );
}
