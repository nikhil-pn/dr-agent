import type { CSSProperties } from "react";
import { ART, type StickerName } from "./art";

export type { StickerName } from "./art";

/**
 * A die-cut sticker: thick white edge, ink outline, glossy highlight, soft drop shadow (CSS .stk), slight tilt.
 * Decorative by default (aria-hidden). Pass `label` when the sticker carries meaning on its own.
 */
export function Sticker({
  name,
  size = 48,
  tilt = 0,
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
  const a = ART[name];
  const w = a.w ?? 100;
  const h = a.h ?? 100;
  return (
    <span
      className={`stk stk-${name}${className ? ` ${className}` : ""}`}
      style={{ "--tilt": `${tilt}deg`, ...style } as CSSProperties}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg viewBox={`0 0 ${w} ${h}`} width={(size * w) / Math.max(w, h)} height={(size * h) / Math.max(w, h)} focusable="false">
        {a.node}
      </svg>
    </span>
  );
}

/** Raw SVG for next/og ImageResponse (no classes, no CSS). */
export function StickerSvg({ name, size = 96 }: { name: StickerName; size?: number }) {
  const a = ART[name];
  const w = a.w ?? 100;
  const h = a.h ?? 100;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={(size * w) / Math.max(w, h)} height={(size * h) / Math.max(w, h)} xmlns="http://www.w3.org/2000/svg">
      {a.node}
    </svg>
  );
}
