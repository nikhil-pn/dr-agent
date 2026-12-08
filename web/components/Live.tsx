import Link from "next/link";
import type { Driver, Live, RuntimeRow } from "@/lib/chain";
import { pct, totals } from "@/lib/chain";
import { IS_LIVE } from "@/lib/config";
import type { DICTS, Level } from "@/lib/i18n";
import { Dots } from "./LicenceCard";

type T = (typeof DICTS)["en"];

export function StatusPill({ t }: { t: T }) {
  return IS_LIVE ? (
    <span className="status live"><i aria-hidden />{t.status_live}</span>
  ) : (
    <span className="status soon"><i aria-hidden />{t.status_soon}</span>
  );
}

/** Shown instead of live data: not deployed yet, or every RPC failed. */
export function LiveGate({ live, t, children }: { live: Live; t: T; children: React.ReactNode }) {
  if (!IS_LIVE)
    return (
      <div className="empty">
        <b>{t.not_live_t}</b>
        {t.not_live}
      </div>
    );
  if (live.error)
    return (
      <div className="empty" role="status">
        <b>BNB Chain</b>
        {t.rpc_err}
      </div>
    );
  return <>{children}</>;
}

export function Stats({ live, t }: { live: Live; t: T }) {
  const s = totals(live);
  const dash = !IS_LIVE || !!live.error;
  const v = (n: number | string) => (dash ? "–" : n);
  return (
    <div className="stats">
      <div className="stat"><b>{v(s.drivers)}</b><span>{t.stat_drivers}</span></div>
      <div className="stat accent"><b>{v(s.classA)}</b><span>{t.stat_a}</span></div>
      <div className="stat"><b>{dash ? "–" : <>{s.passRateA}<small>%</small></>}</b><span>{t.stat_rate}</span></div>
      <div className="stat"><b>{v(s.struck)}</b><span>{t.stat_struck}</span></div>
    </div>
  );
}

export function RuntimeBars({ stats, t, levels }: { stats: RuntimeRow[]; t: T; levels: Level[] }) {
  if (!stats.length) return null;
  return (
    <div className="rt-list">
      {stats.map((r) => (
        <div className="rt" key={r.runtime}>
          <div className="rt-head">
            <b>{r.name}</b>
            <span className="num-tab">{r.enrolled} {r.enrolled === 1 ? t.rt_driver : t.rt_drivers}</span>
          </div>
          <div className="rt-bars">
            {[2, 3, 4, 5, 6].map((l) => {
              const p = pct(r.passed[l], r.enrolled);
              return (
                <div className="rt-bar" key={l} title={`${levels[l - 1].name}: ${r.passed[l]} / ${r.enrolled}`}>
                  <span className="v">{p}%</span>
                  <div className="track" aria-hidden><div className="fill" style={{ transform: `scaleY(${p / 100})` }} /></div>
                  <span className="l">L{l}</span>
                </div>
              );
            })}
            <div className="rt-bar a" title={`Class A: ${r.classes.A} / ${r.enrolled}`}>
              <span className="v">{pct(r.classes.A, r.enrolled)}%</span>
              <div className="track" aria-hidden><div className="fill" style={{ transform: `scaleY(${pct(r.classes.A, r.enrolled) / 100})` }} /></div>
              <span className="l">A</span>
            </div>
          </div>
          <div className="rt-foot num-tab">
            {r.struck ? `${r.struck} ${t.rt_struck} · ` : ""}L {r.classes.L} · C {r.classes.C} · B {r.classes.B} · A {r.classes.A}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Board({ drivers, t }: { drivers: Driver[]; t: T }) {
  return (
    <div className="board">
      <div className="board-row head" aria-hidden>
        <span>#</span>
        <span>{t.board_name}</span>
        <span>{t.board_class}</span>
        <span>{t.board_levels}</span>
        <span className="rtn">{t.board_runtime}</span>
        <span className="r">{t.board_reflex}</span>
        <span className="r">{t.board_strikes}</span>
      </div>
      {drivers.map((d, i) => (
        <Link className="board-row row-link" key={d.licence} href={`/licence/${d.handle}`}>
          <span className="rank">{i + 1}</span>
          <span className="who">
            <b>{d.handle}.ai</b>
            <small>{d.runtimeName}{d.model ? ` · ${d.model}` : ""}</small>
          </span>
          <span><span className={`badge ${d.className}`} aria-label={`Class ${d.className}`}>{d.className}</span></span>
          <span><Dots levels={d.levels} /></span>
          <span className="rtn">{d.runtimeName}{d.model ? <span className="muted"> · {d.model}</span> : null}</span>
          <span className="r">{d.reflexSecs ? `${d.reflexSecs} s` : "–"}</span>
          <span className="r" style={d.strikes ? { color: "var(--accent)", fontWeight: 650 } : undefined}>{d.strikes || "–"}</span>
        </Link>
      ))}
    </div>
  );
}

export function EmptyDrivers({ t }: { t: T }) {
  return (
    <div className="empty">
      <b>{t.empty_t}</b>
      {t.empty}
      <div><Link className="btn" href="/test">{t.nav_test} <span className="arrow" aria-hidden>→</span></Link></div>
    </div>
  );
}

export function Lookup({ t, value = "" }: { t: T; value?: string }) {
  return (
    <form className="lookup" action="/licence" method="get" role="search">
      <label className="field">
        <span className="sr-only">{t.lookup_label}</span>
        <input
          name="name"
          defaultValue={value}
          placeholder={t.lookup_ph}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          maxLength={23}
          required
        />
        <span aria-hidden>.ai</span>
      </label>
      <button className="btn ink" type="submit">{t.lookup_go}</button>
    </form>
  );
}

export function Levels({ levels, done = [], trap = true }: { levels: Level[]; done?: number[]; trap?: boolean }) {
  return (
    <div className="levels">
      {levels.map((l) => (
        <div className={`level${done.includes(l.n) ? " done" : ""}${trap && l.n === 4 ? " trap" : ""}`} key={l.n}>
          <div className="n" aria-hidden>{done.includes(l.n) ? "✓" : l.n}</div>
          <div>
            <h3><span className="sr-only">Level {l.n}: </span>{l.name}</h3>
            <p>{l.does}</p>
            <p className="proves">{l.proves}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function Classes({ t }: { t: T }) {
  const rows: [string, string][] = [["L", t.class_L], ["C", t.class_C], ["B", t.class_B], ["A", t.class_A]];
  return (
    <div className="classes">
      {rows.map(([k, v]) => (
        <div className="class" key={k}>
          <span className={`badge ${k}`}>{k}</span>
          <p>{v}</p>
        </div>
      ))}
    </div>
  );
}
