import type { ReactNode } from "react";
import { P } from "./palette";

export const STICKER_NAMES = [
  "car", "doctor", "trafficLight", "cone", "wheel", "warning", "sign", "flag", "licence", "speedo", "seatbelt",
  "lplate", "trophy", "key", "mirror", "stopwatch", "pen", "convoy", "agent", "check", "cross", "shield", "calendar",
  "star", "wallet", "phone", "toggle", "fuel", "clipboard", "emblem", "passed",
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

/*
 * Original art. Every sticker follows the same recipe:
 * 1. cut(silhouette) — white die-cut edge + ink outline
 * 2. flat fills from the palette, 3. a darker shade at the bottom / right,
 * 4. gloss (white, semi-opaque) at the top-left, 5. ink details.
 * No gradients, ids or text, so the same JSX renders in next/og too.
 */

const R = (n: number) => Math.round(n * 100) / 100;

/** Glossy highlight streak. */
const gl = (d: string, w = 4, o = 0.75) => (
  <path d={d} fill="none" stroke={P.white} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
);
/** Glossy highlight dot. */
const gd = (cx: number, cy: number, r = 2.2, o = 0.85) => <circle cx={cx} cy={cy} r={r} fill={P.white} opacity={o} />;
/** Ink detail line. */
const ink = (d: string, w = 3) => (
  <path d={d} fill="none" stroke={P.ink} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
);
/** Outlined tick (ink under, colour on top). */
const tick = (d: string, color: string = P.white, w = 8) => (
  <>
    <path d={d} fill="none" stroke={P.ink} strokeWidth={w + 5} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  </>
);

/** Round glossy badge with a bottom shade crescent. */
const badge = (main: string, deep: string, mark: ReactNode): Art => ({
  node: (
    <>
      {cut(<circle cx="50" cy="50" r="38" />)}
      <circle cx="50" cy="50" r="38" fill={deep} />
      <circle cx="50" cy="47" r="35" fill={main} />
      {gl("M 24 38 A 28 28 0 0 1 40 20", 5, 0.7)}
      {gd(47, 18, 2.6)}
      {mark}
    </>
  ),
});

// ---------- car ----------

const CAR_BODY =
  "M 18 64 C 12 64 12 58 12 54 L 12 46 C 12 40 16 38 22 38 L 40 36 C 46 22 56 16 70 16 C 82 16 90 22 98 32 L 118 38 C 126 40 130 46 130 52 L 130 58 C 130 62 128 64 124 64 Z";

const carWheel = (cx: number, cy: number) => (
  <g className="wheel">
    <circle cx={cx} cy={cy} r="15" fill={P.ink} />
    <circle cx={cx} cy={cy} r="12" fill={P.asphalt} />
    <circle cx={cx} cy={cy} r="7" fill={P.grey} />
    <path
      d={`M ${cx} ${cy - 6.5} L ${cx} ${cy + 6.5} M ${cx - 5.6} ${cy - 3.25} L ${cx + 5.6} ${cy + 3.25} M ${cx - 5.6} ${cy + 3.25} L ${cx + 5.6} ${cy - 3.25}`}
      stroke={P.greyDeep}
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx={cx} cy={cy} r="2.6" fill={P.ink} />
    <path d={`M ${cx - 9} ${cy - 5} A 10.5 10.5 0 0 1 ${cx - 3} ${cy - 10}`} fill="none" stroke={P.white} strokeWidth="2.2" strokeLinecap="round" opacity="0.45" />
  </g>
);

const car: Art = {
  w: 140,
  h: 90,
  node: (
    <>
      {cut(
        <>
          <rect x="11" y="29" width="20" height="6" rx="3" />
          <rect x="18" y="33" width="5" height="7" />
          <path d={CAR_BODY} />
          <circle cx="36" cy="64" r="15" />
          <circle cx="104" cy="64" r="15" />
        </>,
      )}
      {/* spoiler */}
      <rect x="11" y="29" width="20" height="6" rx="3" fill={P.red} />
      <rect x="18.5" y="35" width="4" height="4" fill={P.ink} />
      {/* body + underside shade */}
      <path d={CAR_BODY} fill={P.red} />
      <path d="M 12 52 L 130 52 L 130 58 C 130 62 128 64 124 64 L 18 64 C 12 64 12 58 12 54 Z" fill={P.redDeep} />
      {/* wheel arches */}
      <path d="M 18 64 A 18 18 0 0 1 54 64 Z" fill={P.ink} />
      <path d="M 86 64 A 18 18 0 0 1 122 64 Z" fill={P.ink} />
      {/* racing stripe */}
      <path d="M 16 47 L 126 47" stroke={P.white} strokeWidth="4.5" strokeLinecap="round" />
      {/* window */}
      <path d="M 47 37 C 52 26 59 22 69 22 C 79 22 86 27 92 35 L 90 37 Z" fill={P.blue} stroke={P.ink} strokeWidth="3" strokeLinejoin="round" />
      <rect x="67.5" y="21" width="5" height="17" fill={P.red} />
      <path d="M 67.5 22 L 67.5 37 M 72.5 22 L 72.5 37" stroke={P.ink} strokeWidth="2" />
      {gl("M 52 34 C 55 28 59 25 64 24", 3, 0.85)}
      {gl("M 77 25 C 81 27 84 29 86 32", 2.2, 0.6)}
      {/* door roundel with a lightning bolt */}
      <circle cx="69" cy="49" r="8.5" fill={P.white} stroke={P.ink} strokeWidth="2.5" />
      <path d="M 71 42.5 L 65.5 50 L 69.5 50 L 67 55.5 L 73 47.5 L 69 47.5 Z" fill={P.yellow} stroke={P.ink} strokeWidth="1.6" strokeLinejoin="round" />
      {/* lights */}
      <ellipse cx="124.5" cy="46" rx="4" ry="3.6" fill={P.yellow} stroke={P.ink} strokeWidth="2.5" />
      {gd(123.5, 45, 1.2)}
      <circle cx="16" cy="44" r="3" fill={P.redLight} stroke={P.ink} strokeWidth="2.2" />
      {/* door seam + mirror */}
      {ink("M 57 39 C 56 45 56 52 57 58", 2.2)}
      <path d="M 92 37 L 97 37 C 99 37 99 41 97 41 L 93 41 Z" fill={P.red} stroke={P.ink} strokeWidth="2" strokeLinejoin="round" />
      {/* body gloss */}
      {gl("M 19 43 L 36 41", 3.5, 0.75)}
      {gl("M 101 38 L 117 42", 3.5, 0.75)}
      {gd(42, 41, 1.6)}
      {/* wheels */}
      {carWheel(36, 64)}
      {carWheel(104, 64)}
    </>
  ),
};

// ---------- doctor (Dr. Agent, the examiner) ----------

const doctor: Art = {
  node: (
    <>
      {cut(
        <>
          <path d="M 14 92 C 14 76 26 67 50 67 C 74 67 86 76 86 92 Z" />
          <circle cx="30.5" cy="52" r="5.5" />
          <circle cx="69.5" cy="52" r="5.5" />
          <circle cx="50" cy="50" r="20" />
          <path d="M 24 33 C 20 22 31 11 50 11 C 69 11 81 20 76 33 Z" />
          <path d="M 29 34 C 38 42 62 42 71 34 Z" />
          <rect x="53" y="62" width="29" height="29" rx="3.5" />
          <rect x="61.5" y="58" width="12" height="7" rx="2" />
        </>,
      )}
      {/* coat */}
      <path d="M 14 92 C 14 76 26 67 50 67 C 74 67 86 76 86 92 Z" fill={P.white} />
      <path d="M 14 92 C 14 81 18 75 25 71 C 24 79 25 86 28 92 Z" fill={P.grey} />
      <path d="M 86 92 C 86 81 82 75 75 71 C 76 79 75 86 72 92 Z" fill={P.grey} />
      {ink("M 31 77 L 34 92", 2.2)}
      {/* collar + red tie */}
      <path d="M 41 67 L 50 73 L 46.5 81 L 37.5 71 Z" fill={P.white} stroke={P.ink} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M 59 67 L 50 73 L 53.5 81 L 62.5 71 Z" fill={P.white} stroke={P.ink} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M 47 71.5 L 53 71.5 L 54.5 76 L 50 89 L 45.5 76 Z" fill={P.red} stroke={P.ink} strokeWidth="2.2" strokeLinejoin="round" />
      {/* ears + face */}
      <circle cx="30.5" cy="52" r="5.5" fill={P.skin} />
      <circle cx="69.5" cy="52" r="5.5" fill={P.skin} />
      <path d="M 29.5 50 C 30.5 51 30.5 53 29.5 54" fill="none" stroke={P.skinDeep} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 70.5 50 C 69.5 51 69.5 53 70.5 54" fill="none" stroke={P.skinDeep} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="50" cy="50" r="20" fill={P.skin} />
      <path d="M 32 58 C 36 66 43 70 50 70 C 57 70 64 66 68 58 C 63 64 57 66.5 50 66.5 C 43 66.5 37 64 32 58 Z" fill={P.skinDeep} />
      {/* grey sideburns */}
      <path d="M 30.5 40 C 29.5 44 30 47 31.5 49 L 35 42 Z" fill={P.greyDeep} />
      <path d="M 69.5 40 C 70.5 44 70 47 68.5 49 L 65 42 Z" fill={P.greyDeep} />
      {/* cheeks */}
      <ellipse cx="36" cy="59" rx="4" ry="2.5" fill={P.redLight} opacity="0.6" />
      <ellipse cx="64" cy="59" rx="4" ry="2.5" fill={P.redLight} opacity="0.6" />
      {/* eyebrows, glasses, eyes */}
      {ink("M 37.5 43.5 C 40 42.3 43 42.3 45.5 43.4", 2.2)}
      {ink("M 54.5 43.4 C 57 42.3 60 42.3 62.5 43.5", 2.2)}
      <circle cx="42" cy="51" r="6" fill={P.white} opacity="0.6" />
      <circle cx="58" cy="51" r="6" fill={P.white} opacity="0.6" />
      <ellipse cx="42" cy="51.5" rx="2.3" ry="2.8" fill={P.ink} />
      <ellipse cx="58" cy="51.5" rx="2.3" ry="2.8" fill={P.ink} />
      {gd(42.9, 50.3, 0.9, 1)}
      {gd(58.9, 50.3, 0.9, 1)}
      <circle cx="42" cy="51" r="6" fill="none" stroke={P.ink} strokeWidth="2.4" />
      <circle cx="58" cy="51" r="6" fill="none" stroke={P.ink} strokeWidth="2.4" />
      {ink("M 48 50.5 C 49.3 49.6 50.7 49.6 52 50.5", 2.2)}
      {/* smile */}
      <path d="M 44 59.5 C 46.5 64 53.5 64 56 59.5 Z" fill={P.ink} />
      <path d="M 46.6 62.2 C 48.5 63.4 51.5 63.4 53.4 62.2" fill="none" stroke={P.redLight} strokeWidth="1.6" strokeLinecap="round" />
      {/* driving cap: red crown, white band, ink visor */}
      <path d="M 24 33 C 20 22 31 11 50 11 C 69 11 81 20 76 33 Z" fill={P.red} />
      <path d="M 24 33 C 23 30 23 28 24 26 C 37 29 63 29 76 26 C 77 28 77 30 76 33 Z" fill={P.redDeep} />
      <rect x="26" y="29" width="48" height="5" rx="2" fill={P.white} stroke={P.ink} strokeWidth="2" />
      <path d="M 29 34 C 38 42 62 42 71 34 Z" fill={P.ink} />
      {gl("M 34 38 C 40 39.6 46 40 51 39.8", 1.6, 0.35)}
      <circle cx="50" cy="13" r="2.6" fill={P.redDeep} stroke={P.ink} strokeWidth="1.6" />
      {gl("M 30 24 C 33 19 38 16 44 15", 3.5, 0.8)}
      {gd(53, 16.5, 1.6)}
      {gd(39.5, 45.5, 1.2, 0.45)}
      {/* clipboard held in front */}
      <rect x="53" y="62" width="29" height="29" rx="3.5" fill={P.yellowDeep} />
      <rect x="57" y="67" width="21" height="21" rx="1.5" fill={P.cream} />
      <rect x="61.5" y="58" width="12" height="7" rx="2" fill={P.grey} stroke={P.ink} strokeWidth="2" />
      <path d="M 60 82 L 74 82 M 60 85.3 L 70 85.3" stroke={P.greyDeep} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 60 72.5 L 64.5 77 L 73.5 68.5" fill="none" stroke={P.red} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      {/* hand gripping the board */}
      <rect x="49" y="74" width="10" height="12" rx="5" fill={P.skin} stroke={P.ink} strokeWidth="2.2" />
      {ink("M 52 78.5 L 58 78.5 M 52 82 L 58 82", 1.6)}
    </>
  ),
};

// ---------- agent (robot head) ----------

const agent: Art = {
  node: (
    <>
      {cut(
        <>
          <line x1="50" y1="28" x2="50" y2="17" />
          <circle cx="50" cy="14.5" r="5.5" />
          <rect x="10" y="45" width="11" height="20" rx="4" />
          <rect x="79" y="45" width="11" height="20" rx="4" />
          <rect x="17" y="27" width="66" height="57" rx="19" />
        </>,
      )}
      <circle cx="50" cy="14.5" r="5.5" fill={P.red} />
      {gd(48.3, 12.8, 1.5)}
      <rect x="10" y="45" width="11" height="20" rx="4" fill={P.red} />
      <rect x="79" y="45" width="11" height="20" rx="4" fill={P.redDeep} />
      <rect x="17" y="27" width="66" height="57" rx="19" fill={P.grey} />
      <rect x="17" y="27" width="66" height="53" rx="19" fill={P.white} />
      <rect x="25" y="39" width="50" height="31" rx="12" fill={P.asphalt} stroke={P.ink} strokeWidth="2.5" />
      <ellipse cx="39.5" cy="52" rx="5" ry="6.5" fill={P.blue} />
      <ellipse cx="60.5" cy="52" rx="5" ry="6.5" fill={P.blue} />
      {gd(41, 49.5, 1.6)}
      {gd(62, 49.5, 1.6)}
      <path d="M 43.5 61 C 46.5 64.5 53.5 64.5 56.5 61" fill="none" stroke={P.blue} strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="29" cy="76" rx="4" ry="2.4" fill={P.redLight} opacity="0.5" />
      <ellipse cx="71" cy="76" rx="4" ry="2.4" fill={P.redLight} opacity="0.5" />
      {gl("M 26 37 C 28 33 32 31 37 31", 3.5, 0.9)}
      {gl("M 30 43 L 36 41", 2.5, 0.35)}
    </>
  ),
};

// ---------- traffic light ----------

const lamp = (cls: string, cy: number, color: string) => (
  <>
    <circle cx="50" cy={cy} r="10" fill={P.ink} />
    <g className={`lamp ${cls}`}>
      <circle cx="50" cy={cy} r="8" fill={color} />
      <circle cx="47" cy={cy - 3} r="2.4" fill={P.white} opacity="0.9" />
    </g>
    {ink(`M 38.5 ${cy - 7} C 43 ${cy - 13} 57 ${cy - 13} 61.5 ${cy - 7}`, 3)}
  </>
);

const trafficLight: Art = {
  node: (
    <>
      {cut(
        <>
          <rect x="43" y="78" width="14" height="14" rx="2" />
          <rect x="21" y="15" width="58" height="62" rx="9" />
          <rect x="30" y="9" width="40" height="73" rx="13" />
        </>,
      )}
      <rect x="43" y="78" width="14" height="14" rx="2" fill={P.greyDeep} />
      <rect x="21" y="15" width="58" height="62" rx="9" fill={P.yellow} />
      <path d="M 21 60 L 79 60 L 79 68 C 79 73 75 77 70 77 L 30 77 C 25 77 21 73 21 68 Z" fill={P.yellowDeep} />
      <rect x="30" y="9" width="40" height="73" rx="13" fill={P.asphalt} stroke={P.ink} strokeWidth="2.5" />
      {lamp("lamp-r", 26, P.red)}
      {lamp("lamp-a", 46, P.yellow)}
      {lamp("lamp-g", 66, P.green)}
      {gl("M 34.5 22 L 34.5 40", 2.6, 0.45)}
      {gl("M 25 22 L 25 34", 2.6, 0.75)}
    </>
  ),
};

// ---------- cone ----------

const CONE = "M 50 10 C 54 10 56 13 57 16 L 72 74 L 28 74 L 43 16 C 44 13 46 10 50 10 Z";

const cone: Art = {
  node: (
    <>
      {cut(
        <>
          <path d={CONE} />
          <rect x="15" y="72" width="70" height="14" rx="5" />
        </>,
      )}
      <rect x="15" y="72" width="70" height="14" rx="5" fill={P.red} />
      <rect x="15" y="80" width="70" height="6" rx="3" fill={P.redDeep} />
      <path d={CONE} fill={P.red} />
      <path d="M 53 11 C 55 12 56.3 14 57 16 L 72 74 L 61 74 Z" fill={P.redDeep} />
      <polygon points="39.4,30 60.6,30 62.7,38 37.3,38" fill={P.white} />
      <polygon points="34.2,50 65.8,50 67.9,58 32.1,58" fill={P.white} />
      <polygon points="56,30 60.6,30 62.7,38 58,38" fill={P.grey} />
      <polygon points="60.5,50 65.8,50 67.9,58 62.5,58" fill={P.grey} />
      {ink("M 28 74 L 72 74", 3)}
      {gl("M 45 19 L 38 46", 4, 0.75)}
      {gd(35.5, 56, 1.8, 0.7)}
      {gl("M 20 76 L 34 76", 3, 0.6)}
    </>
  ),
};

// ---------- steering wheel ----------

const wheel: Art = {
  node: (
    <>
      {cut(<circle cx="50" cy="50" r="40" />)}
      <circle cx="50" cy="50" r="40" fill={P.asphalt} />
      <circle cx="50" cy="50" r="29" fill={P.white} />
      <circle cx="50" cy="50" r="29" fill="none" stroke={P.ink} strokeWidth="3" />
      {/* red grip at twelve o'clock */}
      <path d="M 40.5 17.2 A 34.5 34.5 0 0 1 59.5 17.2" fill="none" stroke={P.red} strokeWidth="11" />
      {ink("M 40.5 12 L 40.5 22.5 M 59.5 12 L 59.5 22.5", 2.4)}
      {/* spokes */}
      <path d="M 20 45 L 38 46 L 38 56 L 20 55 Z" fill={P.asphalt} stroke={P.ink} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M 80 45 L 62 46 L 62 56 L 80 55 Z" fill={P.asphalt} stroke={P.ink} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M 45 60 L 55 60 L 56 80 L 44 80 Z" fill={P.asphalt} stroke={P.ink} strokeWidth="2.6" strokeLinejoin="round" />
      {/* hub */}
      <circle cx="50" cy="51" r="14" fill={P.ink} />
      <circle cx="50" cy="51" r="11.5" fill={P.redDeep} />
      <circle cx="50" cy="49.5" r="10" fill={P.red} />
      {gl("M 44 46 A 7 7 0 0 1 49 42.5", 2.6, 0.85)}
      <circle cx="50" cy="51" r="3" fill={P.white} opacity="0.9" stroke={P.ink} strokeWidth="1.5" />
      {/* rim gloss */}
      {gl("M 17 40 A 34 34 0 0 1 30 22", 3.5, 0.6)}
      {gd(72, 24, 1.8, 0.5)}
    </>
  ),
};

// ---------- warning triangle ----------

const TRI =
  "M 50 12 C 53 12 55 13.5 57 17 L 88 76 C 90 80 88 84 83 84 L 17 84 C 12 84 10 80 12 76 L 43 17 C 45 13.5 47 12 50 12 Z";

const warning: Art = {
  node: (
    <>
      {cut(<path d={TRI} />)}
      <path d={TRI} fill={P.red} />
      <path d="M 12 76 L 88 76 C 90 80 88 84 83 84 L 17 84 C 12 84 10 80 12 76 Z" fill={P.redDeep} />
      <path d="M 50 29 L 74 73 L 26 73 Z" fill={P.white} stroke={P.white} strokeWidth="5" strokeLinejoin="round" />
      <rect x="46.5" y="40" width="7" height="20" rx="3.5" fill={P.ink} />
      <circle cx="50" cy="66.5" r="4" fill={P.ink} />
      {gl("M 44 22 L 31 46", 3.6, 0.75)}
      {gd(27.5, 53, 1.7, 0.7)}
    </>
  ),
};

// ---------- round road sign ----------

const sign: Art = {
  node: (
    <>
      {cut(<circle cx="50" cy="50" r="38" />)}
      <circle cx="50" cy="50" r="38" fill={P.blueDeep} />
      <circle cx="50" cy="47.5" r="35.5" fill={P.blue} />
      <circle cx="50" cy="48" r="29" fill="none" stroke={P.white} strokeWidth="3" opacity="0.9" />
      <path d="M 37 68 L 37 54 C 37 44 43 40 52 40 L 58 40" fill="none" stroke={P.ink} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
      <polygon points="56,27 73,40 56,53" fill={P.ink} stroke={P.ink} strokeWidth="5" strokeLinejoin="round" />
      <path d="M 37 68 L 37 54 C 37 44 43 40 52 40 L 58 40" fill="none" stroke={P.white} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <polygon points="57,30 70,40 57,50" fill={P.white} stroke={P.white} strokeWidth="2" strokeLinejoin="round" />
      {gl("M 22 36 A 28 28 0 0 1 36 19", 4, 0.7)}
    </>
  ),
};

// ---------- checkered flag ----------

/** y of the flag's top edge at x (two cubic segments), sampled once. */
const flagTop = (() => {
  const segs: [number, number][][] = [
    [[24, 18], [40, 12], [52, 24], [68, 18]],
    [[68, 18], [76, 15], [82, 14], [88, 16]],
  ];
  const pts: [number, number][] = [];
  for (const s of segs) {
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const m = 1 - t;
      const x = m * m * m * s[0][0] + 3 * m * m * t * s[1][0] + 3 * m * t * t * s[2][0] + t * t * t * s[3][0];
      const y = m * m * m * s[0][1] + 3 * m * m * t * s[1][1] + 3 * m * t * t * s[2][1] + t * t * t * s[3][1];
      pts.push([x, y]);
    }
  }
  return (x: number) => {
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      if (x >= x0 && x <= x1) return x1 === x0 ? y0 : y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
    }
    return pts[pts.length - 1][1];
  };
})();

