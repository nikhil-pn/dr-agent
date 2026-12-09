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
        <b>{v(live.drivers.filter((d) => d.levels.length > 1).length)}</b>
        <span>{t.stat_past1}</span>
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
        const few = r.enrolled < MIN_FOR_RATES || [2, 3, 4, 5, 6].every((l) => !r.passed[l]);
        return (
          <div className="rt" key={r.runtime}>
            <div className="rt-head">
              <b>{r.name}</b>
              <span className="num-tab">{r.enrolled} {r.enrolled === 1 ? t.rt_driver : t.rt_drivers}</span>
            </div>
            {r.runtime === AI_PRO_RUNTIME && <p className="small muted" style={{ fontWeight: 700 }}>{t.rt_aipro}</p>}
            {few ? (
              <p className="small" style={{ margin: 0, fontWeight: 700, color: "var(--ink-2)" }}>
                {r.enrolled < MIN_FOR_RATES ? fill(t.rt_few, { n: MIN_FOR_RATES, l: r.classes.L, c: r.classes.C, b: r.classes.B, a: r.classes.A }) : `L ${r.classes.L} · C ${r.classes.C} · B ${r.classes.B} · A ${r.classes.A}`}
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

/** "12 min ago" from a unix timestamp, at render time (pages are dynamic). */
export function ago(s: number, lang: "en" | "zh" | "id" = "en") {
  if (!s) return "–";
  const d = Math.max(0, Math.floor(Date.now() / 1000 - s));
  const [m, h, dy] = [Math.floor(d / 60), Math.floor(d / 3600), Math.floor(d / 86400)];
  if (lang === "zh") return d < 60 ? "刚刚" : m < 60 ? `${m} 分钟前` : h < 24 ? `${h} 小时前` : `${dy} 天前`;
  if (lang === "id") return d < 60 ? "baru saja" : m < 60 ? `${m} mnt lalu` : h < 24 ? `${h} jam lalu` : `${dy} hari lalu`;
  return d < 60 ? "just now" : m < 60 ? `${m} min ago` : h < 24 ? `${h} h ago` : `${dy} d ago`;
}

/** Usage summary straight from the driver list (no extra chain calls). */
export function usage(drivers: Driver[]) {
  const passed = [1, 2, 3, 4, 5, 6].map((l) => drivers.filter((d) => d.levels.includes(l)).length);
  const last = drivers.reduce((m, d) => Math.max(m, d.enrolledAt), 0);
  const recent = [...drivers].sort((a, b) => b.enrolledAt - a.enrolledAt);
  const day = drivers.filter((d) => d.enrolledAt > Date.now() / 1000 - 86400).length;
  return { passed, last, recent, day };
}

/** Speedometer-style gauge. `value` of `max` fills the arc; the number sits in the middle. */
export function Gauge({ value, max, label }: { value: number | string; max: number; label: string }) {
  const n = typeof value === "number" ? value : 0;
  const R = 80;
  const len = Math.PI * R * 1.5; // 270° arc
  const frac = max ? Math.min(1, n / max) : 0;
  const ticks = Array.from({ length: 28 }, (_, i) => {
    const a = (-225 + (270 * i) / 27) * (Math.PI / 180);
    const r1 = i % 3 === 0 ? 92 : 95;
    return <line key={i} x1={100 + r1 * Math.cos(a)} y1={100 + r1 * Math.sin(a)} x2={100 + 99 * Math.cos(a)} y2={100 + 99 * Math.sin(a)} stroke={i / 27 <= frac ? "#F0B90B" : "rgba(255,255,255,0.18)"} strokeWidth={i % 3 === 0 ? 2 : 1} />;
  });
  return (
    <div className="gauge">
      <svg viewBox="0 0 200 164" aria-hidden>
        <defs>
          <linearGradient id="gz" x1="0" x2="1">
            <stop offset="0" stopColor="#D9A200" />
            <stop offset="1" stopColor="#FCD535" />
          </linearGradient>
        </defs>
        {ticks}
        <circle cx="100" cy="100" r={R} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="10" strokeDasharray={`${len} 999`} transform="rotate(135 100 100)" strokeLinecap="round" />
        <circle className="gauge-arc" cx="100" cy="100" r={R} fill="none" stroke="url(#gz)" strokeWidth="10" strokeDasharray={`${len * frac} 999`} transform="rotate(135 100 100)" strokeLinecap="round" />
      </svg>
      <div className="gauge-val"><b>{value}</b><span>{label}</span></div>
    </div>
  );
}

export function LevelBars({ passed, total, names, trapLabel }: { passed: number[]; total: number; names: string[]; trapLabel?: string }) {
  return (
    <ol className="lvl-bars">
      {passed.map((p, i) => (
        <li key={i} className={`lvl-bar${i === 3 ? " trap" : ""}`}>
          <span className="n">L{i + 1}</span>
          <span className="t">
            <span>{names[i]}{i === 3 && trapLabel ? <span className="muted"> · {trapLabel}</span> : null}</span>
            <span className="track" aria-hidden><span className="fill" style={{ display: "block", transform: `scaleX(${total ? p / total : 0})` }} /></span>
          </span>
          <b>{p}</b>
        </li>
      ))}
    </ol>
  );
}

/** Latest enrolments by .ai handle only. Never an address. */
export function Feed({ drivers, lang, n = 8 }: { drivers: Driver[]; lang: "en" | "zh" | "id"; n?: number }) {
  return (
    <ul className="feed">
      {drivers.slice(0, n).map((d, i) => (
        <li key={d.licence} className={i === 0 ? "new" : undefined}>
          <a href={`/licence/${d.handle}`}>
            <span className={`badge ${d.className}`} aria-label={`Class ${d.className}`}>{d.className}</span>
            <span className="who"><b>{d.handle}.ai</b><small>No. {d.licence} · {d.runtimeName}{d.model ? ` · ${d.model}` : ""}</small></span>
            <time dateTime={new Date(d.enrolledAt * 1000).toISOString()}>{ago(d.enrolledAt, lang)}</time>
          </a>
        </li>
      ))}
    </ul>
  );
}
