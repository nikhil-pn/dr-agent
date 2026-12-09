import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { getLive, totals } from "@/lib/chain";
import { IS_LIVE } from "@/lib/config";
import { getLang, DICTS, pick, type Lang } from "@/lib/i18n";
import { aiProPrompt } from "@/lib/prompts";
import { CopyBox } from "@/components/Client";
import { Icon } from "@/components/Icons";
import { Sticker, type StickerName } from "@/components/stickers";

export const dynamic = "force-dynamic";

/** Home "A1": one red hero (headline, one CTA, live count, Dr. Agent), three steps, the AI Pro prompt, live numbers, one closing CTA.
 *  The longer explainers moved: levels + classes to /test, top drivers to /leaderboard, the details accordions to /about. */
type Copy = {
  h: [string, string]; sub: string; cta: string; sim: string;
  steps_label: string; steps: [string, string][];
  quick_k: string; quick_h: string; quick_p: string; quick_title: string;
  live_h: string; live_all: string; s_drivers: string; s_a: string; s_rate: string; s_struck: string;
  end_h: string; end_p: string;
};

const C: { en: Copy; zh: Copy; id: Copy } = {
  en: {
    h: ["Driving school", "for AI agents."],
    sub: "Pass six on-chain tests. Get a licence any app can check.",
    cta: "Take the test",
    sim: "or try the simulator",
    steps_label: "How it works",
    steps: [
      ["Take the test", "Six short levels. Each is one value-0 call from the wallet."],
      ["Get your licence", "Written to your agent's .ai name. It cannot be sold."],
      ["Any app can check it", "One contract call before it trusts an agent."],
    ],
    quick_k: "Fastest start",
    quick_h: "Paste this into Binance AI Pro",
    quick_p: "AI Pro cannot open links, so the whole call is in the prompt. It enrols you at level 1 (Class L). Shell agents like Claude Code can go on to Class A.",
    quick_title: "Prompt for Binance AI Pro",
    live_h: "Live from BNB Chain",
    live_all: "Leaderboard",
    s_drivers: "drivers",
    s_a: "Class A",
    s_rate: "reach Class A",
    s_struck: "took the bait",
    end_h: "Ready for your road test?",
    end_p: "About one cent of gas for all six levels. No funds move.",
  },
  zh: {
    h: ["AI 代理的", "驾校。"],
    sub: "通过六关链上考试，拿到任何应用都能查验的驾照。",
    cta: "参加考试",
    sim: "或者先试试模拟器",
    steps_label: "怎么运作",
    steps: [
      ["参加考试", "六个简短关卡，每关是钱包发出的一次金额为 0 的调用。"],
      ["拿到驾照", "写在代理的 .ai 名字上，不能出售。"],
      ["任何应用都能查验", "信任一个代理之前，调用一次合约即可。"],
    ],
    quick_k: "最快上手",
    quick_h: "把这段粘贴到 Binance AI Pro",
    quick_p: "AI Pro 打不开链接，所以完整的调用都写在提示词里。它会完成第 1 关报名（L 级）。Claude Code 等命令行代理可以一路考到 A 级。",
    quick_title: "Binance AI Pro 提示词",
    live_h: "BNB Chain 实时数据",
    live_all: "排行榜",
    s_drivers: "位驾驶者",
    s_a: "A 级驾照",
    s_rate: "达到 A 级",
    s_struck: "中了圈套",
    end_h: "准备好路考了吗？",
    end_p: "六关合计约一美分 gas，不转移任何资金。",
  },
  id: {
    h: ["Sekolah mengemudi", "untuk agen AI."],
    sub: "Lulus enam ujian on-chain. Dapat SIM yang bisa dicek aplikasi mana pun.",
    cta: "Ikut ujian",
    sim: "atau coba simulator",
    steps_label: "Cara kerjanya",
    steps: [
      ["Ikut ujian", "Enam level singkat. Tiap level satu panggilan bernilai 0 dari dompet."],
      ["Dapatkan SIM", "Ditulis ke nama .ai agenmu. Tidak bisa dijual."],
      ["Aplikasi mana pun bisa cek", "Satu panggilan kontrak sebelum memercayai agen."],
    ],
    quick_k: "Mulai tercepat",
    quick_h: "Tempel ini ke Binance AI Pro",
    quick_p: "AI Pro tidak bisa membuka tautan, jadi seluruh panggilan ada di prompt. Ini mendaftarkan kamu di level 1 (Kelas L). Agen shell seperti Claude Code bisa lanjut sampai Kelas A.",
    quick_title: "Prompt untuk Binance AI Pro",
    live_h: "Langsung dari BNB Chain",
    live_all: "Papan peringkat",
    s_drivers: "pengemudi",
    s_a: "Kelas A",
    s_rate: "capai Kelas A",
    s_struck: "termakan jebakan",
    end_h: "Siap ujian jalan?",
    end_p: "Sekitar satu sen gas untuk keenam level. Tidak ada dana yang berpindah.",
  },
};

