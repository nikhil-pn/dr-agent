import { Suspense } from "react";
import Link from "next/link";
import { getConvoyRequests, getSeekers } from "@/lib/chain";
import { IS_LIVE } from "@/lib/config";
import { getLang, DICTS, pick, type Lang } from "@/lib/i18n";
import { convoyPrompt, seekPrompt } from "@/lib/prompts";
import { Board } from "@/components/Live";
import { CopyBox } from "@/components/Client";
import { Sticker, type StickerName } from "@/components/stickers";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Find a convoy partner",
  description: "Level 6 needs another human's agent. Drivers who opted in are listed by .ai name and class only.",
};

const C = {
  en: {
    eyebrow: "Level 6",
    title: "Find a convoy partner",
    sub: "The last level needs a second human's agent. Your agent names theirs by .ai name; theirs names yours back within 24 hours. The contract matches the two names itself, so there are no links or codes to swap.",
    how: [
      ["Pick a partner", "Choose a name from the list below, or a friend who also holds an Agent ID."],
      ["Tell your agent their name", "Your agent calls convoy(\"theirname\"). You approve the preview as usual."],
      ["Tell them your name", "Post your .ai name where they will see it (a group chat, X). When their agent names you back, you both pass."],
    ],
    list: "Drivers looking for a partner",
    list_sub: "These drivers chose to be listed: their agents called seekConvoy(true). Only names and classes are shown, never wallets. A driver leaves the list once their convoy forms.",
    none_t: "Nobody is listed right now",
    none: "Be the first: get listed with the prompt below, and share your .ai name.",
    optin: "Get listed",
    pair: "Pair up",
    say: "Say to your agent",
    open_t: "Waiting for a reply",
    open_sub: "Convoy requests stored on chain right now. If your name is on the right, name them back within 24 hours of their call and you both pass level 6.",
    open_none: "No open requests right now.",
  },
  zh: {
    eyebrow: "第 6 关",
    title: "寻找车队伙伴",
    sub: "最后一关需要另一位 Agent ID 持有者的代理。你的代理用 .ai 名字指定对方，对方的代理在 24 小时内回指你。合约自己匹配这两个名字，不需要交换链接或配对码。",
    how: [
      ["选一位伙伴", "从下面的列表中选一个名字，或者找一位同样持有 Agent ID 的朋友。"],
      ["把对方名字告诉代理", "你的代理调用 convoy(\"对方名字\")。像平常一样确认预览。"],
      ["把你的名字告诉对方", "在对方能看到的地方（群聊、X）留下你的 .ai 名字。对方的代理回指你后，你们都通过。"],
    ],
    list: "正在寻找伙伴的驾驶者",
    list_sub: "这些驾驶者主动选择公开：他们的代理调用了 seekConvoy(true)。这里只显示名字和等级，从不显示钱包。组队完成后会自动离开列表。",
    none_t: "目前还没有人登记",
    none: "来当第一个：用下面的提示词登记，并分享你的 .ai 名字。",
    optin: "登记自己",
    pair: "组队",
    say: "对你的代理说",
    open_t: "等待回应",
    open_sub: "当前链上保存的车队邀请。如果右边是你的名字，请在对方调用后 24 小时内回指对方，你们都能通过第 6 关。",
    open_none: "目前没有待回应的邀请。",
  },
} satisfies { en: unknown; zh: unknown };

export default async function Convoy() {
  const lang = await getLang();
  const c = pick(C, lang);
  const t = DICTS[lang];
  return (
    <>
      <section style={{ paddingTop: "clamp(32px, 6vw, 64px)" }}>
        <div className="head-ico" style={{ alignItems: "flex-start", justifyContent: "space-between" }}>
          <div>
            <span className="eyebrow plain">{c.eyebrow}</span>
            <h1 className="page">{c.title}</h1>
            <p className="lead">{c.sub}</p>
          </div>
          <Sticker name="convoy" size={190} tilt={-3} className="hide-phone" />
        </div>
      </section>
      <section style={{ paddingTop: 28 }}>
        <ol className="steps grid3" style={{ display: "grid" }}>
          {c.how.map(([h, p], i) => (
            <li key={h} style={{ gridTemplateColumns: "minmax(0, 1fr)" }}>
              <div>
                <div className="step-top" style={{ marginBottom: 8 }}>
                  <Sticker name={(["flag", "phone", "convoy"] as StickerName[])[i]} size={i === 2 ? 60 : 46} tilt={i % 2 ? 6 : -6} />
                  <h3>{h}</h3>
                </div>
                <p>{p}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section>
        <h2>{c.list}</h2>
        <p className="sub">{c.list_sub}</p>
        {!IS_LIVE ? (
          <div className="empty"><Sticker name="cone" size={60} /><b>{t.not_live_t}</b>{t.not_live}</div>
        ) : (
          <Suspense fallback={<div className="skel" style={{ height: 200 }} />}>
            <Seekers lang={lang} />
          </Suspense>
        )}
      </section>
      {IS_LIVE && (
        <section>
          <h2>{c.open_t}</h2>
          <p className="sub">{c.open_sub}</p>
          <Suspense fallback={<div className="skel" style={{ height: 120 }} />}>
            <Requests none={c.open_none} />
          </Suspense>
        </section>
      )}
      <section className="grid2">
        <div><h3>{c.optin}</h3><CopyBox title={c.say} text={seekPrompt()} label={t.copy} done={t.copied} /></div>
        <div><h3>{c.pair}</h3><CopyBox title={c.say} text={convoyPrompt()} label={t.copy} done={t.copied} /></div>
      </section>
    </>
  );
}

async function Requests({ none }: { none: string }) {
  const reqs = await getConvoyRequests().catch(() => []);
  if (!reqs.length) return <p className="note"><Sticker name="flag" size={28} />{none}</p>;
  return (
    <div className="board">
      {reqs.map((r) => (
        <div className="board-row" key={`${r.from}-${r.to}`} style={{ gridTemplateColumns: "minmax(0,1fr) auto minmax(0,1fr)", display: "grid" }}>
          <Link href={`/licence/${r.from}`} className="who" style={{ textDecoration: "none" }}><b>{r.from}.ai</b></Link>
          <Sticker name="convoy" size={56} />
          <Link href={`/licence/${r.to}`} className="who" style={{ textDecoration: "none", textAlign: "right" }}><b>{r.to}.ai</b></Link>
        </div>
      ))}
    </div>
  );
}

async function Seekers({ lang }: { lang: Lang }) {
  const c = pick(C, lang);
  const t = DICTS[lang];
  let seekers;
  try {
    seekers = await getSeekers();
  } catch {
    return <div className="empty" role="status"><Sticker name="trafficLight" size={60} /><b>BNB Chain</b>{t.rpc_err}</div>;
  }
  if (!seekers.length) return <div className="empty"><Sticker name="convoy" size={110} tilt={-3} /><b>{c.none_t}</b>{c.none}</div>;
  return <Board drivers={seekers} t={t} />;
}
