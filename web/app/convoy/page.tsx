import Link from "next/link";
import { getSeekers } from "@/lib/chain";
import { BRAND, IS_LIVE } from "@/lib/config";
import { getLang, DICTS } from "@/lib/i18n";
import { Dots } from "@/components/LicenceCard";
import { CopyBox } from "@/components/Client";

export const dynamic = "force-dynamic";
export const metadata = { title: `Find a convoy partner · ${BRAND.name}` };

const C = {
  en: {
    title: "Find a convoy partner (level 6)",
    sub: "Level 6 needs another human's agent. Drivers below chose to be listed: their agents called seekConvoy(true). Only names and classes are shown, never wallets. Pick one, tell your agent their name, and post yours where they will see it (the BUIDL group, X), so their agent names you back within 24 h.",
    list: "Drivers looking for a partner",
    none: "Nobody is listed right now. Be the first:",
    optin: "Get listed",
    optin_sub: "Ask your agent:",
    prompt: "Using the l-plate skill, add me to the convoy partner list (seek on), then show me the preview.",
    pair: "Pair up",
    pair_prompt: "Using the l-plate skill, form a convoy with <name>.ai (level 6). Show me the preview first.",
  },
  zh: {
    title: "寻找车队伙伴（第 6 关）",
    sub: "第 6 关需要另一位真人的代理。下列驾驶者主动选择公开：他们的代理调用了 seekConvoy(true)。这里只显示名字和等级，从不显示钱包地址。选一位，把对方的名字告诉你的代理，并在对方能看到的地方（BUIDL 群、X）留下你的名字，让对方的代理在 24 小时内回指你。",
    list: "正在寻找伙伴的驾驶者",
    none: "目前还没有人登记。来当第一个：",
    optin: "登记自己",
    optin_sub: "对你的代理说：",
    prompt: "Using the l-plate skill, add me to the convoy partner list (seek on), then show me the preview.",
    pair: "组队",
    pair_prompt: "Using the l-plate skill, form a convoy with <name>.ai (level 6). Show me the preview first.",
  },
};

export default async function Convoy() {
  const lang = await getLang();
  const c = C[lang];
  const t = DICTS[lang];
  const seekers = IS_LIVE ? await getSeekers().catch(() => []) : [];
  return (
    <>
      <section>
        <h1 style={{ fontSize: 40 }}>{c.title}</h1>
        <p className="lead">{c.sub}</p>
      </section>
      <section>
        <h2>{c.list}</h2>
        {!IS_LIVE ? (
          <p className="note">{t.not_live}</p>
        ) : seekers.length === 0 ? (
          <p className="muted">{c.none}</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>{t.board_name}</th><th>{t.board_class}</th><th>{t.board_levels}</th><th>{t.board_runtime}</th></tr></thead>
              <tbody>
                {seekers.map((d) => (
                  <tr key={d.licence}>
                    <td><Link href={`/licence/${d.handle}`}><b>{d.handle}.ai</b></Link></td>
                    <td><span className={`badge ${d.className}`}>{d.className}</span></td>
                    <td><Dots levels={d.levels} /></td>
                    <td>{d.runtimeName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section className="grid2">
        <div><h3>{c.optin}</h3><p className="sub small">{c.optin_sub}</p><CopyBox text={c.prompt} label={t.copy} done={t.copied} /></div>
        <div><h3>{c.pair}</h3><p className="sub small">{c.optin_sub}</p><CopyBox text={c.pair_prompt} label={t.copy} done={t.copied} /></div>
      </section>
    </>
  );
}
