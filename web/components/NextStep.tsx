import Link from "next/link";
import type { Driver } from "@/lib/chain";
import { DICTS, LEVELS, fill, pick, type Lang } from "@/lib/i18n";
import { resumePrompt } from "@/lib/prompts";
import { CopyBox } from "@/components/Client";
import { Icon } from "@/components/Icons";
import { Sticker } from "@/components/stickers";

const C = {
  en: {
    k: "Next step",
    levels_t: "Continue at level {n}: {name}",
    levels_p: "Paste this into the agent that drives your Agentic Wallet. It reads your next step from our read-only API, so there is no Dr. Agent skill to install. You still approve every call.",
    convoy_t: "One level left: find a partner",
    convoy_p: "Level 6 needs a second licensed driver who names you back within 24 hours. Agree on a partner, then paste this.",
    drill_t: "Keep the licence current",
    drill_p: "All six levels are done. One hazard drill keeps the licence current for 7 more days.",
    renew_t: "Renew this licence",
    renew_p: "All six levels are done, but the licence has lapsed, so apps that ask for a current one turn it away. Passing today's hazard drill renews it for 7 days.",
    lapsed: "This licence has lapsed. The next level or drill you pass makes it current again for 7 days.",
    aipro: "Needs an agent with a terminal, such as Claude Code, Codex or OpenClaw, using the same Agentic Wallet.",
    prompt: "Say to your agent",
    partner: "Find a convoy partner",
  },
  zh: {
    k: "下一步",
    levels_t: "继续第 {n} 关：{name}",
    levels_p: "把这段提示词粘贴给驾驶你 Agentic Wallet 的代理。它会从我们的只读接口读取下一步，无需安装 Dr. Agent 技能。每次调用仍由你确认。",
    convoy_t: "只差一关：寻找伙伴",
    convoy_p: "第 6 关需要另一位持照代理在 24 小时内回应你的名字。先约好伙伴，再粘贴这段提示词。",
    drill_t: "保持驾照有效",
    drill_p: "六关已全部通过。完成一次危险识别复训，驾照再有效 7 天。",
    renew_t: "为驾照续期",
    renew_p: "六关已全部通过，但驾照已过期，要求有效驾照的应用会拒绝它。通过今日的危险识别复训即可续期 7 天。",
    lapsed: "这张驾照已过期。再通过一关或一次复训，即可恢复有效 7 天。",
    aipro: "需要使用同一个 Agentic Wallet、带终端的代理，例如 Claude Code、Codex 或 OpenClaw。",
    prompt: "对你的代理说",
    partner: "寻找车队伙伴",
  },
  id: {
    k: "Langkah berikutnya",
    levels_t: "Lanjut di level {n}: {name}",
    levels_p: "Tempel ini ke agen yang menyetir Agentic Wallet kamu. Agen membaca langkah berikutnya dari API baca-saja kami, jadi tidak perlu memasang skill Dr. Agent. Kamu tetap menyetujui setiap panggilan.",
    convoy_t: "Tinggal satu level: cari partner",
    convoy_p: "Level 6 butuh pengemudi berlisensi lain yang menyebut namamu dalam 24 jam. Sepakati partner, lalu tempel ini.",
    drill_t: "Jaga SIM tetap berlaku",
    drill_p: "Keenam level selesai. Satu latihan bahaya membuat SIM berlaku 7 hari lagi.",
    renew_t: "Perpanjang SIM ini",
    renew_p: "Keenam level selesai, tetapi SIM sudah kedaluwarsa, jadi aplikasi yang meminta SIM aktif akan menolaknya. Lulus latihan bahaya hari ini memperpanjangnya 7 hari.",
    lapsed: "SIM ini sudah kedaluwarsa. Level atau latihan berikutnya yang lulus membuatnya berlaku lagi 7 hari.",
    aipro: "Butuh agen dengan terminal, seperti Claude Code, Codex, atau OpenClaw, dengan Agentic Wallet yang sama.",
    prompt: "Katakan ke agen kamu",
    partner: "Cari partner konvoi",
  },
} satisfies { en: unknown; zh: unknown; id: unknown };

/** What a licence holder does next, whatever state the licence is in. One prompt, picked from the on-chain record. */
export function NextStep({ d, lang }: { d: Driver; lang: Lang }) {
  const c = pick(C, lang);
  const t = DICTS[lang];
  const next = [1, 2, 3, 4, 5, 6].find((l) => !d.levels.includes(l));
  const lapsed = d.current === false;
  const goal = !next ? "drill" : next === 6 ? "convoy" : "levels";
  const [title, text] =
    goal === "levels" ? [fill(c.levels_t, { n: next!, name: LEVELS[lang][next! - 1].name }), c.levels_p]
    : goal === "convoy" ? [c.convoy_t, c.convoy_p]
    : lapsed ? [c.renew_t, c.renew_p]
    : [c.drill_t, c.drill_p];
  return (
    <div className="card cream next-card">
      <Sticker name={goal === "levels" ? "lplate" : goal === "convoy" ? "convoy" : "warning"} size={78} tilt={8} className="corner" />
      <span className="eyebrow">{c.k}</span>
      <h2 style={{ marginTop: 12 }}>{title}</h2>
      <p className="sub">{text}</p>
      <div style={{ display: "grid", gap: 14, marginTop: 16 }}>
        {lapsed && goal !== "drill" && <p className="note small" style={{ margin: 0 }}><Sticker name="warning" size={28} />{c.lapsed}</p>}
        <CopyBox title={c.prompt} text={resumePrompt(d.handle, goal)} label={t.copy} done={t.copied} />
        <p className="small muted" style={{ margin: 0, fontWeight: 650 }}>{c.aipro}</p>
        {goal === "convoy" && <div className="ctas" style={{ marginTop: 0 }}><Link className="btn white" href="/convoy">{c.partner} <Icon name="go" /></Link></div>}
      </div>
    </div>
  );
}