const FLAG_H = 38;
const FLAG =
  "M 24 18 C 40 12 52 24 68 18 C 76 15 82 14 88 16 L 88 54 C 82 52 76 53 68 56 C 52 62 40 50 24 56 Z";
const flagCells = (() => {
  const cols = 8;
  const rows = 4;
  const cw = 64 / cols;
  const rh = FLAG_H / rows;
  const out: ReactNode[] = [];
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      if ((i + j) % 2) continue;
      const xa = 24 + i * cw;
      const xb = xa + cw;
      const ya = flagTop(xa);
      const yb = flagTop(xb);
      out.push(
        <polygon
          key={`${i}-${j}`}
          points={`${R(xa)},${R(ya + j * rh)} ${R(xb)},${R(yb + j * rh)} ${R(xb)},${R(yb + (j + 1) * rh)} ${R(xa)},${R(ya + (j + 1) * rh)}`}
          fill={P.ink}
        />,
      );
    }
  }
  return out;
})();

const flag: Art = {
  node: (
    <>
      {cut(
        <>
          <rect x="17" y="16" width="7" height="75" rx="3" />
          <circle cx="20.5" cy="13.5" r="5.5" />
          <path d={FLAG} />
        </>,
      )}
      <rect x="17" y="16" width="7" height="75" rx="3" fill={P.grey} />
      <rect x="21" y="16" width="3" height="75" fill={P.greyDeep} />
      <path d={FLAG} fill={P.white} />
      {flagCells}
      <circle cx="20.5" cy="13.5" r="5.5" fill={P.yellow} />
      {gd(18.8, 11.8, 1.6, 0.95)}
      {gl("M 19 22 L 19 44", 2.2, 0.8)}
      {gl("M 30 21 C 36 18.6 41 18.2 46 19.4", 2.4, 0.55)}
    </>
  ),
};

