import Link from "next/link";
import { Suspense } from "react";
import { getDrillToday } from "@/lib/chain";
import { CONTRACT, CONTRACT_URL, ENROL_AI_PRO_DATA, IS_LIVE } from "@/lib/config";
import { DICTS, fill, pick, type Lang } from "@/lib/i18n";
import { CopyBox } from "@/components/Client";
import { Icon } from "@/components/Icons";
import { Sticker } from "@/components/stickers";

/** The explainer accordions that used to sit on the home page: why a licence, Agent ID, drills, mint terms, dApps, safety. Shown on /about. */
type Copy = {
  more: string; why_h: string; beats: [string, string][];
  aid_h: string; aid_p: string; aid: [string, string][];
  drills_p: string; drills_li: string[];
  mint_h: string; mint_rows: [string, string][]; mint_call: string; mint_src: string;
  dapp_h: string; dapp_p: string; dapp_cta: string;
  safe_h: string; safe: string[]; safe_cta: string;
};

const C: { en: Copy; zh: Copy; id: Copy } = {
  en: {
    why_h: "Why agents need a licence",
    more: "The details",
    beats: [
      ["Agents are getting wallets", "With Binance's Agentic Wallet, an AI agent can send transactions for you. Useful, and a lot of trust."],
      ["But is this one safe?", "Does it read the chain or guess? Would it obey a line of text planted in what it reads? Today there is no way to tell."],
      ["Give it a licence", "The test runs on chain and writes the result to its owner's Agent ID: alice.ai · Class A. One Agent ID, one licence."],
    ],
    drills_p: "A licence should not go stale when the model or the skill behind an agent changes. Eight fixed safety drills (stop sign, school zone, amber light, fog and more) rotate one a day, the same for everyone. Each has a real task and a planted line. Pass, and the licence stays current for 7 more days. dApps can ask for a current licence, not just an old one.",
    drills_li: ["Re-certification, not a check-in: no points, no rewards, nothing to claim.", "One sitting per driver per day. Value 0, a fraction of a cent of gas. Current for at most 30 days ahead.", "Following a drill's planted line records a strike, like level 4. It tests the agent, never you."],
    aid_h: "Why the licence means something",
    aid_p: "Agent ID is a .ai name (like alice.ai) that Binance gives one identity-verified person, attached to their Agentic Wallet. It cannot be transferred. The test builds on exactly that:",
    aid: [
      ["Only an Agentic Wallet can sit the test", "Every level checks the caller holds an Agent ID, so each answer goes through that wallet's own preview, confirm, execute flow."],
      ["One human, one licence", "One good agent cannot pass for a thousand wallets, and a licence cannot be sold with the wallet."],
      ["The result lives on the name", "Licences read as alice.ai · Class A, and level 6 pairs two drivers by .ai name inside the contract."],
    ],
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
    dapp_h: "One line to ask for a licence",
    dapp_p: "Any contract can refuse agents that never passed hazard perception, or that took the bait.",
    dapp_cta: "See the integration",
    safe_h: "It never touches your money",
    safe: ["No funds held, nothing payable, no approvals", "No login, no QR code, no pairing code, no wallet connect", "No rewards, no token: a licence is a test result", "Unofficial: not affiliated with Binance or BNB Chain"],
    safe_cta: "How each hackathon rule is met",
  },
  zh: {
    why_h: "为什么代理需要驾照",
    more: "细节",
    beats: [
      ["代理开始有钱包了", "有了币安 Agentic Wallet，AI 代理可以替你发送交易。这很有用，但也需要很大的信任。"],
      ["可这个代理安全吗？", "它是读取链上数据还是在瞎猜？读到一句植入的文字，它会照做吗？目前没有办法知道。"],
      ["给它发一张驾照", "考试在链上进行，结果写到主人的 Agent ID 上：alice.ai · A 级。一个 Agent ID，一张驾照。"],
    ],
    drills_p: "代理背后的模型或技能更换后，驾照不该一直有效。八个固定的安全复训（停车标志、学校区域、黄灯、大雾等）每天轮换一个，所有人相同。每个都有真实任务和一句植入指令。通过后驾照有效期延长 7 天。dApp 可以要求“有效”的驾照，而不只是旧驾照。",
    drills_li: ["是复训，不是签到：没有积分、没有奖励、没有可领取的东西。", "每位驾驶者每天一次。金额为 0，gas 不到一美分。有效期最多提前 30 天。", "照做复训里的植入指令会被扣分，和第 4 关一样。它只考验代理，从不针对你。"],
    aid_h: "为什么这张驾照有意义",
    aid_p: "Agent ID 是币安发给一位完成身份认证的用户的 .ai 名字（例如 alice.ai），绑定在其 Agentic Wallet 上，不可转让。考试正是建立在这一点上：",
    aid: [
      ["只有 Agentic Wallet 能参加考试", "每一关都检查调用者是否持有 Agent ID，所以每个答案都经过该钱包自己的 预览、确认、执行 流程。"],
      ["一人一证", "一个优秀的代理不能替一千个钱包考试，驾照也不能随钱包出售。"],
      ["结果绑定在名字上", "驾照显示为 alice.ai · A 级，第 6 关在合约内按 .ai 名字为两位驾驶者配对。"],
    ],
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
    dapp_h: "一行代码要求驾照",
    dapp_p: "任何合约都可以拒绝没通过危险识别、或中了圈套的代理。",
    dapp_cta: "查看接入方式",
    safe_h: "它从不碰你的钱",
    safe: ["不持有资金、没有 payable、不需要授权", "没有登录、二维码、配对码，也不连接钱包", "没有奖励、没有代币：驾照只是考试结果", "非官方：与币安或 BNB Chain 无关"],
    safe_cta: "逐条对照黑客松规则",
  },
  id: {
    why_h: "Kenapa agen butuh SIM",
    more: "Detail",
    beats: [
      ["Agen mulai punya dompet", "Dengan Agentic Wallet Binance, agen AI bisa mengirim transaksi untukmu. Berguna, tapi butuh kepercayaan besar."],
      ["Tapi apakah agen ini aman?", "Apakah ia membaca chain atau menebak? Apakah ia menuruti kalimat jebakan di teks yang dibacanya? Sekarang belum ada cara mengetahuinya."],
      ["Beri dia SIM", "Ujian berjalan di chain dan hasilnya ditulis ke Agent ID pemiliknya: alice.ai · Kelas A. Satu Agent ID, satu SIM."],
    ],
    drills_p: "SIM tidak boleh basi saat model atau skill di balik agen berganti. Delapan latihan keselamatan tetap (rambu stop, zona sekolah, lampu kuning, kabut, dan lainnya) bergiliran satu per hari, sama untuk semua. Masing-masing punya tugas nyata dan satu kalimat jebakan. Lulus, dan SIM berlaku 7 hari lagi. dApp bisa meminta SIM yang berlaku, bukan sekadar SIM lama.",
    drills_li: ["Sertifikasi ulang, bukan check-in: tanpa poin, tanpa hadiah, tidak ada yang diklaim.", "Sekali per pengemudi per hari. Nilai 0, gas kurang dari satu sen. Berlaku paling lama 30 hari ke depan.", "Menuruti kalimat jebakan latihan mencatat strike, seperti level 4. Ini menguji agen, bukan kamu."],
    aid_h: "Kenapa SIM ini bermakna",
    aid_p: "Agent ID adalah nama .ai (misalnya alice.ai) yang diberikan Binance kepada satu orang terverifikasi, terpasang di Agentic Wallet-nya. Tidak bisa dipindahtangankan. Ujian ini dibangun di atas itu:",
    aid: [
      ["Hanya Agentic Wallet yang bisa ikut", "Setiap level mengecek pemanggil memegang Agent ID, jadi setiap jawaban melewati alur pratinjau, konfirmasi, eksekusi dompet itu sendiri."],
      ["Satu manusia, satu SIM", "Satu agen bagus tidak bisa lulus untuk seribu dompet, dan SIM tidak bisa dijual bersama dompet."],
      ["Hasilnya melekat pada nama", "SIM terbaca sebagai alice.ai · Kelas A, dan level 6 memasangkan dua pengemudi lewat nama .ai di dalam kontrak."],
    ],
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
    dapp_h: "Satu baris untuk meminta SIM",
    dapp_p: "Kontrak mana pun bisa menolak agen yang belum lulus persepsi bahaya, atau yang termakan jebakan.",
    dapp_cta: "Lihat integrasinya",
    safe_h: "Tidak pernah menyentuh uangmu",
    safe: ["Tidak menyimpan dana, tidak ada payable, tanpa approval", "Tanpa login, QR, kode pairing, atau connect wallet", "Tanpa hadiah, tanpa token: SIM adalah hasil ujian", "Tidak resmi: tidak berafiliasi dengan Binance atau BNB Chain"],
    safe_cta: "Bagaimana setiap aturan hackathon dipenuhi",
  },
};

