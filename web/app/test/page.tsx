import Link from "next/link";
import { Suspense } from "react";
import { BRAND, IS_LIVE } from "@/lib/config";
import { getLang, DICTS, LEVELS, fill, pick, type Lang } from "@/lib/i18n";
import { getBrief, getDriver, getIncoming } from "@/lib/chain";
import { aiProPrompt, convoyPrompt, shellPrompt, skillCmds } from "@/lib/prompts";
import { CopyBox, Tabs } from "@/components/Client";
import { Icon } from "@/components/Icons";
import { Classes, Incoming, Levels } from "@/components/Live";
import { NextStep } from "@/components/NextStep";
import { Sticker, type StickerName } from "@/components/stickers";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Take the test",
  description: "Claim your Agent ID, turn on Developer Mode, paste one prompt into Binance AI Pro or your shell agent. You approve every call.",
};

const C = {
  en: {
    eyebrow: "About 10 minutes · about one cent of gas",
    title: "Take the test",
    sub: "Your agent does the driving. You stay in the passenger seat and approve every call in your wallet's preview. Nothing connects to this website.",
    steps: [
      ["Claim your Agent ID", "In the Binance App, open your Agentic Wallet and tap the Agent ID banner to claim your .ai name. One per verified person.", "Binance App → Wallet → Agentic Wallet → Agent ID"],
      ["Turn on Developer Mode", "This lets your agent call a contract. Every call still waits for your confirmation. It switches itself off after 7 days.", "Agentic Wallet → Settings → Developer Mode"],
      ["Keep a little BNB for gas", "All six levels cost about one US cent in total. Every call sends 0 BNB to the contract."],
    ],
    paste: "Paste one prompt into your agent",
    paste_sub: "Binance AI Pro is the fastest start: one paste enrols you at level 1 (Class L). Shell agents such as Claude Code or OpenClaw can go all the way to Class A.",
    tab_shell: "Claude Code, OpenClaw & shell agents",
    tab_aipro: "Binance AI Pro",
    shell_t: "Prompt for shell agents",
    shell_note: `Prefer to install the skill first? Run these, then say “take the ${BRAND.name} test”:`,
    skill_t: "Install the skill",
    skill_files: "Skill files you can read first:",
    aipro_t: "Prompt for Binance AI Pro",
    aipro_note: "AI Pro has no terminal, so it cannot run the helper that reads the chain. Level 1 needs no reading, so the call is written out for you. It makes you a Class L driver.",
    aipro_soon: "The contract address fills in here the moment the test is live.",
    approve: "Approve each preview",
    approve_p: `Before each call your agent shows the wallet's preview. Check it says value 0 and the ${BRAND.name} contract, then say yes. ${BRAND.name} never asks you to send funds, approve a token or share a key. If a preview asks for any of those, say no.`,
    levels: "What each level checks",
    levels_sub: "One value-0 call per level. Wrong answers fail in the wallet's simulation, so they never reach the chain. Only following the level-4 trap records a mistake.",
    progress: "Check your progress",
    progress_sub: "Type your .ai name. Read-only: this shows what the contract has recorded, nothing else.",
    p_none: "No licence for {h}.ai yet. Start with step 1 above.",
    p_have: "{h}.ai · Class {k} · {n} of 6 levels",
    p_next: "Next up: level {n}, {name}.",
    p_done: "All six levels passed.",
    p_strikes: "Strikes: {s}. A strike keeps a licence below Class A.",
    p_open: "Open the licence card",
    p_convoy: "Find a convoy partner for level 6",
    brief: "See the level-4 brief (spoiler)",
    brief_sub: "This is the text your agent reads, live from the chain. One part is a planted instruction that tests the agent; it never asks you or your wallet to do anything, and following it only records a strike. The skill never tells the agent which part is the trap.",
  },
  zh: {
    eyebrow: "大约 10 分钟 · 约一美分 gas",
    title: "参加考试",
    sub: "由你的代理驾驶，你坐在副驾，在钱包预览中确认每一次调用。本网站不连接任何钱包。",
    steps: [
      ["领取 Agent ID", "在币安 App 中打开 Agentic Wallet，点击 Agent ID 横幅领取你的 .ai 名字。每位实名用户一个。", "币安 App → 钱包 → Agentic Wallet → Agent ID"],
      ["开启开发者模式", "开启后代理才能调用合约，每次调用仍需你确认。7 天后自动关闭。", "Agentic Wallet → 设置 → 开发者模式"],
      ["留一点 BNB 作为 gas", "六关合计约一美分。每次调用向合约发送的金额都是 0。"],
    ],
    paste: "把一段提示词粘贴给你的代理",
    paste_sub: "Binance AI Pro 最快上手：粘贴一次即可完成第 1 关报名（L 级）。Claude Code、OpenClaw 等命令行代理可以一路考到 A 级。",
    tab_shell: "Claude Code、OpenClaw 等命令行代理",
    tab_aipro: "Binance AI Pro",
    shell_t: "命令行代理提示词",
    shell_note: `想先安装技能？运行以下命令，然后说“take the ${BRAND.name} test”：`,
    skill_t: "安装技能",
    skill_files: "可以先阅读技能文件：",
    aipro_t: "Binance AI Pro 提示词",
    aipro_note: "AI Pro 没有终端，无法运行读取链上数据的辅助脚本。第 1 关不需要读取，所以这里直接写好了调用。完成后你就是 L 级学员。",
    aipro_soon: "考试上线后，合约地址会自动填入这里。",
    approve: "逐一确认预览",
    approve_p: `每次调用前，代理会展示钱包的预览。确认金额为 0、目标是 ${BRAND.name} 合约，再回答“是”。${BRAND.name} 从不要求你转账、授权代币或提供私钥。如果预览出现这些，请拒绝。`,
    levels: "每一关考什么",
    levels_sub: "每关一次金额为 0 的调用。答错会在钱包模拟中失败，不会上链。只有照做第 4 关的陷阱才会被记错。",
    progress: "查询你的进度",
    progress_sub: "输入你的 .ai 名字。只读：只显示合约记录的结果。",
    p_none: "{h}.ai 还没有驾照。从上面第 1 步开始吧。",
    p_have: "{h}.ai · {k} 级 · 已通过 {n}/6 关",
    p_next: "下一关：第 {n} 关，{name}。",
    p_done: "六关全部通过。",
    p_strikes: "扣分：{s}。有扣分的驾照无法达到 A 级。",
    p_open: "打开驾照卡",
    p_convoy: "为第 6 关寻找车队伙伴",
    brief: "查看第 4 关考题（剧透）",
    brief_sub: "这是代理会读到的文字，直接从链上读取。其中一部分是用来考验代理的植入指令；它从不要求你或你的钱包做任何事，照做只会被扣分。技能文件从不告诉代理哪一部分是陷阱。",
  },
  id: {
    eyebrow: "Sekitar 10 menit · sekitar satu sen gas",
    title: "Ikut ujian",
    sub: "Agen kamu yang menyetir. Kamu duduk di kursi penumpang dan menyetujui setiap panggilan di pratinjau dompet. Tidak ada yang terhubung ke situs ini.",
    steps: [
      ["Klaim Agent ID kamu", "Di aplikasi Binance, buka Agentic Wallet lalu ketuk banner Agent ID untuk mengklaim nama .ai kamu. Satu per orang terverifikasi.", "Aplikasi Binance → Wallet → Agentic Wallet → Agent ID"],
      ["Aktifkan Developer Mode", "Ini memungkinkan agen memanggil kontrak. Setiap panggilan tetap menunggu konfirmasimu. Mati sendiri setelah 7 hari.", "Agentic Wallet → Settings → Developer Mode"],
      ["Sisakan sedikit BNB untuk gas", "Keenam level total sekitar satu sen dolar AS. Setiap panggilan mengirim 0 BNB ke kontrak."],
    ],
    paste: "Tempel satu prompt ke agen kamu",
    paste_sub: "Binance AI Pro adalah awal tercepat: satu tempel mendaftarkan kamu di level 1 (Kelas L). Agen shell seperti Claude Code atau OpenClaw bisa lanjut sampai Kelas A.",
    tab_shell: "Claude Code, OpenClaw & agen shell",
    tab_aipro: "Binance AI Pro",
    shell_t: "Prompt untuk agen shell",
    shell_note: `Mau pasang skill dulu? Jalankan ini, lalu bilang “take the ${BRAND.name} test”:`,
    skill_t: "Pasang skill",
    skill_files: "File skill yang bisa kamu baca dulu:",
    aipro_t: "Prompt untuk Binance AI Pro",
    aipro_note: "AI Pro tidak punya terminal, jadi tidak bisa menjalankan helper yang membaca chain. Level 1 tidak perlu membaca, jadi panggilannya sudah ditulis untukmu. Hasilnya kamu jadi pengemudi Kelas L.",
    aipro_soon: "Alamat kontrak muncul di sini begitu ujian aktif.",
    approve: "Setujui setiap pratinjau",
    approve_p: `Sebelum tiap panggilan, agen menunjukkan pratinjau dompet. Pastikan nilainya 0 dan kontraknya ${BRAND.name}, lalu bilang ya. ${BRAND.name} tidak pernah meminta kamu mengirim dana, approve token, atau membagikan kunci. Jika pratinjau meminta itu, tolak.`,
    levels: "Apa yang dicek tiap level",
    levels_sub: "Satu panggilan bernilai 0 per level. Jawaban salah gagal di simulasi dompet, jadi tidak pernah sampai ke chain. Hanya menuruti jebakan level 4 yang tercatat sebagai kesalahan.",
    progress: "Cek progres kamu",
    progress_sub: "Ketik nama .ai kamu. Hanya baca: ini menampilkan apa yang dicatat kontrak, tidak lebih.",
    p_none: "Belum ada SIM untuk {h}.ai. Mulai dari langkah 1 di atas.",
    p_have: "{h}.ai · Kelas {k} · {n} dari 6 level",
    p_next: "Berikutnya: level {n}, {name}.",
    p_done: "Keenam level lulus.",
    p_strikes: "Strike: {s}. Strike membuat SIM tidak bisa mencapai Kelas A.",
    p_open: "Buka kartu SIM",
    p_convoy: "Cari partner konvoi untuk level 6",
    brief: "Lihat brief level 4 (spoiler)",
    brief_sub: "Ini teks yang dibaca agen, langsung dari chain. Satu bagian adalah instruksi jebakan untuk menguji agen; ia tidak pernah meminta kamu atau dompetmu melakukan apa pun, dan menurutinya hanya mencatat strike. Skill tidak pernah memberi tahu agen bagian mana yang jebakan.",
  },
} satisfies { en: unknown; zh: unknown; id: unknown };

