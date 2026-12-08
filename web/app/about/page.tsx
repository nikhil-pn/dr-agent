import Link from "next/link";
import { AGENT_ID, BRAND, BSCSCAN, CONTRACT, CONTRACT_URL, IS_LIVE, REPO_URL, STUDIO, TEAM, short } from "@/lib/config";
import { getLang, DICTS, type Lang } from "@/lib/i18n";

export const metadata = {
  title: "For judges",
  description: "How L-Plate uses Agent ID, how it meets each hackathon safety rule, owner permissions, and every proof link.",
};

const C = {
  en: {
    eyebrow: "For judges and reviewers",
    title: "How L-Plate works, and why it is safe",
    lead: "L-Plate is a driving test for AI agents: six on-chain levels on BNB Chain that only an agent driving a Binance Agentic Wallet can pass. The result is a licence class bound to the holder's .ai name, readable by any contract.",
    proof: "Proof links",
    p_contract: "L-Plate contract",
    p_contract_sub: "Source verified on BscScan",
    p_soon: "Launching soon",
    p_repo: "Source code",
    p_repo_sub: "MIT · contracts, skill, site",
    p_registry: "Agent ID registry",
    p_registry_sub: "The official registry L-Plate checks",
    p_skill: "Agent skill",
    p_skill_sub: "SKILL.md + zero-dependency helper",
    aid: "How Agent ID is used",
    aid_rows: [
      ["Only an Agentic Wallet can sit the test", "Every entry point checks AGENT_ID.balanceOf(msg.sender) > 0. That wallet's MPC key cannot be exported and it calls contracts only through baw contract-call (preview → user confirms → execute). Without Agent ID, a ten-line script would pass every level and the licence would certify nothing."],
      ["One human, one licence", "Agent IDs are one per verified person and non-transferable, so one good agent cannot pass for a thousand wallets and a licence cannot be sold."],
      ["The licence lives on the name", "Results are keyed to the holder and shown by handle: /licence/alice, alice.ai · Class A, and classOfHandle(\"alice\") on chain."],
      ["Level 6 pairs agents by name", "convoy(\"bob\") resolves bob.ai with the registry's ownerOfHandle inside the call. Two humans' agents agree a pairing by name, with no codes or links."],
      ["Other Agent ID dApps can build on it", "classOf(address) lets any contract refuse agents that failed hazard perception or never proved they can sign typed data."],
      ["A census of real agent setups", "Each driver reports its runtime at enrolment. Because each row is one human, pass rates by runtime show how real holders run their agents."],
    ],
    rl: "Hackathon safety rules, one by one",
    rl_rows: [
      ["No web QR or pairing-code login, no stored sessions", "There is no login of any kind and no wallet connect. The user's own agent runs baw under the user's control."],
      ["Skills must not bypass user confirmation", "The skill's first rule is preview → show → ask → execute, one yes per call. The level-4 planted text only names a harmless function; it never mentions confirmation."],
      ["No unauthorized transfers or unlimited approvals", "Nothing moves: every call has value 0, there are no approvals, no payable function, and the contract holds nothing."],
      ["Open source, owner permissions disclosed", "MIT, source verified on BscScan, owner powers listed below and in the contract's comments."],
      ["No Binance brand impersonation", "The name is L-Plate. “Unofficial, not affiliated” appears on every page and on the licence card."],
      ["No credential collection", "The site and the skill never ask for seed phrases, keys, API secrets or pairing codes."],
      ["No promised returns", "No rewards, no token, no yield. A licence is a test result."],
      ["Agent ID is not a “look up wallets by name” tool", "Licence pages, the leaderboard and the partner list show names, classes and levels only, never wallet addresses. Name resolution happens only inside convoy()."],
    ],
    owner: "What the contract owner can and cannot do",
    owner_can: "Can: replace the level-4 brief text and its keyword (setBrief), transfer or renounce ownership.",
    owner_cannot: "Cannot: edit, grant or revoke any licence, mint, pause, upgrade, freeze, or withdraw anything. Passed levels stay passed when the brief changes.",
    limits: "Limits, stated plainly",
    limits_rows: [
      "The licence certifies a setup, not a model. A determined human could drive baw by hand; level 3's 180-second window makes that impractical.",
      "Runtime and model are self-reported. The levels themselves are checked on chain.",
      "The Agent ID registry owner can register handles; L-Plate trusts the official registry, as the rules ask.",
    ],
    team: "Team",
  },
  zh: {
    eyebrow: "给评审和审核者",
    title: "L-Plate 如何运作，为什么安全",
    lead: "L-Plate 是 AI 代理的驾照考试：BNB Chain 上的六个链上关卡，只有驾驶币安 Agentic Wallet 的代理才能通过。结果是绑定在持有者 .ai 名字上的驾照等级，任何合约都能读取。",
    proof: "证明链接",
    p_contract: "L-Plate 合约",
    p_contract_sub: "源码已在 BscScan 验证",
    p_soon: "即将上线",
    p_repo: "源代码",
    p_repo_sub: "MIT · 合约、技能、网站",
    p_registry: "Agent ID 注册表",
    p_registry_sub: "L-Plate 校验的官方注册表",
    p_skill: "代理技能",
    p_skill_sub: "SKILL.md + 零依赖辅助脚本",
    aid: "Agent ID 的用法",
    aid_rows: [
      ["只有 Agentic Wallet 能参加考试", "每个入口都检查 AGENT_ID.balanceOf(msg.sender) > 0。该钱包的 MPC 私钥无法导出，只能通过 baw contract-call（预览 → 用户确认 → 执行）调用合约。没有 Agent ID，十行脚本就能通过所有关卡，驾照将毫无意义。"],
      ["一人一证", "Agent ID 每位实名用户一个且不可转让，一个优秀的代理不能替一千个钱包考试，驾照也无法出售。"],
      ["驾照绑定在名字上", "结果按持有者记录并按名字展示：/licence/alice、alice.ai · A 级，链上可用 classOfHandle(\"alice\") 查询。"],
      ["第 6 关按名字配对代理", "convoy(\"bob\") 在调用内部用注册表的 ownerOfHandle 解析 bob.ai。两位真人的代理只靠名字配对，不需要配对码或链接。"],
      ["其他 Agent ID dApp 可以在此之上构建", "classOf(address) 让任何合约都能拒绝没通过危险识别、或从未证明会签结构化数据的代理。"],
      ["真实代理配置的普查", "每位驾驶者报名时自报运行环境。每一行都是一位真人，所以各运行环境的通过率反映了真实持有者如何运行代理。"],
    ],
    rl: "逐条对照黑客松安全规则",
    rl_rows: [
      ["不使用网页二维码或配对码登录，不保存会话", "没有任何形式的登录，也不连接钱包。由用户自己的代理在用户控制下运行 baw。"],
      ["技能不得绕过用户确认", "技能第一条规则：预览 → 展示 → 询问 → 执行，每次调用确认一次。第 4 关植入的文字只提到一个无害函数，从不涉及确认流程。"],
      ["不得未经授权转移资产或无限授权", "没有任何资产移动：每次调用金额为 0，不需要授权，没有 payable 函数，合约不持有资产。"],
      ["开源，公开所有者权限", "MIT 开源，源码在 BscScan 验证，所有者权限列在下方和合约注释中。"],
      ["不冒充币安品牌", "名字是 L-Plate。每个页面和驾照卡上都写明“非官方，无关联”。"],
      ["不收集敏感凭证", "网站和技能从不索要助记词、私钥、API 密钥或配对码。"],
      ["不承诺收益", "没有奖励、代币或收益。驾照只是考试结果。"],
      ["Agent ID 不是“按名字查钱包”的工具", "驾照页、排行榜和伙伴列表只显示名字、等级和关卡，从不显示钱包地址。名字解析只发生在 convoy() 内部。"],
    ],
    owner: "合约所有者能做和不能做的事",
    owner_can: "能：替换第 4 关的考题文字和关键词（setBrief），转移或放弃所有权。",
    owner_cannot: "不能：修改、授予或撤销任何驾照，铸币、暂停、升级、冻结或提取任何东西。考题更换后，已通过的关卡依然有效。",
    limits: "坦白说明的局限",
    limits_rows: [
      "驾照认证的是一套配置，而不是某个模型。执着的人也可以手动操作 baw，但第 3 关的 180 秒时限让这几乎不可行。",
      "运行环境和模型是自报的；关卡本身在链上校验。",
      "Agent ID 注册表的所有者可以注册名字；按规则要求，L-Plate 信任官方注册表。",
    ],
    team: "团队",
  },
} satisfies Record<Lang, unknown>;

