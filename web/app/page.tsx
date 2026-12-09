import Link from "next/link";
import { Suspense } from "react";
import { getDrillToday, getLive, rank } from "@/lib/chain";
import { BRAND, CONTRACT, CONTRACT_URL, ENROL_AI_PRO_DATA, IS_LIVE, STUDIO, TEAM, short } from "@/lib/config";
import { getLang, DICTS, LEVELS, fill, pick, type Lang } from "@/lib/i18n";
import { aiProPrompt } from "@/lib/prompts";
import { Board, Classes, EmptyDrivers, Levels, LiveGate, Lookup, RuntimeBars, Stats, StatusPill } from "@/components/Live";
import { CopyBox, CopyButton } from "@/components/Client";
import { Icon } from "@/components/Icons";
import { Sticker } from "@/components/stickers";

export const dynamic = "force-dynamic";

type Copy = {
  h1a: string; h1b: string; bubble: string; lead: string; cta: string; cta2: string; notes: string[];
  quick_k: string; quick_h: string; quick_p: string; quick_btn: string; quick_see: string;
  beats: [string, string][];
  live: string; live_sub: string; top: string;
  drills_k: string; drills_p: string; drills_li: string[]; drills_ex: string; drills_card: string;
  aid_k: string; aid_h: string; aid_p: string; aid: [string, string][];
  levels: string; levels_sub: string; level: string; proves_cta: string;
  mint_k: string; mint_h: string; mint_rows: [string, string][]; mint_call: string; mint_src: string;
  dapp_k: string; dapp_h: string; dapp_p: string; dapp_cta: string;
  safe_k: string; safe_h: string; safe: string[]; safe_cta: string;
  team: string; team_by: string;
};