// ---------- licence card ----------

const licence: Art = {
  node: (
    <>
      {cut(<rect x="10" y="22" width="80" height="57" rx="8" />)}
      <rect x="10" y="22" width="80" height="57" rx="8" fill={P.cream} />
      <path d="M 10 71 L 90 71 C 90 75.4 86.4 79 82 79 L 18 79 C 13.6 79 10 75.4 10 71 Z" fill={P.grey} />
      <path d="M 10 30 C 10 25.6 13.6 22 18 22 L 82 22 C 86.4 22 90 25.6 90 30 L 90 37 L 10 37 Z" fill={P.red} />
      <rect x="16" y="27" width="26" height="4.5" rx="2.25" fill={P.white} opacity="0.92" />
      <rect x="46" y="27" width="12" height="4.5" rx="2.25" fill={P.white} opacity="0.6" />
      {ink("M 10 37 L 90 37", 2.4)}
      {/* photo: a tiny robot */}
      <rect x="16" y="42" width="23" height="29" rx="4" fill={P.blue} stroke={P.ink} strokeWidth="2.4" />
      <line x1="27.5" y1="49" x2="27.5" y2="46" stroke={P.ink} strokeWidth="2" strokeLinecap="round" />
      <circle cx="27.5" cy="45.5" r="2" fill={P.red} stroke={P.ink} strokeWidth="1.4" />
      <rect x="19.5" y="49" width="16" height="13" rx="4.5" fill={P.white} stroke={P.ink} strokeWidth="2" />
      <rect x="22" y="52" width="11" height="6.5" rx="2.5" fill={P.asphalt} />
      <circle cx="25" cy="55.2" r="1.3" fill={P.blue} />
      <circle cx="30" cy="55.2" r="1.3" fill={P.blue} />
      <path d="M 18.5 71 C 19 66 22.5 63.5 27.5 63.5 C 32.5 63.5 36 66 36.5 71 Z" fill={P.white} stroke={P.ink} strokeWidth="2" strokeLinejoin="round" />
      {/* lines */}
      <rect x="45" y="43" width="37" height="5.5" rx="2.75" fill={P.ink} />
      <rect x="45" y="53" width="28" height="4" rx="2" fill={P.greyDeep} />
      <rect x="45" y="61" width="20" height="4" rx="2" fill={P.greyDeep} />
      {/* hologram */}
      <circle cx="78.5" cy="63" r="6" fill={P.yellow} stroke={P.ink} strokeWidth="2.2" />
      <path d="M 78.5 59.2 L 79.6 61.9 L 82.3 62.2 L 80.2 64 L 80.9 66.7 L 78.5 65.2 L 76.1 66.7 L 76.8 64 L 74.7 62.2 L 77.4 61.9 Z" fill={P.white} />
      {gl("M 15 34 L 34 34", 2.4, 0.4)}
      {gd(85, 27, 1.5, 0.7)}
    </>
  ),
};

