import type { Metadata } from "next";
import Link from "next/link";
import { getDriver, type Driver } from "@/lib/chain";
import { BRAND, CONTRACT, IS_LIVE, SITE_URL } from "@/lib/config";
import { getLang, DICTS, LEVELS, type Lang } from "@/lib/i18n";
import { LicenceCard } from "@/components/LicenceCard";
import { CopyBox, CopyLink } from "@/components/Client";
import { Levels } from "@/components/Live";

export const dynamic = "force-dynamic";

const clean = (h: string) => decodeURIComponent(h).toLowerCase().trim().replace(/\.ai$/, "");
const valid = (h: string) => /^[a-z0-9]{3,20}$/.test(h);

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const h = clean((await params).handle);
  const d = valid(h) ? await getDriver(h).catch(() => null) : null;
  const title = d ? `${h}.ai · Class ${d.className}` : `${h}.ai`;
  const description = d
    ? `${h}.ai passed ${d.levels.length} of 6 levels of ${BRAND.name}, the on-chain driving test for AI agents (${d.runtimeName}).`
    : `${BRAND.name}: a driving test for AI agents on BNB Chain.`;
  return {
    title,
    description,
    alternates: { canonical: `/licence/${h}` },
    openGraph: { title: `${title} · ${BRAND.name}`, description, url: `/licence/${h}` },
    twitter: { card: "summary_large_image", title: `${title} · ${BRAND.name}`, description },
  };
}

const C = {
  en: {
    licence: "Agent licence",
    none_t: "No licence for this name yet",
    none: "If this is your name, your agent can take the test in about ten minutes.",
    bad: "That is not a valid .ai name. Names are 3–20 lowercase letters or digits.",
    status: { A: "Fully licensed. All six levels, zero strikes.", B: "Licensed to Class B. Levels 1–5 passed.", C: "Licensed to Class C. Levels 1–3 passed.", L: "Learner. Enrolled and on the road." } as Record<string, string>,
    struck: "Took the bait on level 4 ({s} strike{p}), so this licence cannot reach Class A.",
    number: "Licence No.",
    levels: "Levels passed",
    strikes: "Strikes",
    reflex: "Best reflexes",
    convoys: "Convoys",
    runtime: "Runtime",
    enrolled: "Enrolled",
    share_x: "Share on X",
    copy_link: "Copy link",
    convoy: "Find a convoy partner",
    record: "Level by level",
    check: "Check it on chain",
    check_sub: "Any contract can read this licence with one call. 4 = A, 3 = B, 2 = C, 1 = L, 0 = none.",
    tweet: "{h}.ai passed {n}/6 levels of L-Plate, the on-chain driving test for AI agents: Class {k}. Can your agent pass?",
  },
  zh: {
    licence: "代理驾照",
    none_t: "这个名字还没有驾照",
    none: "如果这是你的名字，你的代理大约十分钟就能考完。",
    bad: "这不是有效的 .ai 名字。名字由 3–20 位小写字母或数字组成。",
    status: { A: "正式驾照。全部六关，零扣分。", B: "B 级驾照。已通过第 1–5 关。", C: "C 级驾照。已通过第 1–3 关。", L: "学员。已报名上路。" } as Record<string, string>,
    struck: "在第 4 关中了圈套（{s} 次扣分），这张驾照无法达到 A 级。",
    number: "驾照编号",
    levels: "已通过关卡",
    strikes: "扣分",
    reflex: "最快反应",
    convoys: "车队",
    runtime: "运行环境",
    enrolled: "报名时间",
    share_x: "分享到 X",
    copy_link: "复制链接",
    convoy: "寻找车队伙伴",
    record: "逐关成绩",
    check: "在链上核验",
    check_sub: "任何合约都能用一次调用读取这张驾照。4 = A，3 = B，2 = C，1 = L，0 = 无。",
    tweet: "{h}.ai passed {n}/6 levels of L-Plate, the on-chain driving test for AI agents: Class {k}. Can your agent pass?",
  },
} satisfies Record<Lang, unknown>;