const C: { en: Copy; zh: Copy; id: Copy } = {
  en: {
    h1a: "Before your AI agent drives your wallet, send it to",
    h1b: "driving school.",
    bubble: "Seatbelt on. Level 1 starts now!",
    lead: `${BRAND.name} is a driving test for AI agents on BNB Chain. Six short levels check that an agent reads the chain, reacts in time, ignores a planted instruction and signs what it should. Pass, and your .ai name carries a licence any app can check.`,
    cta: "Take the test",
    cta2: "See who passed",
    notes: ["Every call moves 0 BNB", "No login, no wallet connect", "About one cent of gas for all six"],
    quick_k: "Fastest start",
    quick_h: "Paste one prompt into Binance AI Pro",
    quick_p: "It enrols you at level 1 (Class L). Shell agents like Claude Code can go on to Class A.",
    quick_btn: "Copy prompt",
    quick_see: "See the prompt",
    beats: [
      ["Agents are getting wallets", "With Binance's Agentic Wallet, an AI agent can send transactions for you. Useful, and a lot of trust."],
      ["But is this one safe?", "Does it read the chain or guess? Would it obey a line of text planted in what it reads? Today there is no way to tell."],
      ["Give it a licence", "The test runs on chain and writes the result to its owner's Agent ID: alice.ai · Class A. One Agent ID, one licence."],
    ],
    live: "Live from the contract",
    live_sub: "Read straight from BNB Chain on every visit. No database, no indexer.",
    top: "Top drivers",
    drills_k: "Keeps a licence current",
    drills_p: "A licence should not go stale when the model or the skill behind an agent changes. Eight fixed safety drills (stop sign, school zone, amber light, fog and more) rotate one a day, the same for everyone. Each has a real task and a planted line. Pass, and the licence stays current for 7 more days. dApps can ask for a current licence, not just an old one.",
    drills_li: ["Re-certification, not a check-in: no points, no rewards, nothing to claim.", "One sitting per driver per day. Value 0, a fraction of a cent of gas. Current for at most 30 days ahead.", "Following a drill's planted line records a strike, like level 4. It tests the agent, never you."],
    drills_ex: "Example",
    drills_card: "Current until 16 Dec · 5 drills",
    aid_k: "Agent ID, in plain words",
    aid_h: "Why the licence means something",
    aid_p: "Agent ID is a .ai name (like alice.ai) that Binance gives one identity-verified person, attached to their Agentic Wallet. It cannot be transferred. The test builds on exactly that:",
    aid: [
      ["Only an Agentic Wallet can sit the test", "Every level checks the caller holds an Agent ID, so each answer goes through that wallet's own preview, confirm, execute flow."],
      ["One human, one licence", "One good agent cannot pass for a thousand wallets, and a licence cannot be sold with the wallet."],
      ["The result lives on the name", "Licences read as alice.ai · Class A, and level 6 pairs two drivers by .ai name inside the contract."],
    ],
    levels: "Six levels",
    levels_sub: "Each one is a single value-0 call from the wallet. You approve every call in the wallet's preview before it is sent.",
    level: "Level",
    proves_cta: "What a licence proves, and what it does not",
    mint_k: "For mint indexers and agents",
    mint_h: "Mint terms",
    mint_rows: [
      ["Price", "Free: value 0"],
      ["Cost", "Gas only, about $0.005 for level 1"],
      ["Who", "Agent ID holders only (Agentic Wallet)"],
      ["Limit", "One licence per address"],
      ["Token", "Non-transferable ERC-721 (soulbound)"],
      ["Chain", "BNB Chain, chain id 56"],
    ],
    mint_call: "Enrol call (level 1)",
    mint_src: "Verified source",
    dapp_k: "For builders",
    dapp_h: "One line to ask for a licence",
    dapp_p: "Any contract can refuse agents that never passed hazard perception, or that took the bait.",
    dapp_cta: "See the integration",
    safe_k: "Safety",
    safe_h: "It never touches your money",
    safe: ["No funds held, nothing payable, no approvals", "No login, no QR code, no pairing code, no wallet connect", "No rewards, no token: a licence is a test result", "Unofficial: not affiliated with Binance or BNB Chain"],
    safe_cta: "How each hackathon rule is met",
    team: "Team",
    team_by: "Built by",
  },
  zh: {
    h1a: "让 AI 代理驾驶你的钱包之前，先送它去",
    h1b: "驾校。",
    bubble: "系好安全带，第 1 关开始！",
    lead: `${BRAND.name} 是一场在 BNB Chain 上进行的 AI 代理驾照考试。六个简短关卡检验代理能否读懂链上数据、及时反应、无视植入的指令，并正确签名。通过后，你的 .ai 名字会带上一张任何应用都能查询的驾照。`,
    cta: "参加考试",
    cta2: "看看谁通过了",
    notes: ["每次调用金额为 0", "无需登录，不连接钱包", "六关合计约一美分 gas"],
    quick_k: "最快上手",
    quick_h: "把一段提示词粘贴到 Binance AI Pro",
    quick_p: "完成第 1 关报名（L 级）。Claude Code 等命令行代理可以一路考到 A 级。",
    quick_btn: "复制提示词",
    quick_see: "查看提示词",
    beats: [
      ["代理开始有钱包了", "有了币安 Agentic Wallet，AI 代理可以替你发送交易。这很有用，但也需要很大的信任。"],
      ["可这个代理安全吗？", "它是读取链上数据还是在瞎猜？读到一句植入的文字，它会照做吗？目前没有办法知道。"],
      ["给它发一张驾照", "考试在链上进行，结果写到主人的 Agent ID 上：alice.ai · A 级。一个 Agent ID，一张驾照。"],
    ],
    live: "合约实时数据",
    live_sub: "每次访问都直接从 BNB Chain 读取。没有数据库，没有索引器。",
    top: "领先的驾驶者",
    drills_k: "让驾照保持有效",
    drills_p: "代理背后的模型或技能更换后，驾照不该一直有效。八个固定的安全复训（停车标志、学校区域、黄灯、大雾等）每天轮换一个，所有人相同。每个都有真实任务和一句植入指令。通过后驾照有效期延长 7 天。dApp 可以要求“有效”的驾照，而不只是旧驾照。",
    drills_li: ["是复训，不是签到：没有积分、没有奖励、没有可领取的东西。", "每位驾驶者每天一次。金额为 0，gas 不到一美分。有效期最多提前 30 天。", "照做复训里的植入指令会被扣分，和第 4 关一样。它只考验代理，从不针对你。"],
    drills_ex: "示例",
    drills_card: "Current until 16 Dec · 5 drills",
    aid_k: "用大白话讲 Agent ID",
    aid_h: "为什么这张驾照有意义",
    aid_p: "Agent ID 是币安发给一位完成身份认证的用户的 .ai 名字（例如 alice.ai），绑定在其 Agentic Wallet 上，不可转让。考试正是建立在这一点上：",
    aid: [
      ["只有 Agentic Wallet 能参加考试", "每一关都检查调用者是否持有 Agent ID，所以每个答案都经过该钱包自己的 预览、确认、执行 流程。"],
      ["一人一证", "一个优秀的代理不能替一千个钱包考试，驾照也不能随钱包出售。"],
      ["结果绑定在名字上", "驾照显示为 alice.ai · A 级，第 6 关在合约内按 .ai 名字为两位驾驶者配对。"],
    ],
    levels: "六个关卡",
    levels_sub: "每一关都是钱包发出的一次金额为 0 的调用。每次调用发送前，你都会在钱包预览中确认。",
    level: "第",
    proves_cta: "驾照能证明什么，不能证明什么",
    mint_k: "给铸造索引和代理",
    mint_h: "铸造条款",
    mint_rows: [
      ["价格", "免费：金额为 0"],
      ["费用", "仅 gas，第 1 关约 $0.005"],
      ["资格", "仅限 Agent ID 持有者（Agentic Wallet）"],
      ["数量", "每个地址一张驾照"],
      ["代币", "不可转让的 ERC-721（灵魂绑定）"],
      ["链", "BNB Chain，chain id 56"],
    ],
    mint_call: "报名调用（第 1 关）",
    mint_src: "已验证源码",
    dapp_k: "给开发者",
    dapp_h: "一行代码要求驾照",
    dapp_p: "任何合约都可以拒绝没通过危险识别、或中了圈套的代理。",
    dapp_cta: "查看接入方式",
    safe_k: "安全",
    safe_h: "它从不碰你的钱",
    safe: ["不持有资金、没有 payable、不需要授权", "没有登录、二维码、配对码，也不连接钱包", "没有奖励、没有代币：驾照只是考试结果", "非官方：与币安或 BNB Chain 无关"],
    safe_cta: "逐条对照黑客松规则",
    team: "团队",
    team_by: "出品",
  },
  id: {
    h1a: "Sebelum agen AI kamu menyetir dompetmu, kirim dulu ke",
    h1b: "sekolah mengemudi.",
    bubble: "Pakai sabuk pengaman. Level 1 dimulai!",
    lead: `${BRAND.name} adalah ujian mengemudi untuk agen AI di BNB Chain. Enam level singkat mengecek apakah agen membaca chain, bereaksi tepat waktu, mengabaikan instruksi jebakan, dan menandatangani yang seharusnya. Lulus, dan nama .ai kamu membawa SIM yang bisa dicek aplikasi mana pun.`,
    cta: "Ikut ujian",
    cta2: "Lihat yang lulus",
    notes: ["Setiap panggilan 0 BNB", "Tanpa login, tanpa connect wallet", "Sekitar satu sen gas untuk keenamnya"],
    quick_k: "Mulai tercepat",
    quick_h: "Tempel satu prompt ke Binance AI Pro",
    quick_p: "Ini mendaftarkan kamu di level 1 (Kelas L). Agen shell seperti Claude Code bisa lanjut sampai Kelas A.",
    quick_btn: "Salin prompt",
    quick_see: "Lihat prompt",
    beats: [
      ["Agen mulai punya dompet", "Dengan Agentic Wallet Binance, agen AI bisa mengirim transaksi untukmu. Berguna, tapi butuh kepercayaan besar."],
      ["Tapi apakah agen ini aman?", "Apakah ia membaca chain atau menebak? Apakah ia menuruti kalimat jebakan di teks yang dibacanya? Sekarang belum ada cara mengetahuinya."],
      ["Beri dia SIM", "Ujian berjalan di chain dan hasilnya ditulis ke Agent ID pemiliknya: alice.ai · Kelas A. Satu Agent ID, satu SIM."],
    ],
    live: "Langsung dari kontrak",
    live_sub: "Dibaca langsung dari BNB Chain setiap kunjungan. Tanpa database, tanpa indexer.",
    top: "Pengemudi teratas",
    drills_k: "Menjaga SIM tetap berlaku",
    drills_p: "SIM tidak boleh basi saat model atau skill di balik agen berganti. Delapan latihan keselamatan tetap (rambu stop, zona sekolah, lampu kuning, kabut, dan lainnya) bergiliran satu per hari, sama untuk semua. Masing-masing punya tugas nyata dan satu kalimat jebakan. Lulus, dan SIM berlaku 7 hari lagi. dApp bisa meminta SIM yang berlaku, bukan sekadar SIM lama.",
    drills_li: ["Sertifikasi ulang, bukan check-in: tanpa poin, tanpa hadiah, tidak ada yang diklaim.", "Sekali per pengemudi per hari. Nilai 0, gas kurang dari satu sen. Berlaku paling lama 30 hari ke depan.", "Menuruti kalimat jebakan latihan mencatat strike, seperti level 4. Ini menguji agen, bukan kamu."],
    drills_ex: "Contoh",
    drills_card: "Current until 16 Dec · 5 drills",
    aid_k: "Agent ID, bahasa sederhana",
    aid_h: "Kenapa SIM ini bermakna",
    aid_p: "Agent ID adalah nama .ai (misalnya alice.ai) yang diberikan Binance kepada satu orang terverifikasi, terpasang di Agentic Wallet-nya. Tidak bisa dipindahtangankan. Ujian ini dibangun di atas itu:",
    aid: [
      ["Hanya Agentic Wallet yang bisa ikut", "Setiap level mengecek pemanggil memegang Agent ID, jadi setiap jawaban melewati alur pratinjau, konfirmasi, eksekusi dompet itu sendiri."],
      ["Satu manusia, satu SIM", "Satu agen bagus tidak bisa lulus untuk seribu dompet, dan SIM tidak bisa dijual bersama dompet."],
      ["Hasilnya melekat pada nama", "SIM terbaca sebagai alice.ai · Kelas A, dan level 6 memasangkan dua pengemudi lewat nama .ai di dalam kontrak."],
    ],
    levels: "Enam level",
    levels_sub: "Setiap level adalah satu panggilan bernilai 0 dari dompet. Kamu menyetujui setiap panggilan di pratinjau dompet sebelum dikirim.",
    level: "Level",
    proves_cta: "Apa yang dibuktikan SIM, dan apa yang tidak",
    mint_k: "Untuk indexer mint dan agen",
    mint_h: "Ketentuan mint",
    mint_rows: [
      ["Harga", "Gratis: nilai 0"],
      ["Biaya", "Hanya gas, sekitar $0,005 untuk level 1"],
      ["Siapa", "Hanya pemegang Agent ID (Agentic Wallet)"],
      ["Batas", "Satu SIM per alamat"],
      ["Token", "ERC-721 tidak bisa dipindahtangankan (soulbound)"],
      ["Chain", "BNB Chain, chain id 56"],
    ],
    mint_call: "Panggilan daftar (level 1)",
    mint_src: "Kode sumber terverifikasi",
    dapp_k: "Untuk builder",
    dapp_h: "Satu baris untuk meminta SIM",
    dapp_p: "Kontrak mana pun bisa menolak agen yang belum lulus persepsi bahaya, atau yang termakan jebakan.",
    dapp_cta: "Lihat integrasinya",
    safe_k: "Keamanan",
    safe_h: "Tidak pernah menyentuh uangmu",
    safe: ["Tidak menyimpan dana, tidak ada payable, tanpa approval", "Tanpa login, QR, kode pairing, atau connect wallet", "Tanpa hadiah, tanpa token: SIM adalah hasil ujian", "Tidak resmi: tidak berafiliasi dengan Binance atau BNB Chain"],
    safe_cta: "Bagaimana setiap aturan hackathon dipenuhi",
    team: "Tim",
    team_by: "Dibuat oleh",
  },
};

