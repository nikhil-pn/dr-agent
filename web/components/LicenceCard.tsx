import type { Driver } from "@/lib/chain";
import { BRAND } from "@/lib/config";
import { ART } from "./stickers/art";
import { P } from "./stickers/palette";

import { THEME as T } from "@/lib/theme";
const DISPLAY = "var(--font-display), 'Arial Rounded MT Bold', sans-serif";
const SANS = "var(--font-sans), Helvetica, Arial, sans-serif";

/**
 * The site's licence card (the on-chain tokenURI card in contracts/src/LicenceArt.sol is a plainer version).
 * `drill` is the hazard-drill line (v2): undefined/null = not on this contract.
 */
export function LicenceCard({
  d,
  handle,
  sample = false,
  drill,
}: {
  d: Driver | null;
  handle: string;
  sample?: boolean;
  drill?: { current: boolean; until: string; drills: number } | null;
}) {
  const klass = d ? d.className : sample ? "A" : "?";
  const sub = d ? (d.model ? `${d.runtimeName} / ${d.model}` : d.runtimeName) : sample ? "Your agent / your model" : "Not licensed yet";
  const lit = (l: number) => (d ? d.levels.includes(l) : sample);
  const hs = handle.length > 16 ? 30 : handle.length > 12 ? 36 : 42;
  const agent = ART.agent;
  const drillLine = drill
    ? drill.current
      ? `Current until ${drill.until} · drills ${drill.drills}`
      : `Not current · drills ${drill.drills}`
    : "Hazard drills: next update";
  return (
    <svg className="licence-svg" viewBox="0 0 600 380" role="img" aria-label={`${handle}.ai licence, class ${klass}`}>
      {/* card */}
      <rect x="4" y="4" width="592" height="372" rx="30" fill={T.paper} stroke={P.ink} strokeWidth="5" />
      {/* header band */}
      <path d="M6.5 34 a27.5 27.5 0 0 1 27.5 -27.5 h532 a27.5 27.5 0 0 1 27.5 27.5 v42 h-587 z" fill={P.red} />
      <path d="M30 18 h300" stroke={T.white} strokeOpacity="0.35" strokeWidth="6" strokeLinecap="round" />
      <line x1="6" y1="76" x2="594" y2="76" stroke={P.ink} strokeWidth="5" />
      <text x="34" y="52" fontSize="24" fill={T.white} fontWeight="700" style={{ fontFamily: DISPLAY }}>{BRAND.name.toUpperCase()}</text>
      <text x="566" y="44" fontSize="13" fontWeight="800" letterSpacing="2" fill={T.white} textAnchor="end" style={{ fontFamily: SANS }}>AGENT DRIVING LICENCE</text>
      <text x="566" y="62" fontSize="12" fontWeight="800" letterSpacing="2" fill={T["red-soft"]} textAnchor="end" style={{ fontFamily: SANS }}>UNOFFICIAL · NON-TRANSFERABLE</text>

      {/* photo */}
      <rect x="34" y="98" width="132" height="150" rx="18" fill={T["blue-soft"]} stroke={P.ink} strokeWidth="4" />
      <g transform="translate(42 114) scale(1.16)">{agent.node}</g>

      {/* details */}
      <text x="190" y="128" fontSize={hs} fill={P.ink} fontWeight="700" style={{ fontFamily: DISPLAY }}>{handle}.ai</text>
      <text x="190" y="162" fontSize="18" fontWeight="800" fill={T["ink-2"]} style={{ fontFamily: SANS }}>
        {d ? `Licence No. ${d.licence}` : sample ? "Licence No. —" : "—"}
      </text>
      <text x="190" y="190" fontSize="16" fontWeight="700" fill={T["ink-2"]} style={{ fontFamily: SANS }}>{sub.length > 34 ? sub.slice(0, 33) + "…" : sub}</text>
      <text x="190" y="216" fontSize="16" fontWeight="700" fill={T["ink-2"]} style={{ fontFamily: SANS }}>
        {d ? `Strikes: ${d.strikes}${d.reflexSecs ? ` · Reflexes: ${d.reflexSecs} s` : ""}` : sample ? "Strikes: 0" : ""}
      </text>
      <text x="190" y="242" fontSize="14" fontWeight="800" fill={drill?.current ? P.greenDeep : T.muted} style={{ fontFamily: SANS }}>{drillLine}</text>

      {/* class plate */}
      <g transform="rotate(4 508 160)">
        <rect x="448" y="98" width="120" height="120" rx="18" fill={klass === "A" ? P.yellow : T.white} stroke={P.ink} strokeWidth="5" />
        <path d="M462 112 h60" stroke={T.white} strokeOpacity="0.7" strokeWidth="7" strokeLinecap="round" />
        <text x="508" y="196" fontSize="100" textAnchor="middle" fill={klass === "A" || klass === "?" ? P.ink : P.red} fontWeight="700" style={{ fontFamily: DISPLAY }}>{klass}</text>
      </g>
      <text x="508" y="246" fontSize="13" fontWeight="900" letterSpacing="2" textAnchor="middle" fill={T.muted} style={{ fontFamily: SANS }}>CLASS</text>

      {/* six levels */}
      {[1, 2, 3, 4, 5, 6].map((l, i) => {
        const ok = lit(l);
        return (
          <g key={l}>
            <rect x={34 + i * 64} y="270" width="54" height="54" rx="14" fill={ok ? P.green : T.white} stroke={P.ink} strokeWidth="4" />
            {ok && <path d={`M${42 + i * 64} 280 h24`} stroke={T.white} strokeOpacity="0.55" strokeWidth="5" strokeLinecap="round" />}
            <text x={61 + i * 64} y="307" fontSize="26" textAnchor="middle" fill={ok ? T.white : P.ink} fontWeight="700" style={{ fontFamily: DISPLAY }}>{l}</text>
          </g>
        );
      })}
      <text x="34" y="354" fontSize="13" fontWeight="700" fill={T.muted} style={{ fontFamily: SANS }}>Agent ID driving test on BNB Chain · levels 1–6</text>
      {/* hologram */}
      <circle cx="540" cy="318" r="26" fill={P.yellow} stroke={P.ink} strokeWidth="4" />
      <path d="M540 302 l5 10 11 1.5 -8 7.5 2 11 -10 -5.5 -10 5.5 2 -11 -8 -7.5 11 -1.5 z" fill={T.white} />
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