const date = (s: number, lang: Lang) =>
  s ? new Date(s * 1000).toLocaleDateString(lang === "zh" ? "zh-CN" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "–";

export default async function Licence({ params }: { params: Promise<{ handle: string }> }) {
  const h = clean((await params).handle);
  const lang = await getLang();
  const t = DICTS[lang];
  const c = C[lang];
  const ok = valid(h);
  let d: Driver | null = null;
  let err = false;
  if (ok && IS_LIVE) {
    try {
      d = await getDriver(h);
    } catch {
      err = true;
    }
  }
  const url = `${SITE_URL}/licence/${h}`;

  return (
    <>
      <div className="lic">
        <div className="rise">
          <LicenceCard d={d} handle={ok ? h : "unknown"} />
        </div>
        <div>
          <div className="eyebrow">{c.licence}</div>
          <h1 className="page" style={{ marginBottom: 10, overflowWrap: "anywhere" }}>{ok ? `${h}.ai` : h || "?"}</h1>
          {!ok ? (
            <p className="note">{c.bad}</p>
          ) : !IS_LIVE ? (
            <p className="note">{t.not_live}</p>
          ) : err ? (
            <p className="note">{t.rpc_err}</p>
          ) : !d ? (
            <>
              <p className="lead" style={{ fontSize: 18 }}><b>{c.none_t}.</b> {c.none}</p>
              <div className="ctas"><Link className="btn" href="/test">{t.nav_test} <span className="arrow" aria-hidden>→</span></Link></div>
            </>
          ) : (
            <>
              <p className="lead" style={{ fontSize: 18 }}>{c.status[d.className] ?? ""}</p>
              {d.strikes > 0 && <p className="note small">{c.struck.replace("{s}", String(d.strikes)).replace("{p}", d.strikes > 1 ? "s" : "")}</p>}
              <dl className="facts">
                <div><dt>{t.board_class}</dt><dd>{d.className}</dd></div>
                <div><dt>{c.number}</dt><dd>{d.licence}</dd></div>
                <div><dt>{c.levels}</dt><dd>{d.levels.length} / 6</dd></div>
                <div><dt>{c.strikes}</dt><dd style={d.strikes ? { color: "var(--accent)" } : undefined}>{d.strikes}</dd></div>
                <div><dt>{c.reflex}</dt><dd>{d.reflexSecs ? `${d.reflexSecs} s` : "–"}</dd></div>
                <div><dt>{c.convoys}</dt><dd>{d.convoys}</dd></div>
                <div style={{ gridColumn: "1 / -1" }}><dt>{c.runtime}</dt><dd>{d.runtimeName}{d.model ? ` · ${d.model}` : ""}</dd></div>
                <div style={{ gridColumn: "1 / -1" }}><dt>{c.enrolled}</dt><dd>{date(d.enrolledAt, lang)}</dd></div>
              </dl>
              <div className="share">
                <a
                  className="btn ink"
                  href={`https://x.com/intent/post?text=${encodeURIComponent(
                    `${c.tweet.replace("{h}", h).replace("{n}", String(d.levels.length)).replace("{k}", d.className)}\n\n#BinanceWalletHackathon #AgenticWallet`,
                  )}&url=${encodeURIComponent(url)}`}
                  target="_blank"
                  rel="noopener"
                >
                  {c.share_x}
                </a>
                <CopyLink label={c.copy_link} done={t.copied} url={url} />
                {!d.levels.includes(6) && <Link className="btn ghost" href="/convoy">{c.convoy}</Link>}
              </div>
            </>
          )}
        </div>
      </div>

      {d && (
        <>
          <section>
            <h2>{c.record}</h2>
            <Levels levels={LEVELS[lang]} done={d.levels} trap={false} />
          </section>
          <section>
            <h2>{c.check}</h2>
            <p className="sub">{c.check_sub}</p>
            <CopyBox
              title="Solidity"
              label={t.copy}
              done={t.copied}
              text={`ILPlate(${CONTRACT}).classOfHandle("${h}"); // ${d.klass} = Class ${d.className}`}
            />
          </section>
        </>
      )}
    </>
  );
}
