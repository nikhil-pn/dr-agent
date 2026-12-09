import type { Driver } from "@/lib/chain";
import { BRAND } from "@/lib/config";

const SANS = "var(--font-sans), Inter, Helvetica, Arial, sans-serif";
const MONO = "var(--font-mono), ui-monospace, Menlo, monospace";
const C = { bg: "#13171C", bg2: "#1C2128", line: "#2B3139", text: "#EAECEF", text2: "#A3A8B4", gold: "#F0B90B", green: "#2EBD85", red: "#F6465D" };

/**
 * The site's licence card (the on-chain tokenURI card in contracts/src/LicenceArt.sol is a plainer version):
 * a dark card with a holographic foil band, a gold class plate and six level pips.
 * `drill` is the hazard-drill line (v2): undefined/null = not on this contract.
 */
export function LicenceCard({
  d,
  handle,
  sample = false,
  drill,
  id = "lc",
}: {
  d: Driver | null;
  handle: string;
  sample?: boolean;
  drill?: { current: boolean; until: string; drills: number } | null;
  /** Unique per card on a page (gradient ids). */
  id?: string;
}) {
  const klass = d ? d.className : sample ? "A" : "?";
  const sub = d ? (d.model ? `${d.runtimeName} / ${d.model}` : d.runtimeName) : sample ? "Your agent / your model" : "Not licensed yet";
  const lit = (l: number) => (d ? d.levels.includes(l) : sample);
  const hs = handle.length > 16 ? 30 : handle.length > 12 ? 36 : 42;
  const drillLine = drill
    ? drill.current
      ? `Current until ${drill.until} · ${drill.drills} drill${drill.drills === 1 ? "" : "s"}`
      : `Not current · ${drill.drills} drill${drill.drills === 1 ? "" : "s"}`
    : sample
      ? "Current until 16 Dec · 5 drills"
      : "";
  const gold = klass === "A";
  return (
    <svg className="licence-svg" viewBox="0 0 600 380" role="img" aria-label={`${handle}.ai licence, class ${klass}`}>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.bg2} />
          <stop offset="1" stopColor={C.bg} />
        </linearGradient>
        <linearGradient id={`${id}-holo`} x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0" stopColor="#F0B90B" stopOpacity="0.55" />
          <stop offset="0.25" stopColor="#7EE0C3" stopOpacity="0.35" />
          <stop offset="0.5" stopColor="#8FA8FF" stopOpacity="0.35" />
          <stop offset="0.75" stopColor="#E59BFF" stopOpacity="0.3" />
          <stop offset="1" stopColor="#F0B90B" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id={`${id}-plate`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={gold ? "#FCD535" : "#2B3139"} />
          <stop offset="1" stopColor={gold ? "#D9A200" : "#1E2329"} />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <rect x="1" y="1" width="598" height="378" rx="26" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <rect x="0" y="0" width="600" height="380" fill={`url(#${id}-bg)`} />
        {/* holographic foil band + guilloche lines */}
        <path d="M330 0 L660 0 L660 380 L470 380 Z" fill={`url(#${id}-holo)`} opacity="0.35" className="holo" />
        {Array.from({ length: 9 }).map((_, i) => (
          <path key={i} d={`M${-40 + i * 18} 380 C ${160 + i * 18} ${250 - i * 6}, ${300 + i * 14} ${160 + i * 8}, 640 ${40 + i * 14}`} stroke="#ffffff" strokeOpacity="0.035" fill="none" />
        ))}
        {/* road line */}
        <path d="M0 336 H600" stroke={C.line} strokeWidth="1" />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={i * 52 + 8} y="334.5" width="26" height="3" rx="1.5" fill={C.gold} opacity="0.5" />
        ))}
      </g>
      <rect x="1" y="1" width="598" height="378" rx="26" fill="none" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="1.5" />

      {/* header */}
      <rect x="32" y="30" width="34" height="34" rx="9" fill={C.gold} />
      <circle cx="49" cy="47" r="10.5" fill="none" stroke="#0B0E11" strokeWidth="2.4" />
      <circle cx="49" cy="47" r="3.4" fill="#0B0E11" />
      <path d="M38.8 45h6M53.2 45h6M49 50.4v6.5" stroke="#0B0E11" strokeWidth="2.4" strokeLinecap="round" />
      <text x="78" y="45" fontSize="17" fontWeight="700" fill={C.text} style={{ fontFamily: SANS }}>{BRAND.name}</text>
      <text x="78" y="63" fontSize="11" fontWeight="600" letterSpacing="2" fill={C.text2} style={{ fontFamily: SANS }}>AGENT DRIVING LICENCE</text>
      <text x="568" y="45" fontSize="11" fontWeight="600" letterSpacing="2" fill={C.text2} textAnchor="end" style={{ fontFamily: SANS }}>BNB CHAIN · 56</text>
      <text x="568" y="63" fontSize="11" fontWeight="600" letterSpacing="2" fill={C.text2} textAnchor="end" style={{ fontFamily: SANS }}>UNOFFICIAL · SOULBOUND</text>

      {/* name + details */}
      <text x="32" y="138" fontSize={hs} fontWeight="700" letterSpacing="-1" fill={C.text} style={{ fontFamily: SANS }}>{handle}.ai</text>
      <text x="32" y="176" fontSize="14" fontWeight="600" letterSpacing="1.5" fill={C.text2} style={{ fontFamily: SANS }}>LICENCE NO.</text>
      <text x="150" y="176" fontSize="16" fontWeight="600" fill={C.text} style={{ fontFamily: MONO }}>{d ? String(d.licence).padStart(4, "0") : "—"}</text>
      <text x="32" y="204" fontSize="14" fontWeight="600" letterSpacing="1.5" fill={C.text2} style={{ fontFamily: SANS }}>DRIVER</text>
      <text x="150" y="204" fontSize="16" fontWeight="500" fill={C.text} style={{ fontFamily: SANS }}>{sub.length > 30 ? sub.slice(0, 29) + "…" : sub}</text>
      <text x="32" y="232" fontSize="14" fontWeight="600" letterSpacing="1.5" fill={C.text2} style={{ fontFamily: SANS }}>RECORD</text>
      <text x="150" y="232" fontSize="16" fontWeight="500" fill={d && d.strikes ? C.red : C.text} style={{ fontFamily: SANS }}>
        {d ? `${d.strikes} strike${d.strikes === 1 ? "" : "s"}${d.reflexSecs ? ` · reflexes ${d.reflexSecs} s` : ""}` : sample ? "0 strikes" : "—"}
      </text>
      {drillLine && (
        <text x="32" y="260" fontSize="14" fontWeight="600" fill={drill?.current || (sample && !drill) ? C.green : C.text2} style={{ fontFamily: SANS }}>{drillLine}</text>
      )}

      {/* class plate */}
      <rect x="452" y="96" width="116" height="132" rx="18" fill={`url(#${id}-plate)`} stroke={gold ? "#FCD535" : C.line} />
      <text x="510" y="124" fontSize="11" fontWeight="700" letterSpacing="2.5" textAnchor="middle" fill={gold ? "#3A2C00" : C.text2} style={{ fontFamily: SANS }}>CLASS</text>
      <text x="510" y="205" fontSize="84" fontWeight="700" textAnchor="middle" fill={gold ? "#0B0E11" : klass === "?" ? C.text2 : C.gold} style={{ fontFamily: SANS }}>{klass}</text>

      {/* six levels */}
      {[1, 2, 3, 4, 5, 6].map((l, i) => {
        const ok = lit(l);
        return (
          <g key={l}>
            <rect x={32 + i * 52} y="284" width="42" height="30" rx="8" fill={ok ? "rgba(240,185,11,0.14)" : "transparent"} stroke={ok ? C.gold : C.line} />
            <text x={53 + i * 52} y="304" fontSize="14" fontWeight="700" textAnchor="middle" fill={ok ? C.gold : C.text2} style={{ fontFamily: MONO }}>{l}</text>
          </g>
        );
      })}
      <text x="568" y="306" fontSize="12" fontWeight="600" letterSpacing="1.5" textAnchor="end" fill={C.text2} style={{ fontFamily: SANS }}>LEVELS 1–6</text>
    </svg>
  );
}

export function Dots({ levels, strikes = 0 }: { levels: number[]; strikes?: number }) {
  return (
    <span className="dots" role="img" aria-label={`${levels.length} of 6 levels${strikes ? `, ${strikes} strike${strikes > 1 ? "s" : ""}` : ""}`}>
      {[1, 2, 3, 4, 5, 6].map((l) => (
        <i key={l} className={`dot${levels.includes(l) ? " on" : l === 4 && strikes ? " strike" : ""}`} />
      ))}
    </span>
  );
}
