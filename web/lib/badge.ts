import { THEME } from "./theme";

/**
 * Shields-style two-part SVG badges (/badge/<name>.svg, /badge/stats.svg) and the colours the embed widget uses.
 * Colours come from THEME so a palette switch carries over. Text width is estimated from Verdana 11px metrics and
 * pinned with textLength, so the text always fills its box exactly whatever font the viewer has.
 */

type Tone = { bg: string; fg: string };

export const TONES = {
  label: { bg: THEME.red, fg: THEME["on-red"] },
  current: { bg: THEME["green-deep"], fg: THEME.white },
  expired: { bg: THEME.yellow, fg: THEME.ink },
  none: { bg: THEME.muted, fg: THEME.white },
  info: { bg: THEME.asphalt, fg: THEME["on-dark"] },
} satisfies Record<string, Tone>;

// Approximate advance widths (px) of Verdana at 11px.
const NARROW = new Set([..."ijl.,:;|!'`·()[] "]);
const MID = new Set([..."frtI"]);
const WIDE = new Set([..."mwMW@%"]);
function textWidth(s: string) {
  let w = 0;
  for (const ch of s) {
    if (NARROW.has(ch)) w += ch === " " ? 3.9 : 3.6;
    else if (MID.has(ch)) w += 4.6;
    else if (WIDE.has(ch)) w += 10.4;
    else if (/[A-Z]/.test(ch)) w += 7.6;
    else if (/[0-9]/.test(ch)) w += 7;
    else w += 6.7;
  }
  return Math.ceil(w);
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function badgeSvg(label: string, value: string, tone: Tone, labelTone: Tone = TONES.label) {
  const pad = 6;
  const lw = textWidth(label) + pad * 2;
  const vw = textWidth(value) + pad * 2;
  const w = lw + vw;
  const title = esc(`${label}: ${value}`);
  const text = (x: number, s: string, t: Tone, tw: number) =>
    `<text x="${x * 10}" y="140" transform="scale(.1)" fill="${t.fg}" textLength="${tw * 10}">${esc(s)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="20" role="img" aria-label="${title}"><title>${title}</title><linearGradient id="s" x2="0" y2="100%"><stop offset="0" stop-color="#bbb" stop-opacity=".1"/><stop offset="1" stop-opacity=".1"/></linearGradient><clipPath id="r"><rect width="${w}" height="20" rx="3" fill="#fff"/></clipPath><g clip-path="url(#r)"><rect width="${lw}" height="20" fill="${labelTone.bg}"/><rect x="${lw}" width="${vw}" height="20" fill="${tone.bg}"/><rect width="${w}" height="20" fill="url(#s)"/></g><g text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" text-rendering="geometricPrecision" font-size="110">${text(lw / 2, label, labelTone, lw - pad * 2)}${text(lw + vw / 2, value, tone, vw - pad * 2)}</g></svg>`;
}

export const SVG_HEADERS = (seconds: number) => ({
  "content-type": "image/svg+xml; charset=utf-8",
  "access-control-allow-origin": "*",
  "cache-control": `public, max-age=${seconds}, s-maxage=${seconds}, stale-while-revalidate=${seconds * 5}`,
  "x-content-type-options": "nosniff",
});
