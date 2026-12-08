import type { ReactNode } from "react";
import { P } from "./palette";

export const STICKER_NAMES = [
  "car", "doctor", "trafficLight", "cone", "wheel", "warning", "sign", "flag", "licence", "speedo", "seatbelt",
  "lplate", "trophy", "key", "mirror", "stopwatch", "pen", "convoy", "agent", "check", "cross", "shield", "calendar",
  "star", "wallet", "phone", "toggle", "fuel", "clipboard",
] as const;
export type StickerName = (typeof STICKER_NAMES)[number];
export type Art = { w?: number; h?: number; node: ReactNode };

/** White die-cut edge + ink outline around the union of the silhouette shapes. */
export const cut = (sil: ReactNode) => (
  <>
    <g fill={P.white} stroke={P.white} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round">{sil}</g>
    <g fill={P.ink} stroke={P.ink} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">{sil}</g>
  </>
);

// Placeholder art (replaced by the real stickers).
const ph = (c: string): Art => ({ node: <>{cut(<circle cx="50" cy="50" r="38" />)}<circle cx="50" cy="50" r="38" fill={c} /></> });

export const ART: Record<StickerName, Art> = Object.fromEntries(
  STICKER_NAMES.map((n, i) => [n, ph([P.red, P.yellow, P.blue, P.green][i % 4])]),
) as Record<StickerName, Art>;