// ---------- speedometer ----------

const SP_CX = 50;
const SP_CY = 54;
const spPt = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return [R(SP_CX + r * Math.cos(a)), R(SP_CY - r * Math.sin(a))] as const;
};
const speedTicks = Array.from({ length: 9 }, (_, i) => {
  const deg = 210 - i * 30;
  const [x1, y1] = spPt(deg, 26);
  const [x2, y2] = spPt(deg, i % 2 ? 22.5 : 20.5);
  return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={P.ink} strokeWidth={i % 2 ? 2 : 3} strokeLinecap="round" />;
});
const [rzA, rzB] = [spPt(30, 23.5), spPt(-30, 23.5)];
const [nTipX, nTipY] = spPt(45, 22);
const [nL1, nL2] = [spPt(135, 3.2), spPt(-45, 3.2)];

const speedo: Art = {
  node: (
    <>
      {cut(<circle cx={SP_CX} cy={SP_CY} r="36" />)}
      <circle cx={SP_CX} cy={SP_CY} r="36" fill={P.redDeep} />
      <circle cx={SP_CX} cy={SP_CY - 2} r="34" fill={P.red} />
      <circle cx={SP_CX} cy={SP_CY} r="29" fill={P.cream} stroke={P.ink} strokeWidth="2.6" />
      <path d={`M 22 ${SP_CY + 10} A 29 29 0 0 0 78 ${SP_CY + 10} Z`} fill={P.grey} opacity="0.7" />
      <path d={`M ${rzA[0]} ${rzA[1]} A 23.5 23.5 0 0 1 ${rzB[0]} ${rzB[1]}`} fill="none" stroke={P.red} strokeWidth="5" />
      {speedTicks}
      <g className="needle">
        <circle cx={SP_CX} cy={SP_CY} r="22" fill="none" />
        <polygon points={`${nL1[0]},${nL1[1]} ${nTipX},${nTipY} ${nL2[0]},${nL2[1]}`} fill={P.red} stroke={P.ink} strokeWidth="2" strokeLinejoin="round" />
      </g>
      <circle cx={SP_CX} cy={SP_CY} r="5.5" fill={P.ink} />
      <circle cx={SP_CX} cy={SP_CY} r="2" fill={P.greyDeep} />
      <rect x="41" y="69" width="18" height="6" rx="2" fill={P.asphalt} />
      {gl("M 22 40 A 31 31 0 0 1 36 24", 4, 0.7)}
      {gd(44, 22, 1.8, 0.8)}
    </>
  ),
};

// ---------- seatbelt buckle ----------

const seatbelt: Art = {
  node: (
    <>
      {cut(
        <>
          <polygon points="13,10 28,10 36,42 21,42" />
          <polygon points="64,62 79,62 87,90 72,90" />
          <rect x="20" y="37" width="32" height="26" rx="6" />
          <rect x="46" y="33" width="41" height="34" rx="11" />
        </>,
      )}
      {/* straps */}
      <polygon points="13,10 28,10 36,42 21,42" fill={P.greyDeep} />
      <polygon points="64,62 79,62 87,90 72,90" fill={P.greyDeep} />
      <path d="M 20.5 12 L 28.5 41 M 71.5 63 L 79.5 89" stroke={P.ink} strokeWidth="1.6" strokeDasharray="3 3" opacity="0.45" />
      {/* tongue */}
      <rect x="20" y="37" width="32" height="26" rx="6" fill={P.grey} />
      <rect x="20" y="55" width="32" height="8" rx="4" fill={P.greyDeep} opacity="0.6" />
      <rect x="25" y="45" width="13" height="9" rx="3" fill={P.ink} />
      {gl("M 24 41.5 L 36 41.5", 2.6, 0.9)}
      {/* buckle housing + release button */}
      <rect x="46" y="33" width="41" height="34" rx="11" fill={P.asphalt} />
      <rect x="46" y="33" width="41" height="34" rx="11" fill="none" stroke={P.ink} strokeWidth="2.6" />
      <rect x="54" y="40" width="26" height="20" rx="6" fill={P.ink} />
      <rect x="55" y="40" width="24" height="17" rx="5.5" fill={P.red} />
      {gl("M 59 44.5 L 70 44.5", 2.6, 0.85)}
      {gd(74, 44.5, 1.4)}
      {gl("M 50.5 40 L 50.5 52", 2.2, 0.35)}
    </>
  ),
};

// ---------- L-plate ----------

const L_PATH = "M 33 25 L 47 25 L 47 61 L 69 61 L 69 75 L 33 75 Z";

const lplate: Art = {
  node: (
    <>
      {cut(<rect x="13" y="13" width="74" height="74" rx="11" />)}
      <rect x="13" y="13" width="74" height="74" rx="11" fill={P.white} />
      <path d="M 13 76 L 87 76 C 87 82 82 87 76 87 L 24 87 C 18 87 13 82 13 76 Z" fill={P.grey} />
      <circle cx="23" cy="22" r="2.6" fill={P.greyDeep} stroke={P.ink} strokeWidth="1.4" />
      <circle cx="77" cy="22" r="2.6" fill={P.greyDeep} stroke={P.ink} strokeWidth="1.4" />
      <path d={L_PATH} fill={P.redDeep} transform="translate(1.5 2)" />
      <path d={L_PATH} fill={P.red} stroke={P.ink} strokeWidth="2.6" strokeLinejoin="round" />
      {gl("M 37.5 30 L 37.5 48", 3.2, 0.7)}
      {gd(37.5, 53, 1.5, 0.7)}
    </>
  ),
};

// ---------- trophy ----------

const CUP = "M 29 16 L 71 16 L 69 40 C 67 54 59 61 50 61 C 41 61 33 54 31 40 Z";
const starPts = (cx: number, cy: number, ro: number, ri: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 ? ri : ro;
    return `${R(cx + r * Math.cos(a))},${R(cy + r * Math.sin(a))}`;
  }).join(" ");

const trophy: Art = {
  node: (
    <>
      {cut(
        <>
          <path d="M 31 22 C 15 22 14 44 33 46" fill="none" />
          <path d="M 69 22 C 85 22 86 44 67 46" fill="none" />
          <path d={CUP} />
          <rect x="44" y="58" width="12" height="14" />
          <rect x="32" y="70" width="36" height="9" rx="3" />
          <rect x="27" y="77" width="46" height="11" rx="3.5" />
        </>,
      )}
      <path d="M 31 22 C 15 22 14 44 33 46" fill="none" stroke={P.yellow} strokeWidth="4" strokeLinecap="round" />
      <path d="M 69 22 C 85 22 86 44 67 46" fill="none" stroke={P.yellowDeep} strokeWidth="4" strokeLinecap="round" />
      <path d={CUP} fill={P.yellow} />
      <path d="M 58 16 L 71 16 L 69 40 C 67 54 59 61 50 61 C 57 54 60 44 60 34 Z" fill={P.yellowDeep} />
      <rect x="44" y="58" width="12" height="14" fill={P.yellowDeep} />
      <rect x="32" y="70" width="36" height="9" rx="3" fill={P.yellow} />
      <rect x="27" y="77" width="46" height="11" rx="3.5" fill={P.asphalt} />
      <rect x="38" y="80" width="24" height="4.5" rx="2" fill={P.yellow} opacity="0.85" />
      {ink("M 29 16 L 71 16", 3)}
      <polygon points={starPts(49, 34, 10, 4.6)} fill={P.white} stroke={P.ink} strokeWidth="2" strokeLinejoin="round" />
      {gl("M 35 22 C 35 32 36 40 39 46", 3.6, 0.8)}
      {gd(38, 51, 1.6, 0.8)}
    </>
  ),
};