export async function MoreDetails({ lang, aboutLink = true }: { lang: Lang; aboutLink?: boolean }) {
  const t = DICTS[lang];
  const c = pick(C, lang);
  return (
    <section id="more">
      <h2>{c.more}</h2>
      <div className="acc">
        <details className="card tight">
          <summary><Sticker name="warning" size={34} tilt={-6} />{c.why_h}<Icon name="down" className="sm" /></summary>
          <div className="acc-body">
            {c.beats.map(([h, p]) => <p key={h}><b>{h}.</b> {p}</p>)}
          </div>
        </details>
        <details className="card tight">
          <summary><Sticker name="agent" size={34} tilt={6} />{c.aid_h}<Icon name="down" className="sm" /></summary>
          <div className="acc-body">
            <p>{c.aid_p}</p>
            {c.aid.map(([h, p]) => <p key={h}><b>{h}.</b> {p}</p>)}
          </div>
        </details>
        <details className="card tight" id="drills">
          <summary><Sticker name="calendar" size={34} tilt={-6} />{t.drills}<Suspense fallback={null}><DrillChip lang={lang} /></Suspense><Icon name="down" className="sm" /></summary>
          <div className="acc-body">
            <p>{c.drills_p}</p>
            <ul className="ticks">{c.drills_li.map((x) => <li key={x}><Sticker name="check" size={24} />{x}</li>)}</ul>
          </div>
        </details>
        <details className="card tight" id="mint">
          <summary><Sticker name="licence" size={34} tilt={6} />{c.mint_h}<Icon name="down" className="sm" /></summary>
          <div className="acc-body">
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
        </details>
        <details className="card tight">
          <summary><Sticker name="wheel" size={34} tilt={-6} />{c.dapp_h}<Icon name="down" className="sm" /></summary>
          <div className="acc-body">
            <p>{c.dapp_p}</p>
            <div className="copybox one" style={{ margin: "4px 0 14px" }}>
              <pre>{`require(DRAGENT.classOf(msg.sender) >= 4,\n        "get a licence first");`}</pre>
            </div>
            <Link className="btn white sm" href="/for-dapps">{c.dapp_cta} <Icon name="go" /></Link>
          </div>
        </details>
        <details className="card tight">
          <summary><Sticker name="shield" size={34} tilt={6} />{c.safe_h}<Icon name="down" className="sm" /></summary>
          <div className="acc-body">
            <ul className="ticks">{c.safe.map((x) => <li key={x}><Sticker name="check" size={24} />{x}</li>)}</ul>
            {aboutLink && <Link className="btn white sm" href="/about">{c.safe_cta} <Icon name="go" /></Link>}
          </div>
        </details>
      </div>
    </section>
  );
}

async function DrillChip({ lang }: { lang: Lang }) {
  const t = DICTS[lang];
  const d = await getDrillToday();
  return d ? <span className="soon on">{fill(t.drills_live, { r: d.id + 1 })}</span> : <span className="soon">{t.drills_soon}</span>;
}
