import type { CSSProperties, ReactNode } from "react";

/**
 * Line glyphs (v3). Replaces the v2 cartoon sticker set: same names, so every page keeps working, but each one is a
 * 1.6px line icon on a 24 grid, drawn in the accent colour inside a soft glass tile (CSS .stk). No brand text.
 */
export const STICKER_NAMES = [
  "car", "doctor", "trafficLight", "cone", "wheel", "warning", "sign", "flag", "licence", "speedo", "seatbelt",
  "lplate", "trophy", "key", "mirror", "stopwatch", "pen", "convoy", "agent", "check", "cross", "shield", "calendar",
  "star", "wallet", "phone", "toggle", "fuel", "clipboard",
] as const;
export type StickerName = (typeof STICKER_NAMES)[number];

const G: Record<StickerName, ReactNode> = {
  car: (
    <>
      <path d="M3.5 15.5v-3l2-4.5A2 2 0 0 1 7.3 7h9.4a2 2 0 0 1 1.8 1l2 4.5v3a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1Z" />
      <path d="M3.5 12.5h17" />
      <circle cx="7.5" cy="16.5" r="1.8" />
      <circle cx="16.5" cy="16.5" r="1.8" />
    </>
  ),
  doctor: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2.4" />
      <path d="M12 14.4V21M9.7 11.3 3.4 9.6M14.3 11.3l6.3-1.7" />
    </>
  ),
  trafficLight: (
    <>
      <rect x="8" y="2.5" width="8" height="19" rx="4" />
      <circle cx="12" cy="7" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="12" cy="17" r="1.6" />
    </>
  ),
  cone: <path d="M10.5 3.5h3L18 19H6l4.5-15.5ZM8.4 11h7.2M7.3 15h9.4M4 19.5h16" />,
  wheel: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2.4" />
      <path d="M12 14.4V21M9.7 11.3 3.4 9.6M14.3 11.3l6.3-1.7" />
    </>
  ),
  warning: <path d="M10.3 4.2 2.8 17.5A2 2 0 0 0 4.5 20.5h15a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0ZM12 9.5v4M12 17h.01" />,
  sign: <path d="M8.3 3h7.4L21 8.3v7.4L15.7 21H8.3L3 15.7V8.3L8.3 3ZM8 12h8" />,
  flag: <path d="M5 21V4M5 4h12l-2.5 4L17 12H5" />,
  licence: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <circle cx="8.5" cy="11" r="2" />
      <path d="M5.5 16c.6-1.5 1.7-2.2 3-2.2s2.4.7 3 2.2M14 10h4.5M14 13.5h3" />
    </>
  ),
  speedo: (
    <>
      <path d="M3.5 17a9 9 0 1 1 17 0" />
      <path d="m12 14 4-5M7 13.5h.01M8.5 9h.01M12 7.5h.01M17 13.5h.01" />
      <circle cx="12" cy="14" r="1.2" />
    </>
  ),
  seatbelt: <path d="M7 3l10 18M9 3h6M6 13l4-1.5M14 15l4 1" />,
  lplate: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <path d="M9.5 8v8h5" />
    </>
  ),
  trophy: <path d="M8 4h8v5a4 4 0 0 1-8 0V4ZM8 6H5a2.5 2.5 0 0 0 3 3.5M16 6h3a2.5 2.5 0 0 1-3 3.5M12 13v4M8.5 20.5h7M9.5 17h5v3.5h-5z" />,
  key: (
    <>
      <circle cx="8" cy="12" r="4" />
      <path d="M12 12h9M18 12v3M15.5 12v2.5" />
    </>
  ),
  mirror: (
    <>
      <rect x="3" y="6" width="18" height="10" rx="5" />
      <path d="M12 16v3.5M9 19.5h6M7.5 11.5l2.5-2.5M10 12.5l3.5-3.5" />
    </>
  ),
  stopwatch: (
    <>
      <circle cx="12" cy="13.5" r="7.5" />
      <path d="M12 13.5V9.5M10 2.5h4M12 2.5V6M18.5 6.5 20 5" />
    </>
  ),
  pen: <path d="M14.5 4.5 19.5 9.5 9 20H4v-5L14.5 4.5ZM12.5 6.5l5 5M4 20l3.5-1" />,
  convoy: (
    <>
      <path d="M2 14.5v-2l1.3-3a1.4 1.4 0 0 1 1.3-.9h4.8a1.4 1.4 0 0 1 1.3.9l1.3 3v2a.6.6 0 0 1-.6.6H2.6a.6.6 0 0 1-.6-.6Z" />
      <path d="M12 9.5v-1l1.3-3a1.4 1.4 0 0 1 1.3-.9h4.8a1.4 1.4 0 0 1 1.3.9l1.3 3v2a.6.6 0 0 1-.6.6H15" />
      <circle cx="4.8" cy="15.5" r="1.3" />
      <circle cx="9.2" cy="15.5" r="1.3" />
      <path d="M4 19.5h16" strokeDasharray="2.5 2.5" />
    </>
  ),
  agent: (
    <>
      <rect x="4.5" y="7" width="15" height="12" rx="3.5" />
      <path d="M12 7V4M9.5 4h5" />
      <circle cx="9.5" cy="12.5" r="1.2" />
      <circle cx="14.5" cy="12.5" r="1.2" />
      <path d="M10 16h4M4.5 12H3M21 12h-1.5" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.3 2.8 2.8L16.2 9.5" />
    </>
  ),
  cross: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m9 9 6 6M15 9l-6 6" />
    </>
  ),
  shield: <path d="M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6L12 3ZM8.8 12l2.2 2.2 4.2-4.4" />,
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </>
  ),
  star: <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8L12 3.5Z" />,
  wallet: (
    <>
      <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3" />
      <rect x="4" y="8" width="16.5" height="11" rx="2.5" />
      <path d="M16.5 13.5h.01" />
    </>
  ),
  phone: (
    <>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
      <path d="M10.5 18.5h3" />
    </>
  ),
  toggle: (
    <>
      <rect x="2.5" y="7" width="19" height="10" rx="5" />
      <circle cx="16.5" cy="12" r="2.8" />
    </>
  ),
  fuel: <path d="M5 20.5V5a1.5 1.5 0 0 1 1.5-1.5h6A1.5 1.5 0 0 1 14 5v15.5M3.5 20.5h12M5 10h9M14 8.5l3 2v6.5a1.5 1.5 0 0 0 3 0V8l-3-3" />,
  clipboard: (
    <>
      <rect x="5" y="4.5" width="14" height="17" rx="2.5" />
      <path d="M9 4.5V3h6v1.5M8.5 10h7M8.5 13.5h7M8.5 17h4" />
    </>
  ),
};

