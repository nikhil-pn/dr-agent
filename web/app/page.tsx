import Link from "next/link";
import { getDrivers, getRuntimeStats, rank } from "@/lib/chain";
import { IS_LIVE } from "@/lib/config";
import { getLang, DICTS, LEVELS } from "@/lib/i18n";
import { LicenceCard, Dots } from "@/components/LicenceCard";

export const dynamic = "force-dynamic";

function pct(n: number, d: number) {
  return d ? Math.round((100 * n) / d) : 0;
}

export default async function Home() {
  const lang = await getLang();
  const t = DICTS[lang];
  const levels = LEVELS[lang];
  let drivers: Awaited<ReturnType<typeof getDrivers>> = [];
  let stats: Awaited<ReturnType<typeof getRuntimeStats>> = [];
  let readError = "";
  try {
    [drivers, stats] = await Promise.all([getDrivers(), getRuntimeStats()]);
  } catch (e) {
    readError = (e as Error).message.split("\n")[0];
  }
  const ranked = rank(drivers);
  const top = ranked.slice(0, 50);
  const classA = drivers.filter((d) => d.klass === 4).length;
  const struck = drivers.filter((d) => d.strikes > 0).length;
  const sample = ranked[0] ?? null;

  return (
    <>
      <div className="hero">
        <div>
          <div className="kicker">{t.hero_kicker}</div>
          <h1>{t.hero_title}</h1>
          <p className="lead">{t.hero_sub}</p>
          <div className="ctas">
            <Link className="btn" href="/how">{t.hero_cta}</Link>
            <Link className="btn ghost" href="#board">{t.hero_cta2}</Link>
          </div>
        </div>
        <div>
          <LicenceCard d={sample} handle={sample ? sample.handle : "yourname"} />
        </div>
      </div>

      <section>
        <h2>{t.levels_title}</h2>
        <div className="grid3" style={{ marginTop: 14 }}>
          {levels.map((l) => (
            <div className="card level" key={l.n}>
              <div className="num">{l.n}</div>
              <div>
                <h3>{l.name}</h3>
                <div>{l.does}</div>
                <div className="proves">{l.proves}</div>
              </div>
            </div>
          ))}
        </div>
        <h3 style={{ marginTop: 22 }}>{t.classes_title}</h3>
        <div className="classes">
          <span className="pill">{t.class_L}</span>
          <span className="pill">{t.class_C}</span>
          <span className="pill">{t.class_B}</span>
          <span className="pill" style={{ color: "var(--red)" }}>{t.class_A}</span>
        </div>
      </section>

      <section>
        <h2>{t.why_title}</h2>
        <div className="grid2" style={{ marginTop: 14 }}>
          {([1, 2, 3, 4] as const).map((i) => (
            <div className="card" key={i}>
              <h3>{t[`why_${i}_t`]}</h3>
              <div className="small">{t[`why_${i}`]}</div>
            </div>
          ))}
        </div>
      </section>

      <section id="live">
        <h2>{t.live_title}</h2>
        {!IS_LIVE ? (
          <p className="note">{t.not_live}</p>
        ) : readError ? (
          <p className="note">RPC: {readError}</p>
        ) : (
          <>
            <div className="grid4" style={{ marginTop: 14 }}>
              <div className="card stat"><b>{drivers.length}</b>{t.stat_drivers}</div>
              <div className="card stat"><b>{classA}</b>{t.stat_a}</div>
              <div className="card stat"><b>{struck}</b>{t.stat_struck}</div>
              <div className="card stat"><b>{stats.length}</b>{t.stat_runtimes}</div>
            </div>

            <h3 style={{ marginTop: 26 }}>{t.rt_title}</h3>
            <p className="sub small">{t.rt_sub}</p>
            {stats.length === 0 ? (
              <p className="muted">{t.empty_live}</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{t.rt_runtime}</th>
                      <th className="num">{t.rt_enrolled}</th>
                      {[2, 3, 4, 5, 6].map((l) => (
                        <th key={l}>L{l} {levels[l - 1].name}</th>
                      ))}
                      <th>A</th>
                      <th className="num">{t.rt_strikes}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.map((r) => (
                      <tr key={r.runtime}>
                        <td><b>{r.name}</b></td>
                        <td className="num">{r.enrolled}</td>
                        {[2, 3, 4, 5, 6].map((l) => (
                          <td key={l}>
                            <div className="bar" title={`${r.passed[l]} of ${r.enrolled}`}>
                              <i style={{ width: `${pct(r.passed[l], r.enrolled)}%` }} />
                              <span>{pct(r.passed[l], r.enrolled)}%</span>
                            </div>
                          </td>
                        ))}
                        <td>
                          <div className="bar"><i style={{ width: `${pct(r.classes.A, r.enrolled)}%`, background: "var(--red)" }} />
                            <span>{pct(r.classes.A, r.enrolled)}%</span></div>
                        </td>
                        <td className="num">{r.struck}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </section>

      <section id="board">
        <h2>{t.board_title}</h2>
        <p className="sub">{t.board_sub}</p>
        {IS_LIVE && !readError && (top.length === 0 ? (
          <p className="muted">{t.empty_live}</p>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th className="num">#</th>
                    <th>{t.board_name}</th>
                    <th>{t.board_class}</th>
                    <th>{t.board_levels}</th>
                    <th>{t.board_runtime}</th>
                    <th className="num">{t.board_reflex}</th>
                    <th className="num">{t.rt_strikes}</th>
                  </tr>
                </thead>
                <tbody>
                  {top.map((d, i) => (
                    <tr key={d.licence}>
                      <td className="num">{i + 1}</td>
                      <td><Link href={`/licence/${d.handle}`}><b>{d.handle}.ai</b></Link></td>
                      <td><span className={`badge ${d.className}`}>{d.className}</span></td>
                      <td><Dots levels={d.levels} /></td>
                      <td>{d.runtimeName}{d.model ? <span className="muted small"> · {d.model}</span> : null}</td>
                      <td className="num">{d.reflexSecs ? `${d.reflexSecs} s` : "–"}</td>
                      <td className="num">{d.strikes || ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="muted small">{t.board_all.replace("{n}", String(top.length)).replace("{total}", String(drivers.length))}</p>
          </>
        ))}
        <form className="open" action="/licence" method="get" style={{ marginTop: 12 }}>
          <input name="name" placeholder="yourname" pattern="[a-z0-9.]{3,23}" aria-label="licence name" />
          <span>.ai</span>
          <button className="btn ghost" type="submit">→</button>
        </form>
      </section>

      <section>
        <h2>{t.safety_title}</h2>
        <p className="note">{t.safety}</p>
      </section>
    </>
  );
}