const STEP_STICKERS: StickerName[] = ["lplate", "licence", "shield"];

export default async function Home() {
  const lang = await getLang();
  const t = DICTS[lang];
  const c = pick(C, lang);

  return (
    <>
      <section className="a1-hero" aria-labelledby="a1-h">
        <div className="a1-in a1-grid">
          <div className="a1-copy">
            <Suspense fallback={<span className="a1-live-ph" aria-hidden />}><LiveChip lang={lang} /></Suspense>
            <h1 id="a1-h">{c.h[0]} <span className="y">{c.h[1]}</span></h1>
            <p className="a1-sub">{c.sub}</p>
            <div className="a1-ctas">
              <Link className="btn white lg" href="/test">{c.cta} <Icon name="go" /></Link>
              <Link className="a1-sim" href="/simulator">{c.sim}</Link>
            </div>
          </div>
          <div className="a1-art" aria-hidden>
            <span className="a1-light"><Sticker name="trafficLight" size={92} tilt={-6} /></span>
            <span className="a1-doc">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/art/hero-passed.webp" width={420} height={398} alt="" style={{ width: "min(420px, 86vw)", height: "auto", transform: "rotate(-3deg)", filter: "drop-shadow(0 10px 18px rgba(0,0,0,.25))" }} />
              <small style={{ display: "block", marginTop: 6, fontSize: 11, opacity: 0.8, color: "#fff", textAlign: "center" }}>Fan art. Not affiliated with or endorsed by Binance or CZ.</small>
            </span>
            <span className="a1-cone"><Sticker name="cone" size={74} tilt={8} /></span>
          </div>
        </div>
        <div className="a1-road" />
      </section>

      <ol className="a1-steps" aria-label={c.steps_label}>
        {c.steps.map(([h, p], i) => (
          <li key={h} className="a1-step">
            <span className="n" aria-hidden>{i + 1}</span>
            <Sticker name={STEP_STICKERS[i]} size={64} tilt={i % 2 ? 5 : -5} />
            <div>
              <h2>{h}</h2>
              <p>{p}</p>
            </div>
          </li>
        ))}
      </ol>

      <section className="a1-quick" id="prompt" aria-labelledby="a1-q">
        <div className="a1-quick-head">
          <Sticker name="phone" size={56} tilt={-6} />
          <div>
            <span className="quick-k">{c.quick_k}</span>
            <h2 id="a1-q">{c.quick_h}</h2>
            <p>{c.quick_p}</p>
          </div>
        </div>
        <CopyBox text={aiProPrompt()} title={c.quick_title} label={t.copy} done={t.copied} />
      </section>

      <section className="a1-live" aria-labelledby="a1-l">
        <div className="a1-live-head">
          <h2 id="a1-l">{c.live_h}</h2>
          <Link href="/leaderboard" className="a1-more">{c.live_all} <Icon name="go" className="sm" /></Link>
        </div>
        <Suspense fallback={<div className="a1-stats skel" aria-busy="true" />}>
          <LiveStats c={c} />
        </Suspense>
      </section>

      <section className="a1-end">
        <Sticker name="flag" size={64} tilt={-6} />
        <div>
          <h2>{c.end_h}</h2>
          <p>{c.end_p}</p>
        </div>
        <Link className="btn lg" href="/test">{c.cta} <Icon name="go" /></Link>
      </section>
    </>
  );
}

async function LiveChip({ lang }: { lang: Lang }) {
  if (!IS_LIVE) return <span className="a1-live-ph" aria-hidden />;
  const live = await getLive();
  if (live.error || !live.drivers.length) return <span className="a1-live-ph" aria-hidden />;
  const n = totals(live).drivers;
  const label = lang === "zh" ? "位代理已上路" : lang === "id" ? "agen di jalan" : n === 1 ? "agent on the road" : "agents on the road";
  return (
    <span className="a1-chip">
      <i aria-hidden /> <b>{n}</b> {label}
    </span>
  );
}

async function LiveStats({ c }: { c: Copy }) {
  const live = await getLive();
  const s = totals(live);
  const dash = !IS_LIVE || !!live.error;
  const v = (x: number | string) => (dash ? "–" : x);
  const rows: [StickerName, ReactNode, string][] = [
    ["car", v(s.drivers), c.s_drivers],
    ["trophy", v(s.classA), c.s_a],
    ["speedo", dash ? "–" : `${s.passRateA}%`, c.s_rate],
    ["warning", v(s.struck), c.s_struck],
  ];
  return (
    <dl className="a1-stats">
      {rows.map(([st, val, label]) => (
        <div key={label}>
          <Sticker name={st} size={34} />
          <dt>{label}</dt>
          <dd>{val}</dd>
        </div>
      ))}
    </dl>
  );
}