// ---------- key ----------

const BLADE = "M 48 44 L 86 44 C 88 44 89 45 89 47 L 89 51 L 82 51 L 82 55 L 76 55 L 76 51 L 70 51 L 70 56 L 64 56 L 64 56 L 48 56 Z";

const key: Art = {
  node: (
    <>
      {cut(
        <>
          <circle cx="22" cy="25" r="7.5" fill="none" />
          <path d={BLADE} />
          <rect x="12" y="29" width="40" height="42" rx="15" />
        </>,
      )}
      <circle cx="22" cy="25" r="7.5" fill="none" stroke={P.grey} strokeWidth="3" />
      <path d={BLADE} fill={P.grey} />
      <path d="M 48 51 L 89 51 L 82 51 L 82 55 L 76 55 L 76 51 L 70 51 L 70 56 L 48 56 Z" fill={P.greyDeep} />
      {ink("M 54 48 L 84 48", 2)}
      <rect x="12" y="29" width="40" height="42" rx="15" fill={P.red} />
      <path d="M 12 56 L 52 56 C 52 64 46 71 37 71 L 27 71 C 18 71 12 64 12 56 Z" fill={P.redDeep} />
      <circle cx="32" cy="50" r="9" fill={P.ink} />
      <circle cx="32" cy="49" r="7" fill={P.redLight} />
      {gd(29.5, 46.5, 1.8, 0.9)}
      <rect x="44" y="36" width="4" height="28" rx="2" fill={P.redDeep} opacity="0.7" />
      {gl("M 17 40 C 18 36 21 33.5 25 33", 3.4, 0.8)}
    </>
  ),
};

// ---------- wing mirror ----------

const HOUSING =
  "M 22 24 C 40 16 74 18 84 28 C 90 34 89 59 81 66 C 69 74 34 74 22 64 C 14 57 14 31 22 24 Z";
const GLASS =
  "M 28 31 C 42 25 69 27 77 34 C 81 38 80 55 75 59 C 65 65 38 65 30 58 C 24 53 24 37 28 31 Z";

const mirror: Art = {
  node: (
    <>
      {cut(
        <>
          <rect x="31" y="66" width="10" height="16" />
          <rect x="21" y="79" width="30" height="9" rx="3" />
          <path d={HOUSING} />
        </>,
      )}
      <rect x="31" y="66" width="10" height="16" fill={P.asphalt} />
      <rect x="21" y="79" width="30" height="9" rx="3" fill={P.asphalt} />
      <path d={HOUSING} fill={P.red} />
      <path d="M 17 50 C 18 57 19 61 22 64 C 34 74 69 74 81 66 C 85 62 87 56 88 49 C 80 60 30 62 17 50 Z" fill={P.redDeep} />
      <path d={GLASS} fill={P.blue} stroke={P.ink} strokeWidth="2.6" />
      <path d="M 40 61 L 64 28" stroke={P.white} strokeWidth="6" opacity="0.55" strokeLinecap="round" />
      <path d="M 52 62 L 72 34" stroke={P.white} strokeWidth="3" opacity="0.4" strokeLinecap="round" />
      <path d="M 29 52 C 27 46 27 40 30 35" fill="none" stroke={P.blueDeep} strokeWidth="3" strokeLinecap="round" opacity="0.6" />
      {gl("M 26 26 C 34 22 43 20.5 52 20.5", 3.5, 0.8)}
      {gd(62, 21, 1.6, 0.8)}
    </>
  ),
};

// ---------- stopwatch ----------

const swTicks = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6;
  const r1 = 21.5;
  const r2 = i % 3 ? 19 : 17;
  return (
    <line
      key={i}
      x1={R(50 + r1 * Math.sin(a))}
      y1={R(57 - r1 * Math.cos(a))}
      x2={R(50 + r2 * Math.sin(a))}
      y2={R(57 - r2 * Math.cos(a))}
      stroke={P.ink}
      strokeWidth={i % 3 ? 1.8 : 2.8}
      strokeLinecap="round"
    />
  );
});

const stopwatch: Art = {
  node: (
    <>
      {cut(
        <>
          <rect x="43" y="11" width="14" height="9" rx="2.5" />
          <rect x="47" y="18" width="6" height="8" />
          <rect x="70" y="20" width="10" height="7" rx="2" transform="rotate(40 75 23.5)" />
          <circle cx="50" cy="57" r="32" />
        </>,
      )}
      <rect x="47" y="18" width="6" height="8" fill={P.greyDeep} />
      <rect x="43" y="11" width="14" height="9" rx="2.5" fill={P.red} />
      <rect x="70" y="20" width="10" height="7" rx="2" transform="rotate(40 75 23.5)" fill={P.red} />
      <circle cx="50" cy="57" r="32" fill={P.redDeep} />
      <circle cx="50" cy="55" r="30" fill={P.red} />
      <circle cx="50" cy="57" r="25" fill={P.cream} stroke={P.ink} strokeWidth="2.6" />
      <path d="M 50 57 L 50 35 A 22 22 0 0 1 67.8 44.1 Z" fill={P.redLight} opacity="0.4" />
      {swTicks}
      <path d="M 50 57 L 64 41" stroke={P.ink} strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="50" cy="57" r="3.6" fill={P.ink} />
      {gl("M 25 45 A 27 27 0 0 1 36 31", 3.8, 0.75)}
      {gd(46.5, 13.5, 1.3, 0.8)}
    </>
  ),
};

// ---------- pen + signature ----------

const PEN = (
  <>
    <rect x="53" y="16" width="14" height="32" rx="6" />
    <rect x="54" y="45" width="12" height="7" rx="1.5" />
    <path d="M 54 51 L 66 51 L 60 66 Z" />
  </>
);

const pen: Art = {
  node: (
    <>
      {cut(
        <>
          <rect x="12" y="46" width="62" height="40" rx="5" />
          <g transform="rotate(30 60 66)">{PEN}</g>
        </>,
      )}
      <rect x="12" y="46" width="62" height="40" rx="5" fill={P.cream} />
      <rect x="12" y="78" width="62" height="8" rx="4" fill={P.grey} />
      <path d="M 20 78 L 66 78" stroke={P.greyDeep} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 21 72 C 25 58 31 80 37 66 C 41 57 45 75 50 68 C 54 63 56 70 61 66" fill="none" stroke={P.ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="rotate(30 60 66)">
        <rect x="53" y="16" width="14" height="32" rx="6" fill={P.red} />
        <rect x="61" y="16" width="6" height="32" rx="3" fill={P.redDeep} />
        <rect x="54" y="45" width="12" height="7" rx="1.5" fill={P.grey} stroke={P.ink} strokeWidth="2" />
        <path d="M 54.5 52 L 65.5 52 L 60 65 Z" fill={P.yellow} stroke={P.ink} strokeWidth="2" strokeLinejoin="round" />
        <path d="M 60 56 L 60 63" stroke={P.ink} strokeWidth="1.5" strokeLinecap="round" />
        <rect x="57.5" y="22" width="3" height="18" rx="1.5" fill={P.white} opacity="0.75" />
        <rect x="52.5" y="26" width="2" height="12" rx="1" fill={P.yellow} />
      </g>
      {gl("M 17 51 L 30 51", 2.4, 0.9)}
    </>
  ),
};

// ---------- convoy (two little cars) ----------

const MINI_BODY =
  "M 6 34 C 3 34 2 31 2 28 L 2 24 C 2 21 4 20 7 20 L 16 19 C 19 11 24 8 32 8 C 39 8 44 11 48 16 L 58 19 C 63 20 66 23 66 27 L 66 30 C 66 33 64 34 62 34 Z";

