import Link from "next/link";
import type { Driver, Live, RuntimeRow } from "@/lib/chain";
import { pct, totals } from "@/lib/chain";
import { IS_LIVE } from "@/lib/config";
import { fill, type Level, type T } from "@/lib/i18n";
import { Icon } from "./Icons";
import { Dots } from "./LicenceCard";
import { Sticker, type StickerName } from "./stickers";

/** Sticker for each level, same order as the contract. */
export const LEVEL_STICKERS: StickerName[] = ["key", "mirror", "stopwatch", "warning", "pen", "convoy"];
/** Runtime rates are hidden below this many drivers: one or two drivers make every bar 0% or 100%. */
const MIN_FOR_RATES = 5;
const AI_PRO_RUNTIME = 1;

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
        <Sticker name="cone" size={64} tilt={-6} />
        <b>{t.not_live_t}</b>
        {t.not_live}
      </div>
    );
  if (live.error)
    return (
      <div className="empty" role="status">
        <Sticker name="trafficLight" size={64} tilt={4} />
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
      <div className="stat red">
        <Sticker name="car" size={70} tilt={-6} />
        <b>{v(s.drivers)}</b>
        <span>{s.drivers === 1 ? t.stat_driver : t.stat_drivers}</span>
      </div>
      <div className="stat yellow">
        <Sticker name="trophy" size={52} tilt={8} />
        <b>{v(s.classA)}</b>
        <span>{t.stat_a}</span>
      </div>
      <div className="stat">
        <Sticker name="speedo" size={54} tilt={-5} />
        <b>{dash ? "–" : <>{s.passRateA}<small>%</small></>}</b>
        <span>{t.stat_rate}</span>
      </div>
      <div className="stat">
        <Sticker name="warning" size={52} tilt={6} />
        <b>{v(s.struck)}</b>
        <span>{t.stat_struck}</span>
      </div>
    </div>
  );
}

export function RuntimeBars({ stats, t, levels }: { stats: RuntimeRow[]; t: T; levels: Level[] }) {
  if (!stats.length) return null;
  return (
    <div className="rt-list">
      {stats.map((r) => {
        const few = r.enrolled < MIN_FOR_RATES;
        return (
          <div className="rt" key={r.runtime}>
            <div className="rt-head">
              <b>{r.name}</b>
              <span className="num-tab">{r.enrolled} {r.enrolled === 1 ? t.rt_driver : t.rt_drivers}</span>
            </div>
            {r.runtime === AI_PRO_RUNTIME && <p className="small muted" style={{ fontWeight: 700 }}>{t.rt_aipro}</p>}
            {few ? (
              <p className="small" style={{ margin: 0, fontWeight: 700, color: "var(--ink-2)" }}>
                {fill(t.rt_few, { n: MIN_FOR_RATES, l: r.classes.L, c: r.classes.C, b: r.classes.B, a: r.classes.A })}
              </p>
            ) : (
              <>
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
              </>
            )}
          </div>
        );
      })}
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
        <Link className="board-row" key={d.licence} href={`/licence/${d.handle}`}>
          <span className={`rank${i < 3 ? ` r${i + 1}` : ""}`}>{i + 1}</span>
          <span className="who">
            <b>{d.handle}.ai</b>
            <small>{d.runtimeName}{d.model ? ` · ${d.model}` : ""}</small>
          </span>
          <span><span className={`badge ${d.className}`} aria-label={`Class ${d.className}`}>{d.className}</span></span>
          <span className="lv"><Dots levels={d.levels} strikes={d.strikes} /></span>
          <span className="rtn">{d.runtimeName}{d.model ? <span className="muted"> · {d.model}</span> : null}</span>
          <span className="r">{d.reflexSecs ? `${d.reflexSecs} s` : "–"}</span>
          <span className="r" style={d.strikes ? { color: "var(--red-text)" } : undefined}>{d.strikes || "–"}</span>
        </Link>
      ))}
    </div>
  );
}

export function EmptyDrivers({ t }: { t: T }) {
  return (
    <div className="empty">
      <Sticker name="doctor" size={96} tilt={-4} />
      <b>{t.empty_t}</b>
      {t.empty}
      <div><Link className="btn" href="/test">{t.nav_test} <Icon name="go" /></Link></div>
    </div>
  );
}

export function Lookup({ t, value = "", action = "/licence" }: { t: T; value?: string; action?: string }) {
  return (
    <form className="lookup" action={action} method="get" role="search" aria-label={t.lookup_label}>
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
      <button className="btn ink" type="submit"><Icon name="search" />{t.lookup_go}</button>
    </form>
  );
}

export function Levels({ levels, done = [], trap = true, tagLabel = "Level", compact = false }: { levels: Level[]; done?: number[]; trap?: boolean; tagLabel?: string; compact?: boolean }) {
  return (
    <div className={`levels${compact ? " compact" : ""}`}>
      {levels.map((l, i) => {
        const ok = done.includes(l.n);
        return (
          <div className={`level${ok ? " done" : ""}${trap && l.n === 4 ? " trap" : ""}`} key={l.n}>
            <Sticker name={LEVEL_STICKERS[i]} size={l.n === 6 ? 66 : 54} tilt={i % 2 ? 7 : -7} />
            <div className="n" aria-hidden>{ok ? <Icon name="check" /> : l.n}</div>
            <div>
              <span className="tag">{tagLabel} {l.n}</span>
              <h3>{l.name}</h3>
              <p>{l.does}</p>
              <p className="proves">{l.proves}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Classes({ t }: { t: T }) {
  const rows: [string, string][] = [["L", t.class_L], ["C", t.class_C], ["B", t.class_B], ["A", t.class_A]];
  return (
    <div className="classes">
      {rows.map(([k, v]) => (
        <div className="class" key={k}>
          <span className={`badge lg ${k}`}>{k}</span>
          <p>{v}</p>
        </div>
      ))}
    </div>
  );
}

/** "bob.ai named you": shown on a licence page, with the prompt to name them back. */
export function Incoming({ from, t, prompt }: { from: string[]; t: T; prompt: (h: string) => React.ReactNode }) {
  if (!from.length) return null;
  return (
    <div style={{ display: "grid", gap: 14 }}>
      {from.map((h) => (
        <div className="card cream" key={h}>
          <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 10 }}>
            <Sticker name="convoy" size={72} tilt={-4} />
            <div>
              <h3 style={{ margin: 0 }}>{fill(t.incoming_t, { from: h })}</h3>
              <p className="muted small" style={{ margin: 0, fontWeight: 700 }}>{t.incoming_p}</p>
            </div>
          </div>
          {prompt(h)}
        </div>
      ))}
    </div>
  );
}
