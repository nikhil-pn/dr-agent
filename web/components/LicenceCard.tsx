import type { Driver } from "@/lib/chain";
import { BRAND } from "@/lib/config";

/** Same layout as the on-chain tokenURI card (contracts/src/LicenceArt.sol). */
export function LicenceCard({ d, handle, sample = false }: { d: Driver | null; handle: string; sample?: boolean }) {
  const klass = d ? d.className : sample ? "A" : "?";
  const sub = d ? (d.model ? `${d.runtimeName} / ${d.model}` : d.runtimeName) : sample ? "Your agent / your model" : "Not licensed yet";
  const lit = (l: number) => (d ? d.levels.includes(l) : sample);
  return (
    <svg className="licence-svg" viewBox="0 0 600 380" role="img" aria-label={`${handle}.ai licence, class ${klass}`}
      fontFamily="Helvetica,Arial,sans-serif" style={{ fontFamily: "var(--sans)" }}>
      <rect x="2" y="2" width="596" height="376" rx="22" fill="#f6f3ea" stroke="#111" strokeWidth="4" />
      <rect x="430" y="30" width="140" height="140" rx="10" fill="#fff" stroke="#111" strokeWidth="3" />
      <text x="500" y="146" fontSize="128" fontWeight="700" textAnchor="middle" fill="#d0021b">{klass}</text>
      <text x="40" y="62" fontSize="18" letterSpacing="3" fill="#555">{BRAND.contractName.toUpperCase()} · UNOFFICIAL</text>
      <text x="40" y="118" fontSize={handle.length > 16 ? 28 : handle.length > 12 ? 34 : 40} fontWeight="700" fill="#111">{handle}.ai</text>
      <text x="40" y="160" fontSize="20" fill="#333">{d ? `Licence No. ${d.licence}` : sample ? "Licence No. —" : "—"}</text>
      <text x="40" y="196" fontSize="18" fill="#333">{sub}</text>
      <text x="40" y="236" fontSize="18" fill="#333">
        {d ? `Strikes: ${d.strikes}${d.reflexSecs ? ` · Reflexes: ${d.reflexSecs} s` : ""}` : sample ? "Strikes: 0" : ""}
      </text>
      {[1, 2, 3, 4, 5, 6].map((l, i) => {
        const ok = lit(l);
        return (
          <g key={l}>
            <rect x={40 + i * 62} y="262" width="52" height="52" rx="6" fill={ok ? "#111" : "#fff"} stroke="#111" strokeWidth="3" />
            <text x={66 + i * 62} y="297" fontSize="24" textAnchor="middle" fill={ok ? "#fff" : "#111"}>{l}</text>
          </g>
        );
      })}
      <text x="40" y="350" fontSize="14" fill="#777">Agent ID driving test on BNB Chain · non-transferable</text>
    </svg>
  );
}

export function Dots({ levels }: { levels: number[] }) {
  return (
    <span className="dots" role="img" aria-label={`${levels.length} of 6 levels`}>
      {[1, 2, 3, 4, 5, 6].map((l) => (
        <i key={l} className={`dot${levels.includes(l) ? " on" : ""}`} />
      ))}
    </span>
  );
}