const miniSil = (x: number, y: number) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={MINI_BODY} />
    <circle cx="17" cy="34" r="8.5" />
    <circle cx="52" cy="34" r="8.5" />
  </g>
);
const miniCar = (x: number, y: number, body: string, deep: string) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={MINI_BODY} fill={body} />
    <path d="M 2 27 L 66 27 L 66 30 C 66 33 64 34 62 34 L 6 34 C 3 34 2 31 2 28 Z" fill={deep} />
    <path d="M 7 34 A 10 10 0 0 1 27 34 Z M 42 34 A 10 10 0 0 1 62 34 Z" fill={P.ink} />
    <path d="M 20 19 C 23 13 27 11 32 11 C 37 11 41 13 45 18 Z" fill={P.blue} stroke={P.ink} strokeWidth="2.4" strokeLinejoin="round" />
    <rect x="31" y="10.5" width="3" height="8.5" fill={body} />
    {gl("M 23.5 17 C 25 14.5 27 13.2 29.5 12.8", 2, 0.85)}
    <path d="M 5 24 L 63 24" stroke={P.white} strokeWidth="2.6" strokeLinecap="round" />
    <ellipse cx="63" cy="23.5" rx="2.4" ry="2.2" fill={P.yellow} stroke={P.ink} strokeWidth="1.8" />
    {gl("M 8 22 L 16 21.5", 2.4, 0.8)}
    {[17, 52].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy="34" r="8.5" fill={P.ink} />
        <circle cx={cx} cy="34" r="6.4" fill={P.asphalt} />
        <circle cx={cx} cy="34" r="3.4" fill={P.grey} />
        <circle cx={cx} cy="34" r="1.3" fill={P.ink} />
      </g>
    ))}
  </g>
);

const convoy: Art = {
  w: 150,
  h: 90,
  node: (
    <>
      {cut(
        <>
          {miniSil(10, 26)}
          {miniSil(75, 22)}
        </>,
      )}
      {miniCar(10, 26, P.blue, P.blueDeep)}
      {miniCar(75, 22, P.red, P.redDeep)}
    </>
  ),
};

// ---------- check / cross badges ----------

const check = badge(P.green, P.greenDeep, tick("M 33 51 L 45 62 L 67 37", P.white, 8));
const cross = badge(P.red, P.redDeep, tick("M 36 35 L 64 61 M 64 35 L 36 61", P.white, 8));

// ---------- shield ----------

const SHIELD = "M 50 10 C 60 16 72 18 82 18 L 82 46 C 82 68 66 82 50 90 C 34 82 18 68 18 46 L 18 18 C 28 18 40 16 50 10 Z";

const shield: Art = {
  node: (
    <>
      {cut(<path d={SHIELD} />)}
      <path d={SHIELD} fill={P.red} />
      <path d="M 50 10 C 60 16 72 18 82 18 L 82 46 C 82 68 66 82 50 90 Z" fill={P.redDeep} />
      <path d="M 50 18 C 58 22.5 67 24.5 75 24.5 L 75 46 C 75 63 63 74 50 81 C 37 74 25 63 25 46 L 25 24.5 C 33 24.5 42 22.5 50 18 Z" fill="none" stroke={P.white} strokeWidth="2.4" opacity="0.55" />
      {tick("M 35 50 L 46 61 L 66 38", P.white, 8)}
      {gl("M 29 29 L 29 46", 3.6, 0.75)}
      {gd(29, 52, 1.6, 0.75)}
    </>
  ),
};

// ---------- calendar ----------

const calendar: Art = {
  node: (
    <>
      {cut(
        <>
          <rect x="13" y="20" width="74" height="67" rx="10" />
          <rect x="29" y="11" width="8" height="17" rx="4" />
          <rect x="63" y="11" width="8" height="17" rx="4" />
        </>,
      )}
      <rect x="13" y="20" width="74" height="67" rx="10" fill={P.cream} />
      <path d="M 13 78 L 87 78 C 87 83 83 87 78 87 L 22 87 C 17 87 13 83 13 78 Z" fill={P.grey} />
      <path d="M 13 30 C 13 24.5 17.5 20 23 20 L 77 20 C 82.5 20 87 24.5 87 30 L 87 38 L 13 38 Z" fill={P.red} />
      {ink("M 13 38 L 87 38", 2.6)}
      <rect x="29" y="11" width="8" height="17" rx="4" fill={P.grey} stroke={P.ink} strokeWidth="2.4" />
      <rect x="63" y="11" width="8" height="17" rx="4" fill={P.grey} stroke={P.ink} strokeWidth="2.4" />
      {tick("M 37 55 L 46 63 L 63 45", P.green, 6.5)}
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={22 + i * 7} y={70} width="7" height="5" fill={i % 2 ? P.white : P.ink} />
      ))}
      <rect x="22" y="70" width="56" height="5" fill="none" stroke={P.ink} strokeWidth="1.6" />
      {gl("M 19 31 L 26 26", 3, 0.7)}
    </>
  ),
};

// ---------- star ----------

const STAR = starPts(50, 53, 41, 19);

const star: Art = {
  node: (
    <>
      {cut(<polygon points={STAR} />)}
      <polygon points={STAR} fill={P.yellowDeep} />
      <polygon points={starPts(48.6, 50.8, 38, 17.6)} fill={P.yellow} stroke={P.yellow} strokeWidth="2" strokeLinejoin="round" />
      {gl("M 35 45 L 43 44.5", 3.6, 0.8)}
      {gl("M 46 29 L 49 21", 3.6, 0.8)}
      {gd(38, 52, 1.6, 0.7)}
    </>
  ),
};

// ---------- wallet ----------

const wallet: Art = {
  node: (
    <>
      {cut(
        <>
          <rect x="24" y="17" width="44" height="26" rx="4" transform="rotate(-9 46 30)" />
          <rect x="12" y="30" width="72" height="54" rx="11" />
          <rect x="58" y="45" width="31" height="22" rx="8" />
        </>,
      )}
      <g transform="rotate(-9 46 30)">
        <rect x="24" y="17" width="44" height="26" rx="4" fill={P.blue} />
        <rect x="24" y="23" width="44" height="5" fill={P.ink} />
        <rect x="29" y="31" width="9" height="6" rx="1.5" fill={P.yellow} />
      </g>
      <rect x="12" y="30" width="72" height="54" rx="11" fill={P.red} />
      <path d="M 12 72 L 84 72 L 84 73 C 84 79 79 84 73 84 L 23 84 C 17 84 12 79 12 73 Z" fill={P.redDeep} />
      <rect x="17" y="35" width="62" height="44" rx="8" fill="none" stroke={P.white} strokeWidth="1.6" strokeDasharray="3.5 3" opacity="0.55" />
      <rect x="58" y="45" width="31" height="22" rx="8" fill={P.redDeep} stroke={P.ink} strokeWidth="2.6" />
      <circle cx="73" cy="56" r="5" fill={P.yellow} stroke={P.ink} strokeWidth="2.2" />
      {gd(71.5, 54.5, 1.3)}
      {gl("M 18 41 C 19 37 21 35.5 25 35", 3.4, 0.8)}
    </>
  ),
};

// ---------- phone ----------

const phone: Art = {
  node: (
    <>
      {cut(<rect x="27" y="10" width="46" height="80" rx="11" />)}
      <rect x="27" y="10" width="46" height="80" rx="11" fill={P.asphalt} />
      <rect x="32" y="18" width="36" height="64" rx="5" fill={P.cream} />
      <path d="M 32 23 C 32 20.2 34.2 18 37 18 L 63 18 C 65.8 18 68 20.2 68 23 L 68 30 L 32 30 Z" fill={P.red} />
      <rect x="36" y="22.5" width="14" height="3.5" rx="1.75" fill={P.white} opacity="0.9" />
      <rect x="44" y="13" width="12" height="2.6" rx="1.3" fill={P.greyDeep} />
      <rect x="36" y="35" width="28" height="18" rx="4" fill={P.yellow} stroke={P.ink} strokeWidth="2.2" />
      <circle cx="43" cy="44" r="3.5" fill={P.red} stroke={P.ink} strokeWidth="1.6" />
      <rect x="49" y="40" width="11" height="3" rx="1.5" fill={P.ink} />
      <rect x="49" y="46" width="8" height="3" rx="1.5" fill={P.yellowDeep} />
      <rect x="36" y="58" width="28" height="3.5" rx="1.75" fill={P.greyDeep} />
      <rect x="36" y="64.5" width="20" height="3.5" rx="1.75" fill={P.grey} />
      <rect x="36" y="72" width="28" height="7" rx="3.5" fill={P.red} />
      <polygon points="32,62 54,18 64,18 32,80" fill={P.white} opacity="0.22" />
      {gl("M 30.5 22 L 30.5 36", 2.4, 0.6)}
    </>
  ),
};

// ---------- toggle ----------