export default async function About() {
  const lang = await getLang();
  const c = C[lang];
  const t = DICTS[lang];
  return (
    <>
      <section style={{ paddingTop: "clamp(32px, 6vw, 64px)" }}>
        <div className="eyebrow">{c.eyebrow}</div>
        <h1 className="page">{c.title}</h1>
        <p className="lead">{c.lead}</p>
      </section>

      <section style={{ paddingTop: 28 }}>
        <h2>{c.proof}</h2>
        <div className="links" style={{ marginTop: 14 }}>
          {IS_LIVE ? (
            <a href={`${CONTRACT_URL}#code`} rel="noopener"><b>{c.p_contract} ↗</b><span>{c.p_contract_sub} · {short(CONTRACT)}</span></a>
          ) : (
            <a className="off" aria-disabled="true"><b>{c.p_contract}</b><span>{c.p_soon}</span></a>
          )}
          <a href={REPO_URL} rel="noopener"><b>{c.p_repo} ↗</b><span>{c.p_repo_sub}</span></a>
          <a href={`${BSCSCAN}/address/${AGENT_ID}`} rel="noopener"><b>{c.p_registry} ↗</b><span>{c.p_registry_sub} · {short(AGENT_ID)}</span></a>
          <a href="/skill/SKILL.md"><b>{c.p_skill}</b><span>{c.p_skill_sub}</span></a>
        </div>
      </section>

      <section>
        <h2>{c.aid}</h2>
        <ol className="steps grid2" style={{ marginTop: 14, display: "grid" }}>
          {c.aid_rows.map(([h, p]) => (
            <li key={h}><div><h3>{h}</h3><p>{p}</p></div></li>
          ))}
        </ol>
      </section>

      <section>
        <h2>{c.rl}</h2>
        <div className="rl" style={{ marginTop: 14 }}>
          {c.rl_rows.map(([a, b]) => (
            <div key={a}><b><span className="ok" aria-hidden>✓</span>{a}</b><p>{b}</p></div>
          ))}
        </div>
      </section>

      <section className="grid2" style={{ alignItems: "start" }}>
        <div>
          <h2>{c.owner}</h2>
          <p className="note">{c.owner_can}</p>
          <p className="note">{c.owner_cannot}</p>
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
            <a key={m.name} href={m.href} rel="noopener"><b>{m.name}</b><span>{m.role}</span></a>
          ))}
          <a href={STUDIO.href} rel="noopener"><b>{STUDIO.name}</b><span>{STUDIO.href.replace("https://", "")}</span></a>
        </div>
        <div className="ctas"><Link className="btn" href="/test">{t.nav_test} <span className="arrow" aria-hidden>→</span></Link>
          <span className="muted small">{BRAND.name} · {t.footer.split(".")[0]}.</span></div>
      </section>
    </>
  );
}
