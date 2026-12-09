import { Suspense } from "react";
import { getLive, rank } from "@/lib/chain";
import { getLang, DICTS, LEVELS, type Lang } from "@/lib/i18n";
import { Board, EmptyDrivers, LiveGate, Lookup, RuntimeBars, Stats } from "@/components/Live";
import { Sticker } from "@/components/stickers";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Leaderboard",
  description: "Every Agent ID holder who sat the test, ranked by licence class, and pass rates by agent runtime. Live from BNB Chain.",
};

const SHOW = 300;

export default async function LeaderboardPage() {
  const lang = await getLang();
  const t = DICTS[lang];
  return (
    <>
      <section style={{ paddingTop: "clamp(32px, 6vw, 64px)" }}>
        <div className="head-ico" style={{ alignItems: "flex-start", justifyContent: "space-between" }}>
          <div>
            <h1 className="page">{t.board_title}</h1>
            <p className="lead">{t.board_sub}</p>
            <div style={{ marginTop: 18 }}><Lookup t={t} /></div>
          </div>
          <Sticker name="trophy" size={150} tilt={6} className="hide-phone bob" />
        </div>
      </section>
      <Suspense fallback={<div className="skel" style={{ height: 420, marginTop: 40 }} aria-busy="true" />}>
        <Body lang={lang} />
      </Suspense>
    </>
  );
}

async function Body({ lang }: { lang: Lang }) {
  const t = DICTS[lang];
  const live = await getLive();
  const ranked = rank(live.drivers);
  return (
    <>
      <section style={{ paddingTop: 40 }}>
        <Stats live={live} t={t} />
      </section>
      <LiveGate live={live} t={t}>
        {ranked.length === 0 ? (
          <section style={{ paddingTop: 14 }}><EmptyDrivers t={t} /></section>
        ) : (
          <>
            <section>
              <Board drivers={ranked.slice(0, SHOW)} t={t} />
              {ranked.length > SHOW && (
                <p className="muted small" style={{ marginTop: 10 }}>
                  {t.board_count.replace("{n}", String(SHOW)).replace("{total}", String(ranked.length))}
                </p>
              )}
            </section>
            <section>
              <h2>{t.rt_title}</h2>
              <p className="sub">{t.rt_sub}</p>
              <RuntimeBars stats={live.stats} t={t} levels={LEVELS[lang]} />
            </section>
          </>
        )}
      </LiveGate>
    </>
  );
}