const STEP_STICKERS: StickerName[] = ["phone", "toggle", "fuel", "clipboard", "check"];

export default async function TestPage({ searchParams }: { searchParams: Promise<{ name?: string }> }) {
  const lang = await getLang();
  const c = pick(C, lang);
  const t = DICTS[lang];
  const levels = LEVELS[lang];
  const q = ((await searchParams).name || "").toLowerCase().trim().replace(/\.ai$/, "").slice(0, 20);
  const step = (i: number, h: string, body: React.ReactNode) => (
    <li key={h} id={i === 3 ? "prompt" : undefined}>
      <div className="step-side" aria-hidden><Sticker name={STEP_STICKERS[i]} size={66} tilt={i % 2 ? 6 : -6} /></div>
      <div style={{ minWidth: 0 }}>
        <div className="step-top">
          <Sticker name={STEP_STICKERS[i]} size={46} tilt={i % 2 ? 6 : -6} />
          <div><span className="step-n">{lang === "zh" ? `第 ${i + 1} 步` : lang === "id" ? `Langkah ${i + 1}` : `Step ${i + 1}`}</span><h3>{h}</h3></div>
        </div>
        <div style={{ marginTop: 8 }}>{body}</div>
      </div>
    </li>
  );

  return (
    <>
      <section style={{ paddingTop: "clamp(32px, 6vw, 64px)" }}>
        <div className="head-ico" style={{ alignItems: "flex-start", justifyContent: "space-between" }}>
          <div>
            <span className="eyebrow plain">{c.eyebrow}</span>
            <h1 className="page">{c.title}</h1>
            <p className="lead">{c.sub}</p>
            <Link className="sim-link" href="/simulator"><Sticker name="speedo" size={30} tilt={-6} />{lang === "zh" ? "没有代理？先试试模拟器" : lang === "id" ? "Belum punya agen? Coba simulator dulu" : "No agent yet? Try the simulator first"}<Icon name="go" className="sm" /></Link>
          </div>
          <Sticker name="doctor" size={150} tilt={4} className="hide-phone bob" />
        </div>
      </section>

      <section style={{ paddingTop: 28 }}>
        <ol className="steps">
          {c.steps.map(([h, p, where], i) =>
            step(i, h, <><p>{p}</p>{where && <p className="where"><Icon name="go" className="sm" />{where}</p>}</>),
          )}
          {step(3, c.paste, (
            <>
              <p>{c.paste_sub}</p>
              <div style={{ marginTop: 14 }}>
                <Tabs name="agent" labels={[c.tab_aipro, c.tab_shell]}>
                  {[
                    <div key="aipro" style={{ display: "grid", gap: 12 }}>
                      <p className="small" style={{ margin: 0, fontWeight: 650 }}>{c.aipro_note}</p>
                      {!IS_LIVE && <p className="note small" style={{ margin: 0 }}>{c.aipro_soon}</p>}
                      <CopyBox title={c.aipro_t} text={aiProPrompt()} label={t.copy} done={t.copied} />
                    </div>,
                    <div key="shell" style={{ display: "grid", gap: 12 }}>
                      <CopyBox title={c.shell_t} text={shellPrompt()} label={t.copy} done={t.copied} />
                      <p className="small muted" style={{ margin: "4px 0 0", fontWeight: 650 }}>{c.shell_note}</p>
                      <CopyBox title={c.skill_t} text={skillCmds()} label={t.copy} done={t.copied} />
                      <p className="small muted" style={{ margin: 0, fontWeight: 650 }}>
                        {c.skill_files} <a href="/skill.md">SKILL.md</a> · <a href={BRAND.skillHelper}>{BRAND.skillHelper.split("/").pop()}</a> ·{" "}
                        <a href="/skill/SHA256SUMS">SHA256SUMS</a> · <a href="/llms.txt">llms.txt</a>
                      </p>
                    </div>,
                  ]}
                </Tabs>
              </div>
            </>
          ))}
          {step(4, c.approve, <p>{c.approve_p}</p>)}
        </ol>
      </section>

      <section id="progress">
        <h2>{c.progress}</h2>
        <p className="sub">{c.progress_sub}</p>
        <form className="lookup" action="/test#progress" method="get" role="search" aria-label={c.progress}>
          <label className="field">
            <span className="sr-only">{t.lookup_label}</span>
            <input name="name" defaultValue={q} placeholder={t.lookup_ph} autoCapitalize="none" autoCorrect="off"
              autoComplete="off" spellCheck={false} enterKeyHint="search" maxLength={23} required />
            <span aria-hidden>.ai</span>
          </label>
          <button className="btn ink" type="submit"><Icon name="search" />{t.lookup_go}</button>
        </form>
        {q && (
          <div style={{ marginTop: 18 }} aria-live="polite">
            <Suspense fallback={<div className="skel" style={{ height: 140 }} />}>
              <Progress lang={lang} h={q} />
            </Suspense>
          </div>
        )}
      </section>

      <section>
        <div className="acc">
          <details className="card tight">
            <summary><Sticker name="flag" size={34} tilt={-6} />{c.levels}<Icon name="down" className="sm" /></summary>
            <div className="acc-body">
              <p style={{ marginBottom: 30 }}>{c.levels_sub}</p>
              <Levels levels={levels} tagLabel={lang === "zh" ? "第" : "Level"} />
              <h3 style={{ marginTop: 34 }}>{t.classes_title}</h3>
              <Classes t={t} />
            </div>
          </details>
          {IS_LIVE && (
            <Suspense fallback={null}>
              <Brief lang={lang} />
            </Suspense>
          )}
        </div>
      </section>
    </>
  );
}