const toggle: Art = {
  node: (
    <>
      {cut(<rect x="10" y="29" width="80" height="42" rx="21" />)}
      <rect x="10" y="29" width="80" height="42" rx="21" fill={P.greenDeep} />
      <rect x="10" y="29" width="80" height="39" rx="19.5" fill={P.green} />
      <rect x="27" y="42" width="4.5" height="16" rx="2.25" fill={P.white} />
      {gl("M 22 37 L 40 36", 3.4, 0.7)}
      <circle cx="69" cy="50" r="17" fill={P.ink} />
      <circle cx="69" cy="50" r="14.5" fill={P.grey} />
      <circle cx="68" cy="48.5" r="13" fill={P.white} />
      <path d="M 61 45 A 8 8 0 0 1 66 40" fill="none" stroke={P.grey} strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
};

// ---------- fuel pump ----------

const fuel: Art = {
  node: (
    <>
      {cut(
        <>
          <path d="M 60 70 C 72 70 80 64 80 52 L 80 40" fill="none" />
          <rect x="75" y="20" width="11" height="22" rx="3.5" />
          <rect x="17" y="15" width="43" height="68" rx="9" />
          <rect x="12" y="79" width="53" height="10" rx="3.5" />
        </>,
      )}
      <path d="M 60 70 C 72 70 80 64 80 52 L 80 40" fill="none" stroke={P.asphalt} strokeWidth="2.5" strokeLinecap="round" />
      <rect x="75" y="20" width="11" height="22" rx="3.5" fill={P.grey} />
      <rect x="81" y="20" width="5" height="22" rx="2.5" fill={P.greyDeep} />
      <rect x="17" y="15" width="43" height="68" rx="9" fill={P.red} />
      <path d="M 47 15 L 51 15 C 56 15 60 19 60 24 L 60 74 C 60 79 56 83 51 83 L 47 83 Z" fill={P.redDeep} />
      <rect x="12" y="79" width="53" height="10" rx="3.5" fill={P.asphalt} />
      <rect x="24" y="23" width="29" height="19" rx="4" fill={P.cream} stroke={P.ink} strokeWidth="2.4" />
      <path d="M 29 30 L 37 30 M 41 30 L 48 30 M 29 36 L 44 36" stroke={P.ink} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M 38.5 50 C 38.5 50 31 58 31 63 C 31 67.4 34.4 70.5 38.5 70.5 C 42.6 70.5 46 67.4 46 63 C 46 58 38.5 50 38.5 50 Z" fill={P.yellow} stroke={P.ink} strokeWidth="2.4" strokeLinejoin="round" />
      {gd(35.5, 62.5, 1.4, 0.9)}
      {gl("M 22 22 L 22 52", 3.4, 0.7)}
    </>
  ),
};

// ---------- clipboard ----------

const clipRow = (y: number) => (
  <g key={y}>
    <rect x="30" y={y} width="11" height="11" rx="2.5" fill={P.white} stroke={P.ink} strokeWidth="2.4" />
    <path d={`M 32 ${y + 5.5} L 35 ${y + 8.5} L 41.5 ${y + 1}`} fill="none" stroke={P.green} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="46" y={y + 3.5} width="22" height="4" rx="2" fill={P.greyDeep} />
  </g>
);

const clipboard: Art = {
  node: (
    <>
      {cut(
        <>
          <rect x="18" y="15" width="64" height="76" rx="8" />
          <rect x="36" y="9" width="28" height="14" rx="4" />
        </>,
      )}
      <rect x="18" y="15" width="64" height="76" rx="8" fill={P.yellowDeep} />
      <rect x="24" y="24" width="52" height="60" rx="3" fill={P.cream} />
      <rect x="24" y="78" width="52" height="6" rx="3" fill={P.grey} />
      <rect x="36" y="9" width="28" height="14" rx="4" fill={P.grey} stroke={P.ink} strokeWidth="2.6" />
      <circle cx="50" cy="15" r="2.4" fill={P.ink} />
      {clipRow(32)}
      {clipRow(48)}
      {clipRow(64)}
      {gl("M 22 30 L 22 50", 2.8, 0.6)}
      {gd(41, 13, 1.3, 0.8)}
    </>
  ),
};

/** The Dr. Agent emblem (logo + favicon): an examiner's face as the hub of a steering wheel, head mirror on top. */
const emblem: Art = {
  node: (
    <>
      {cut(<circle cx="50" cy="50" r="44" />)}
      {/* rim */}
      <circle cx="50" cy="50" r="44" fill={P.redDeep} />
      <circle cx="50" cy="48" r="41" fill={P.red} />
      <circle cx="50" cy="50" r="30" fill={P.cream} stroke={P.ink} strokeWidth="3.5" />
      {gl("M 18 36 A 34 34 0 0 1 36 15", 5, 0.7)}
      {/* spokes */}
      <path d="M21 56 L33 54 M79 56 L67 54 M50 80 L50 71" stroke={P.ink} strokeWidth="11" strokeLinecap="round" />
      <path d="M21 56 L33 54 M79 56 L67 54 M50 80 L50 71" stroke={P.red} strokeWidth="6" strokeLinecap="round" />
      {/* face (hub) */}
      <circle cx="50" cy="53" r="19" fill={P.skin} stroke={P.ink} strokeWidth="3.5" />
      <path d="M36 61 A 15 15 0 0 0 64 61" fill={P.skinDeep} opacity="0.55" />
      {/* head mirror on a band */}
      <path d="M32 43 Q50 33 68 43" fill="none" stroke={P.ink} strokeWidth="4" strokeLinecap="round" />
      <circle cx="50" cy="34" r="8.5" fill={P.white} stroke={P.ink} strokeWidth="3.5" />
      <circle cx="50" cy="34" r="4" fill={P.blue} />
      {gd(47.5, 31.5, 1.6)}
      {/* glasses, eyes, smile */}
      <circle cx="43" cy="51" r="5.2" fill={P.white} stroke={P.ink} strokeWidth="3" />
      <circle cx="57" cy="51" r="5.2" fill={P.white} stroke={P.ink} strokeWidth="3" />
      {ink("M48.2 51 h3.6", 3)}
      <circle cx="43.5" cy="51.5" r="2" fill={P.ink} />
      <circle cx="57.5" cy="51.5" r="2" fill={P.ink} />
      {ink("M44 61 Q50 66 56 61", 3.2)}
    </>
  ),
};

// ---------- passed (hero mascot: fist pump, PASS sheet, speech bubble) ----------

const FONT = { fontFamily: "var(--display)", fontWeight: 700 } as const;

/** Yellow "pop" stroke with its own die-cut edge. */
const pop = (d: string) => (
  <>
    <path d={d} fill="none" stroke={P.white} strokeWidth="15" strokeLinecap="round" />
    <path d={d} fill="none" stroke={P.ink} strokeWidth="8" strokeLinecap="round" />
    <path d={d} fill="none" stroke={P.yellow} strokeWidth="3.6" strokeLinecap="round" />
  </>
);

const FOREARM = "M 16.5 78 L 9.5 50 L 18.5 47.5 L 25.5 75.5 Z";
const FIST = <rect x="4" y="34" width="19" height="18" rx="6" />;

/** Raised arm: its own cut so it can pump (CSS .pump) without tearing the sticker edge. */
const pumpArm = (
  <g className="pump">
    {pop("M 3 30 L -1 26")}
    {pop("M 11 26 L 10.5 20.5")}
    {pop("M 20 28 L 23 23.5")}
    {cut(
      <>
        <path d={FOREARM} />
        {FIST}
      </>,
    )}
    <path d={FOREARM} fill={P.skin} />
    <path d="M 21 50 L 25.5 75.5 L 21 76.5 Z" fill={P.skinDeep} />
    <rect x="4" y="34" width="19" height="18" rx="6" fill={P.skin} />
    <path d="M 4.5 45 C 7 50 14 52.5 22.5 48 L 22.5 46 C 22.5 50 20 52 16 52 L 10 52 C 6.5 52 4.5 49 4.5 45 Z" fill={P.skinDeep} />
    {/* curled fingers + thumb */}
    {ink("M 21.5 39 L 16 39 M 21.5 43.5 L 16 43.5 M 21 47.8 L 16 47.8", 1.8)}
    <path d="M 5 41 C 8 39 12 39.5 15.5 41.5 C 16.5 42.5 16 44 14.5 44 C 11.5 43.5 8 43.5 5.5 45" fill={P.skin} stroke={P.ink} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    {gl("M 7.5 37 L 12 36", 2, 0.75)}
  </g>
);

const TEE = "M 14 92 C 14 76 26 67 50 67 C 74 67 86 76 86 92 Z";
const SHEET = <rect x="-17" y="-22" width="34" height="44" rx="2.5" transform="translate(110 76) rotate(9)" />;
const BUBBLE = "M 98 6 L 132 6 C 140 6 146 12 146 20 L 146 28 C 146 36 140 42 132 42 L 108 42 L 91 52 L 97 42 C 89 41 84 36 84 28 L 84 20 C 84 12 90 6 98 6 Z";

const passed: Art = {
  w: 152,
  h: 112,
  node: (
    <>
      <g transform="translate(14 12)">{pumpArm}</g>
      {cut(
        <>
          <path d={BUBBLE} />
          <g transform="translate(14 12)">
            <path d={TEE} />
            <circle cx="30.5" cy="52" r="5.5" />
            <circle cx="69.5" cy="52" r="5.5" />
            <circle cx="50" cy="50" r="20.6" />
          </g>
          {SHEET}
          <rect x="90" y="80" width="10" height="13" rx="5" />
        </>,
      )}
      {/* speech bubble */}
      <path d={BUBBLE} fill={P.white} />
      <path d="M 86 33 C 88 39 94 42 101 42 L 132 42 C 138 42 143 39 145 34 L 145 36 C 143 40 138 42 132 42 L 108 42 L 97 42 C 91 41 87 38 86 33 Z" fill={P.grey} opacity="0.5" />
      <path d="M 99.5 24.5 L 134 24.5" stroke={P.yellow} strokeWidth="3.4" strokeLinecap="round" />
      <text x="115" y="21.5" textAnchor="middle" fontSize="12" fill={P.ink} style={FONT}>I passed</text>
      <text x="115" y="36" textAnchor="middle" fontSize="12" fill={P.ink} style={FONT}>the test.</text>
      {gl("M 89 18 C 90 13 93 10.5 97 9.5", 2.2, 0.9)}

      <g transform="translate(14 12)">
        {/* navy tee */}
        <path d={TEE} fill={P.navy} />
        <path d="M 14 92 C 14 81 18 75 25 71 C 24 79 25 86 28 92 Z" fill={P.navyDeep} />
        <path d="M 86 92 C 86 81 82 75 75 71 C 76 79 75 86 72 92 Z" fill={P.navyDeep} />
        {gl("M 27 73 C 31 70.5 35 69.5 39 69", 2.4, 0.35)}
        {/* sleeve seam of the raised arm */}
        {ink("M 22 74 C 25 77 27 81 28 86", 1.8)}
        {/* crew neck */}
        <path d="M 40 67.6 C 43 74 57 74 60 67.6 Z" fill={P.skinDeep} />
        <path d="M 40 67.6 C 43 74 57 74 60 67.6" fill="none" stroke={P.navyDeep} strokeWidth="2.4" strokeLinecap="round" />
        <text x="50" y="88.5" textAnchor="middle" fontSize="14" fill={P.white} style={{ ...FONT, letterSpacing: "0.02em" }}>CZ</text>

        {/* ears + face */}
        <circle cx="30.5" cy="52" r="5.5" fill={P.skin} />
        <circle cx="69.5" cy="52" r="5.5" fill={P.skin} />
        <path d="M 29.5 50 C 30.5 51 30.5 53 29.5 54" fill="none" stroke={P.skinDeep} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M 70.5 50 C 69.5 51 69.5 53 70.5 54" fill="none" stroke={P.skinDeep} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="50" cy="50" r="20" fill={P.skin} />
        <path d="M 32 58 C 36 66 43 70 50 70 C 57 70 64 66 68 58 C 63 64 57 66.5 50 66.5 C 43 66.5 37 64 32 58 Z" fill={P.skinDeep} />
        {/* buzz cut with a soft M hairline */}
        <path d="M 29.6 46.5 C 28.6 35 36 29.4 50 29.4 C 64 29.4 71.4 35 70.4 46.5 C 69.6 42.5 67.5 39.6 64.5 38.8 C 60 37.8 55 38.6 50 40 C 45 38.6 40 37.8 35.5 38.8 C 32.5 39.6 30.4 42.5 29.6 46.5 Z" fill={P.asphalt} />
        <g fill={P.ink} opacity="0.55">
          <circle cx="40" cy="33" r="0.7" /><circle cx="46" cy="31.6" r="0.7" /><circle cx="54" cy="31.6" r="0.7" /><circle cx="60" cy="33" r="0.7" />
          <circle cx="35" cy="36.5" r="0.7" /><circle cx="43" cy="35.4" r="0.7" /><circle cx="50" cy="34.6" r="0.7" /><circle cx="57" cy="35.4" r="0.7" /><circle cx="65" cy="36.5" r="0.7" />
        </g>
        {gl("M 36 33 C 39 31 43 30.3 47 30.2", 1.8, 0.5)}
        {/* cheeks */}
        <ellipse cx="35.5" cy="59" rx="4" ry="2.5" fill={P.redLight} opacity="0.6" />
        <ellipse cx="64.5" cy="59" rx="4" ry="2.5" fill={P.redLight} opacity="0.6" />
        {/* eyebrows, rimless glasses, eyes */}
        {ink("M 37.5 43.6 C 40 42.4 43 42.3 45.5 43.2", 2.4)}
        {ink("M 54.5 43.2 C 57 42.3 60 42.4 62.5 43.6", 2.4)}
        <ellipse cx="42" cy="50.5" rx="2.2" ry="2.6" fill={P.ink} />
        <ellipse cx="58" cy="50.5" rx="2.2" ry="2.6" fill={P.ink} />
        {gd(42.8, 49.4, 0.85, 1)}
        {gd(58.8, 49.4, 0.85, 1)}
        <rect x="35.6" y="46.4" width="12.4" height="8.4" rx="2.2" fill={P.white} opacity="0.35" stroke={P.ink} strokeWidth="1.3" />
        <rect x="52" y="46.4" width="12.4" height="8.4" rx="2.2" fill={P.white} opacity="0.35" stroke={P.ink} strokeWidth="1.3" />
        {ink("M 48 49.2 C 49.3 48.4 50.7 48.4 52 49.2 M 35.6 48.5 L 31.5 48 M 64.4 48.5 L 68.5 48", 1.3)}
        {gl("M 37.5 48.5 L 39.5 47.6", 1.2, 0.9)}
        {gl("M 54 48.5 L 56 47.6", 1.2, 0.9)}
        {/* big grin */}
        <path d="M 40.5 57.6 C 42.5 67.5 57.5 67.5 59.5 57.6 Z" fill={P.ink} />
        <path d="M 42 58.4 L 58 58.4 C 57.6 60.8 42.4 60.8 42 58.4 Z" fill={P.white} />
        <path d="M 45.5 64.2 C 48 62.4 52 62.4 54.5 64.2 C 52.5 65.6 47.5 65.6 45.5 64.2 Z" fill={P.redLight} />
        {gd(38.5, 45.5, 1.1, 0.45)}
      </g>

      {/* driving-test sheet */}
      <g transform="translate(110 76) rotate(9)">
        <rect x="-17" y="-22" width="34" height="44" rx="2.5" fill={P.white} />
        <rect x="-17" y="17" width="34" height="5" rx="2.5" fill={P.grey} />
        <text x="0" y="-14.5" textAnchor="middle" fontSize="4.6" fill={P.navy} style={{ ...FONT, letterSpacing: "0.02em" }}>DRIVING TEST</text>
        <rect x="-12.5" y="-11" width="25" height="10.5" rx="2" fill={P.white} stroke={P.green} strokeWidth="1.6" />
        <text x="0" y="-2.4" textAnchor="middle" fontSize="8" fill={P.greenDeep} style={FONT}>PASS</text>
        <circle cx="0" cy="6.5" r="4.6" fill={P.green} stroke={P.ink} strokeWidth="1.4" />
        <path d="M -2.2 6.6 L -0.6 8.2 L 2.4 4.9" fill="none" stroke={P.white} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M -11 13.5 L 11 13.5 M -11 16.5 L 6 16.5" stroke={P.grey} strokeWidth="1.5" strokeLinecap="round" />
        {gl("M -14.5 -4 L -14.5 8", 1.6, 0.6)}
      </g>
      {/* hand gripping the sheet */}
      <rect x="90" y="80" width="10" height="13" rx="5" fill={P.skin} stroke={P.ink} strokeWidth="2.2" />
      {ink("M 93 84.5 L 99 84.5 M 93 88 L 99 88", 1.6)}
      {pop("M 132 52 L 135.5 48")}
      {pop("M 136 58.5 L 141 57")}
    </>
  ),
};

export const ART: Record<StickerName, Art> = {
  car,
  doctor,
  trafficLight,
  cone,
  wheel,
  warning,
  sign,
  flag,
  licence,
  speedo,
  seatbelt,
  lplate,
  trophy,
  key,
  mirror,
  stopwatch,
  pen,
  convoy,
  agent,
  check,
  cross,
  shield,
  calendar,
  star,
  wallet,
  phone,
  toggle,
  fuel,
  clipboard,
  emblem,
  passed,
};