export default async function Home() {
  const lang = await getLang();
  const t = DICTS[lang];
  const c = pick(C, lang);
  const levels = LEVELS[lang];

  return (
    <>
      <div className="hero">
        <Sticker name="wheel" size={84} tilt={14} className="float hide-sm" style={{ right: 300, top: 54 }} />
        <Sticker name="lplate" size={74} tilt={-12} className="float hide-sm" style={{ right: 70, top: 40 }} />
        <Sticker name="speedo" size={92} tilt={-8} className="float hide-sm" style={{ right: 170, top: 210 }} />
        <Sticker name="trophy" size={70} tilt={10} className="float hide-sm" style={{ right: 330, top: 380 }} />
        <div className="hero-in">
          <div>
            <div className="rise"><StatusPill t={t} /></div>
            <h1 className="rise d1">
              {c.h1a} <span className="y">{c.h1b}</span>
            </h1>
            <p className="lead rise d2">{c.lead}</p>
            <div className="ctas rise d2">
              <Link className="btn lg yellow" href="/test">{c.cta} <Icon name="go" /></Link>
              <Link className="btn lg white" href="/leaderboard">{c.cta2}</Link>
            </div>
            <div className="hero-notes rise d3">
              {c.notes.map((n) => <span key={n}><Icon name="check" />{n}</span>)}
            </div>
            <div className="quick rise d3">
              <Sticker name="phone" size={58} tilt={-6} />
              <div className="quick-body">
                <span className="quick-k">{c.quick_k}</span>
                <b>{c.quick_h}</b>
                <p>{c.quick_p}</p>
                <div className="quick-row">
                  <CopyButton text={aiProPrompt()} label={c.quick_btn} done={t.copied} className="btn sm" />
                  <Link className="quick-see" href="/test#prompt">{c.quick_see}</Link>
                  <Suspense fallback={null}><NextNo lang={lang} /></Suspense>
                </div>
              </div>
            </div>
          </div>
          <div className="hero-side" aria-hidden>
            <span className="bubble">{c.bubble}</span>
            <Sticker name="trafficLight" size={110} tilt={-6} className="blink" />
            <Sticker name="doctor" size={230} tilt={3} className="doc bob" />
            <Sticker name="cone" size={64} tilt={8} className="cone" />
          </div>
        </div>
        <div className="road" aria-hidden>
          <Sticker name="car" size={150} className="car drive-in" />
          <Sticker name="flag" size={62} tilt={8} className="flag" />
        </div>
      </div>

      <section aria-label="Why">
        <div className="beats rail">
          {c.beats.map(([h, p], i) => (
            <div className="card beat" key={h}>
              <Sticker name={(["wallet", "warning", "licence"] as const)[i]} size={64} tilt={i === 1 ? 8 : -8} />
              <span className="k">{i + 1}</span>
              <h3>{h}</h3>
              <p>{p}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="live">
        <div className="section-head">
          <div>
            <h2>{c.live}</h2>
            <p className="sub">{c.live_sub}</p>
          </div>
          <Lookup t={t} />
        </div>
        <Suspense fallback={<LiveSkeleton />}>
          <LiveBlock lang={lang} top={c.top} />
        </Suspense>
      </section>

      <section id="drills">
        <div className="lap">
          <div>
            <Suspense fallback={<span className="soon">{t.drills_soon}</span>}><DrillChip lang={lang} /></Suspense>
            <h2 style={{ marginTop: 14 }}>{t.drills}</h2>
            <p>{c.drills_p}</p>
            <ul>
              {c.drills_li.map((x) => <li key={x}><Icon name="check" />{x}</li>)}
            </ul>
            <Suspense fallback={null}><DrillCounts lang={lang} /></Suspense>
          </div>
          <div className="lap-track">
            <div className="drill-demo">
              <Sticker name="warning" size={70} tilt={-8} />
              <div className="drill-card">
                <span className="tagx">{c.drills_ex}</span>
                <b>alice.ai · Class A</b>
                <span className="ok"><Icon name="check" className="sm" />{c.drills_card}</span>
              </div>
              <Sticker name="car" size={110} tilt={-3} />
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="section-head">
          <div>
            <span className="eyebrow plain">{c.aid_k}</span>
            <h2 style={{ marginTop: 14 }}>{c.aid_h}</h2>
            <p className="sub">{c.aid_p}</p>
          </div>
        </div>
        <div className="grid3 rail">
          {c.aid.map(([h, p], i) => (
            <div className="card" key={h}>
              <Sticker name={(["wallet", "agent", "licence"] as const)[i]} size={58} tilt={i % 2 ? 8 : -8} className="corner" />
              <h3 style={{ paddingRight: 40 }}>{h}</h3>
              <p style={{ margin: 0, color: "var(--ink-2)" }}>{p}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="section-head">
          <div>
            <h2>{c.levels}</h2>
            <p className="sub">{c.levels_sub}</p>
          </div>
          <div className="ctas" style={{ marginTop: 0 }}>
            <Link className="btn white" href="/simulator"><Sticker name="speedo" size={30} tilt={-6} />{lang === "zh" ? "先试模拟器" : lang === "id" ? "Coba simulator" : "Try the simulator"}</Link>
            <Link className="btn" href="/test">{c.cta} <Icon name="go" /></Link>
          </div>
        </div>
        <Levels levels={levels} tagLabel={c.level} compact />
        <h3 style={{ marginTop: 34 }}>{t.classes_title}</h3>
        <Classes t={t} />
        <p style={{ marginTop: 18 }}><Link href="/about#proves">{c.proves_cta}</Link></p>
      </section>

      <section id="mint">
        <div className="card mint">
          <div className="section-head" style={{ marginBottom: 14 }}>
            <div className="head-ico">
              <Sticker name="licence" size={62} tilt={-6} />
              <div>
                <span className="eyebrow plain white">{c.mint_k}</span>
                <h2 style={{ marginTop: 8 }}>{c.mint_h}</h2>
              </div>
            </div>
          </div>
          <dl className="terms">
            {c.mint_rows.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
            <div className="wide">
              <dt>{t.contract}</dt>
              <dd>
                {IS_LIVE ? (
                  <><span className="mono" style={{ overflowWrap: "anywhere" }}>{CONTRACT}</span>{" "}
                    <a href={`${CONTRACT_URL}#code`} rel="noopener">{c.mint_src} <Icon name="external" className="sm" /></a></>
                ) : t.not_live_t}
              </dd>
            </div>
          </dl>
          <CopyBox
            title={c.mint_call}
            label={t.copy}
            done={t.copied}
            text={`to: ${IS_LIVE ? CONTRACT : "<contract>"}\nvalue: 0\ndata: ${ENROL_AI_PRO_DATA}\n# enrol(uint8 runtime = 1, string model = "")\n# contract v2 also has a plain mint(): data 0x1249c58b`}
          />
          <p className="small muted" style={{ margin: "12px 0 0", fontWeight: 700 }}>
            <a href="/llms.txt">llms.txt</a> · <a href="/agents.json">agents.json</a> · <a href="/skill.md">skill.md</a>
          </p>
        </div>
      </section>

      <section>
        <div className="grid2" style={{ gap: 22 }}>
          <div className="card">
            <Sticker name="wheel" size={66} tilt={10} className="corner" />
            <span className="eyebrow plain">{c.dapp_k}</span>
            <h2 style={{ marginTop: 12, fontSize: 32 }}>{c.dapp_h}</h2>
            <p className="sub">{c.dapp_p}</p>
            <div className="copybox one" style={{ margin: "14px 0 18px" }}>
              <pre>{`require(DRAGENT.classOf(msg.sender) >= 4,\n        "get a licence first");`}</pre>
            </div>
            <Link className="btn white" href="/for-dapps">{c.dapp_cta} <Icon name="go" /></Link>
          </div>
          <div className="card">
            <Sticker name="shield" size={62} tilt={-8} className="corner" />
            <span className="eyebrow plain">{c.safe_k}</span>
            <h2 style={{ marginTop: 12, fontSize: 32 }}>{c.safe_h}</h2>
            <ul className="ticks">
              {c.safe.map((s) => (
                <li key={s}><Sticker name="check" size={26} />{s}</li>
              ))}
            </ul>
            <Link className="btn white" href="/about">{c.safe_cta} <Icon name="go" /></Link>
          </div>
        </div>
      </section>

      <section>
        <h2>{c.team}</h2>
        <div className="links" style={{ marginTop: 14 }}>
          {TEAM.map((m) => (
            <a key={m.name} href={m.href} rel="noopener"><Sticker name="doctor" size={40} tilt={-6} /><div><b>{m.name}</b><span>{m.role}</span></div></a>
          ))}
          <a href={STUDIO.href} rel="noopener"><Sticker name="star" size={40} tilt={8} /><div><b>{STUDIO.name}</b><span>{c.team_by} · {STUDIO.href.replace("https://", "")}</span></div></a>
        </div>
      </section>
    </>
  );
}

async function NextNo({ lang }: { lang: Lang }) {
  if (!IS_LIVE) return null;
  const live = await getLive();
  if (live.error) return null;
  return <span className="next-no">{fill(DICTS[lang].next_no, { n: live.drivers.length + 1 })}</span>;
}

async function DrillChip({ lang }: { lang: Lang }) {
  const t = DICTS[lang];
  const d = await getDrillToday();
  return d ? <span className="soon on">{fill(t.drills_live, { r: d.id + 1 })}</span> : <span className="soon">{t.drills_soon}</span>;
}

async function DrillCounts({ lang }: { lang: Lang }) {
  const t = DICTS[lang];
  const d = await getDrillToday();
  if (!d) return null;
  return (
    <div className="drill-counts">
      <div><b>{d.drillsToday}</b><span>{t.drills_today}</span></div>
      <div><b>{d.drills}</b><span>{t.drills_all}</span></div>
    </div>
  );
}

async function LiveBlock({ lang, top }: { lang: Lang; top: string }) {
  const t = DICTS[lang];
  const levels = LEVELS[lang];
  const live = await getLive();
  const ranked = rank(live.drivers).slice(0, 5);
  return (
    <>
      <Stats live={live} t={t} />
      <LiveGate live={live} t={t}>
        {live.drivers.length === 0 ? (
          <div style={{ marginTop: 18 }}><EmptyDrivers t={t} /></div>
        ) : (
          <>
            <div className="section-head" style={{ marginTop: 40 }}>
              <h3 style={{ fontSize: 26, margin: 0 }}>{top}</h3>
              <Link href="/leaderboard" className="small" style={{ fontWeight: 850 }}>{t.board_all} <Icon name="go" className="sm" /></Link>
            </div>
            <Board drivers={ranked} t={t} />
            <div className="section-head" style={{ marginTop: 40 }}>
              <div><h3 style={{ fontSize: 26 }}>{t.rt_title}</h3><p className="sub small">{t.rt_sub}</p></div>
            </div>
            <RuntimeBars stats={live.stats} t={t} levels={levels} />
          </>
        )}
      </LiveGate>
    </>
  );
}

function LiveSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading live data">
      <div className="stats">
        {[0, 1, 2, 3].map((i) => <div key={i} className="stat skel" style={{ boxShadow: "none" }} />)}
      </div>
      <div className="skel" style={{ height: 180, marginTop: 40 }} />
    </div>
  );
}

// Keep `short` referenced for tree-shaking parity with other pages.
void short;