const svg = (name: StickerName, px: number, color: string, stroke = 1.6) => (
  <svg viewBox="0 0 24 24" width={px} height={px} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" focusable="false" aria-hidden>
    {G[name]}
  </svg>
);

/**
 * A glyph in a glass tile. `size` is the tile size (capped at 56: the old sticker sizes were illustrations).
 * `tilt` is accepted for compatibility and ignored. Pass `label` when the glyph carries meaning on its own.
 */
export function Sticker({
  name,
  size = 48,
  className = "",
  label,
  style,
}: {
  name: StickerName;
  size?: number;
  tilt?: number;
  className?: string;
  label?: string;
  style?: CSSProperties;
}) {
  const s = Math.min(size, 56);
  return (
    <span
      className={`stk stk-${name}${className ? ` ${className}` : ""}`}
      style={{ width: s, height: s, ...style }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {svg(name, Math.round(s * 0.52), "currentColor", s < 32 ? 2 : 1.6)}
    </span>
  );
}

/** Bare line glyph with literal colours, for next/og ImageResponse (no classes, no CSS variables). */
export function StickerSvg({ name, size = 96, color = "#F0B90B", stroke = 1.6 }: { name: StickerName; size?: number; color?: string; stroke?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
      {G[name]}
    </svg>
  );
}

/**
 * The Dr. Agent emblem: a steering wheel ring with a "Dr" monogram, in the accent colour. Used for the brand mark,
 * favicon and OG images. Literal colours so it renders in next/og too.
 */
export function Emblem({ size = 32, bg = "#F0B90B", fg = "#0B0E11" }: { size?: number; bg?: string; fg?: string }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} xmlns="http://www.w3.org/2000/svg" aria-hidden focusable="false">
      <rect width="48" height="48" rx="13" fill={bg} />
      <circle cx="24" cy="24" r="15.5" fill="none" stroke={fg} strokeWidth="3" />
      <path d="M8.8 21.5h8.4M30.8 21.5h8.4M24 30v9" stroke={fg} strokeWidth="3" strokeLinecap="round" />
      <circle cx="24" cy="24" r="6.2" fill={fg} />
      <path d="M21.2 21.3v5.4h1.5a2.7 2.7 0 0 0 0-5.4h-1.5Z" fill={bg} />
      <path d="M25.6 26.7v-3.2c0-.9.6-1.5 1.6-1.5" stroke={bg} strokeWidth="1.3" fill="none" strokeLinecap="round" />
    </svg>
  );
}
