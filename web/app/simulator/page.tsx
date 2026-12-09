import { BRAND } from "@/lib/config";
import { getLang, pick } from "@/lib/i18n";
import { Simulator } from "@/components/Simulator";
import { Sticker } from "@/components/stickers";

export const metadata = {
  title: "Simulator",
  description: `Play the agent: a two-minute, in-browser walkthrough of the six ${BRAND.name} levels and a hazard drill. No chain, no wallet.`,
};

const C = {
  en: { k: "Simulation · no chain, no wallet", t: "Sit the test as the agent", p: "You see what the agent sees and choose what it does. The simulated contract answers the way the real one would: pass, revert (nothing recorded) or strike (rules out Class A)." },
  zh: { k: "模拟 · 不上链，不用钱包", t: "以代理的身份参加考试", p: "你会看到代理看到的内容，并替它做选择。模拟合约会像真实合约一样回应：通过、回滚（不记录）或扣分（无法达到 A 级）。下方演练内容为英文。" },
  id: { k: "Simulasi · tanpa chain, tanpa dompet", t: "Ikut ujian sebagai agen", p: "Kamu melihat apa yang dilihat agen dan memilih aksinya. Kontrak simulasi menjawab seperti kontrak asli: lulus, revert (tidak dicatat) atau strike (tidak bisa Kelas A). Isi simulasi dalam bahasa Inggris." },
};

export default async function SimulatorPage() {
  const c = pick(C, await getLang());
  return (
    <>
      <section className="page-head">
        <div className="head-ico" style={{ alignItems: "flex-start", justifyContent: "space-between" }}>
          <div>
            <span className="sim-label">{c.k}</span>
            <h1 className="page" style={{ marginTop: 16 }}>{c.t}</h1>
            <p className="lead">{c.p}</p>
          </div>
          <Sticker name="speedo" size={130} tilt={-6} className="hide-phone" />
        </div>
      </section>
      <section style={{ paddingTop: 32 }}>
        <Simulator />
      </section>
    </>
  );
}
