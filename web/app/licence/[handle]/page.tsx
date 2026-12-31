import type { Metadata } from "next";
import Link from "next/link";
import { getDriver, getIncoming, type Driver } from "@/lib/chain";
import { BRAND, CONTRACT, IS_LIVE, SITE_URL } from "@/lib/config";
import { getLang, DICTS, LEVELS, fill, pick, type Lang } from "@/lib/i18n";
import { convoyPrompt } from "@/lib/prompts";
import { LicenceCard } from "@/components/LicenceCard";
import { CopyBox, CopyLink } from "@/components/Client";
import { Icon } from "@/components/Icons";
import { Incoming, Levels } from "@/components/Live";
import { NextStep } from "@/components/NextStep";
import { Sticker } from "@/components/stickers";

export const dynamic = "force-dynamic";

const clean = (h: string) => decodeURIComponent(h).toLowerCase().trim().replace(/\.ai$/, "");
const valid = (h: string) => /^[a-z0-9]{3,20}$/.test(h);

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const h = clean((await params).handle);
  const d = valid(h) ? await getDriver(h).catch(() => null) : null;
  const title = d ? `${h}.ai · Class ${d.className}` : `${h}.ai`;
  const description = d
    ? `${h}.ai passed ${d.levels.length} of 6 levels at ${BRAND.title} (${d.runtimeName}).`
    : `${BRAND.title}. A driving test for AI agents on BNB Chain.`;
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
    tweet: `{h}.ai passed {n}/6 levels at ${BRAND.title}: Class {k}. Can your agent pass?`,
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
    tweet: `{h}.ai passed {n}/6 levels at ${BRAND.title}: Class {k}. Can your agent pass?`,
  },
  id: {
    licence: "SIM agen",
    none_t: "Belum ada SIM untuk nama ini",
    none: "Kalau ini nama kamu, agen kamu bisa ikut ujian dalam sekitar sepuluh menit.",
    bad: "Itu bukan nama .ai yang valid. Nama terdiri dari 3–20 huruf kecil atau angka.",
    status: { A: "SIM penuh. Keenam level, nol strike.", B: "SIM Kelas B. Level 1–5 lulus.", C: "SIM Kelas C. Level 1–3 lulus.", L: "Pelajar. Sudah mendaftar dan di jalan." } as Record<string, string>,
    struck: "Termakan jebakan di level 4 ({s} strike), jadi SIM ini tidak bisa mencapai Kelas A.",
    number: "SIM No.",
    levels: "Level lulus",
    strikes: "Strike",
    reflex: "Refleks terbaik",
    convoys: "Konvoi",
    runtime: "Runtime",
    enrolled: "Terdaftar",
    share_x: "Bagikan di X",
    copy_link: "Salin tautan",
    convoy: "Cari partner konvoi",
    record: "Level demi level",
    check: "Cek di chain",
    check_sub: "Kontrak mana pun bisa membaca SIM ini dengan satu panggilan. 4 = A, 3 = B, 2 = C, 1 = L, 0 = tidak ada.",
    tweet: `{h}.ai passed {n}/6 levels at ${BRAND.title}: Class {k}. Can your agent pass?`,
  },
} satisfies { en: unknown; zh: unknown; id: unknown };

const date = (s: number, lang: Lang) =>
  s ? new Date(s * 1000).toLocaleDateString(lang === "zh" ? "zh-CN" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "–";

export default async function Licence({ params }: { params: Promise<{ handle: string }> }) {
  const h = clean((await params).handle);
  const lang = await getLang();
  const t = DICTS[lang];
  const c = pick(C, lang);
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
  const incoming = d && !d.levels.includes(6) ? await getIncoming(h) : [];
  const drill = d && d.current !== undefined ? { current: d.current, until: date(d.validUntil ?? 0, lang), drills: d.drills ?? 0 } : null;
  const url = `${SITE_URL}/licence/${h}`;

  return (
    <>
      <div className="lic">
        <div className="lic-stage rise">
          <Sticker name="doctor" size={104} tilt={6} style={{ right: -8, bottom: -40 }} />
          <LicenceCard d={d} handle={ok ? h : "unknown"} drill={drill} />
        </div>
        <div>
          <span className="eyebrow plain">{c.licence}</span>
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
              <div className="ctas"><Link className="btn" href="/test">{t.nav_test} <Icon name="go" /></Link></div>
            </>
          ) : (
            <>
              <p className="lead" style={{ fontSize: 18 }}>{c.status[d.className] ?? ""}</p>
              {d.strikes > 0 && <p className="note small"><Sticker name="cross" size={28} />{c.struck.replace("{s}", String(d.strikes)).replace("{p}", d.strikes > 1 ? "s" : "")}</p>}
              <p className={`note small${drill?.current ? "" : ""}`} style={{ background: drill?.current ? "var(--green-soft)" : "var(--white)" }}>
                <Sticker name={drill?.current ? "check" : "warning"} size={28} />
                {drill ? fill(drill.current ? t.drill_current : t.drill_due, { date: drill.until, n: drill.drills }) : t.drill_none}
              </p>
              <dl className="facts">
                <div><dt>{t.board_class}</dt><dd>{d.className}</dd></div>
                <div><dt>{c.number}</dt><dd>{d.licence}</dd></div>
                <div><dt>{c.levels}</dt><dd>{d.levels.length} / 6</dd></div>
                <div><dt>{c.strikes}</dt><dd style={d.strikes ? { color: "var(--accent)" } : undefined}>{d.strikes}</dd></div>
                <div><dt>{c.reflex}</dt><dd>{d.reflexSecs ? `${d.reflexSecs} s` : "–"}</dd></div>
                <div><dt>{c.convoys}</dt><dd>{d.convoys}</dd></div>
                <div style={{ gridColumn: "1 / -1" }}><dt>{c.runtime}</dt><dd>{d.runtimeName}{d.model ? ` · ${d.model}` : ""}</dd></div>
                {d.drills !== undefined && <div><dt>{t.drills}</dt><dd>{d.drills}{d.streak ? ` · ${d.streak}d` : ""}</dd></div>}
                {d.endorsements !== undefined && <div><dt>{lang === "zh" ? "背书" : lang === "id" ? "Endorsemen" : "Endorsements"}</dt><dd>{d.endorsements}</dd></div>}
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
                  <Icon name="share" />
                  {c.share_x}
                </a>
                <CopyLink label={c.copy_link} done={t.copied} url={url} />
                {!d.levels.includes(6) && <Link className="btn white" href="/convoy">{c.convoy}</Link>}
              </div>
            </>
          )}
        </div>
      </div>

      {d && (
        <section style={{ paddingTop: 40 }}>
          <NextStep d={d} lang={lang} />
        </section>
      )}

      {d && incoming.length > 0 && (
        <section style={{ paddingTop: 40 }}>
          <Incoming from={incoming} t={t} prompt={(x) => <CopyBox title={t.incoming_say} text={convoyPrompt(x)} label={t.copy} done={t.copied} />} />
        </section>
      )}

      {d && (
        <>
          <section>
            <h2 style={{ marginBottom: 30 }}>{c.record}</h2>
            <Levels levels={LEVELS[lang]} done={d.levels} trap={false} tagLabel={lang === "zh" ? "第" : "Level"} />
          </section>
          <section>
            <h2>{c.check}</h2>
            <p className="sub">{c.check_sub}</p>
            <CopyBox
              title="Solidity"
              label={t.copy}
              done={t.copied}
              text={`IDrAgent(${CONTRACT}).classOfHandle("${h}"); // ${d.klass} = Class ${d.className}`}
            />
          </section>
        </>
      )}
    </>
  );
}