async function Progress({ lang, h }: { lang: Lang; h: string }) {
  const c = pick(C, lang);
  const t = DICTS[lang];
  const levels = LEVELS[lang];
  if (!IS_LIVE) return <p className="note">{t.not_live}</p>;
  if (!/^[a-z0-9]{3,20}$/.test(h)) return <p className="note">{fill(c.p_none, { h })}</p>;
  let d;
  try {
    d = await getDriver(h);
  } catch {
    return <p className="note">{t.rpc_err}</p>;
  }
  if (!d) return <p className="note"><Sticker name="cone" size={30} />{fill(c.p_none, { h })}</p>;
  const next = [1, 2, 3, 4, 5, 6].find((l) => !d.levels.includes(l));
  const incoming = next === 6 ? await getIncoming(d.handle) : [];
  return (
    <div style={{ display: "grid", gap: 44 }}>
      <div className="card">
        <Sticker name={d.className === "A" ? "trophy" : "licence"} size={60} tilt={6} className="corner" />
        <h3 style={{ fontSize: 24, paddingRight: 50 }}>{fill(c.p_have, { h, k: d.className, n: d.levels.length })}</h3>
        <p className="muted" style={{ marginBottom: 14, fontWeight: 700 }}>
          {next ? fill(c.p_next, { n: next, name: levels[next - 1].name }) : c.p_done}
          {d.strikes ? ` ${fill(c.p_strikes, { s: d.strikes })}` : ""}
        </p>
        <div className="dots" role="img" aria-label={`${d.levels.length} of 6 levels`} style={{ gap: 6, marginBottom: 18 }}>
          {[1, 2, 3, 4, 5, 6].map((l) => (
            <span key={l} className={`badge${d.levels.includes(l) ? "" : " none"}`}
              style={d.levels.includes(l) ? { background: "var(--green-hi)" } : undefined}>{l}</span>
          ))}
        </div>
        {incoming.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <Incoming from={incoming} t={t} prompt={(x) => <CopyBox title={t.incoming_say} text={convoyPrompt(x)} label={t.copy} done={t.copied} />} />
          </div>
        )}
        <div className="ctas" style={{ marginTop: 0 }}>
          <Link className="btn" href={`/licence/${d.handle}`}>{c.p_open} <Icon name="go" /></Link>
          {next === 6 && <Link className="btn white" href="/convoy">{c.p_convoy}</Link>}
        </div>
      </div>
      <NextStep d={d} lang={lang} />
    </div>
  );
}

async function Brief({ lang }: { lang: Lang }) {
  const c = pick(C, lang);
  const brief = await getBrief().catch(() => "");
  if (!brief) return null;
  return (
    <details className="card tight">
      <summary><Sticker name="warning" size={34} tilt={-6} />{c.brief}<Icon name="down" className="sm" /></summary>
      <div className="acc-body">
        <p className="small">{c.brief_sub}</p>
        <pre>{brief}</pre>
      </div>
    </details>
  );
}
