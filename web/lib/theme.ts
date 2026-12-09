/**
 * THE palette. Every colour on the site comes from here: CSS custom properties (injected into :root by
 * app/layout.tsx), sticker fills (components/stickers/palette.ts), the hero animation, icons and OG images.
 * To switch the whole look (e.g. to a yellow/black/white palette) edit only this object.
 * Values must be hex (OG images and sticker fills cannot read CSS variables).
 */
export const THEME = {
  // page
  bg: "#fff7ee",
  card: "#ffffff",
  paper: "#fffaf2",
  cream: "#fff4e2",
  ink: "#1b1010",
  "ink-2": "#3f2e2b",
  muted: "#6b5b57",
  placeholder: "#9c8c86",
  hair: "#f0e1d1",
  "hair-2": "#eadbcc",
  "hair-3": "#d9c6b4",
  "dot-off": "#e8ded4",
  "skel-a": "#f6e9dc",
  "skel-b": "#fff6ee",
  white: "#ffffff",
  black: "#000000",
  // brand: candy red
  red: "#d12b26",
  "red-hi": "#ee5040",
  "red-deep": "#9e1c20",
  "red-text": "#b81c22",
  "red-soft": "#ffe4dc",
  "red-glow": "#ff7461",
  "red-shadow": "#5c0c0c",
  "on-red": "#ffffff",
  "hero-a": "#d9332a",
  "hero-b": "#b91f22",
  "hero-glow": "#ff785c",
  // accents
  yellow: "#ffc93c",
  "yellow-hi": "#ffe07a",
  "yellow-deep": "#e59e00",
  "yellow-soft": "#fff1c7",
  green: "#1fa851",
  "green-hi": "#2bd665",
  "green-glow": "#6ef09b",
  "green-deep": "#0f7a3b",
  "green-soft": "#ddf6e4",
  blue: "#4cc3f0",
  "blue-deep": "#1f8fc2",
  "blue-soft": "#e1f5fd",
  silver: "#e6e1dc",
  bronze: "#f4b183",
  // asphalt (road, footer, code screens)
  asphalt: "#24222a",
  "asphalt-2": "#34313b",
  "asphalt-hi": "#3a3742",
  "on-dark": "#f1ebe4",
  "on-dark-2": "#e3dbd4",
  "on-dark-3": "#c9c0b8",
  // sticker art
  "stk-red": "#dc3028",
  "stk-red-deep": "#a51d21",
  "stk-red-light": "#ff7461",
  "stk-yellow": "#ffc93c",
  "stk-yellow-deep": "#e59e00",
  "stk-green": "#22c55e",
  "stk-green-deep": "#138a43",
  "stk-blue": "#4cc3f0",
  "stk-blue-deep": "#1f8fc2",
  "stk-cream": "#fff4e2",
  "stk-grey": "#ddd6ce",
  "stk-grey-deep": "#a89f96",
  "stk-asphalt": "#3a3742",
  "stk-skin": "#ffd3b0",
  "stk-skin-deep": "#f0a97e",
  "stk-navy": "#24346b",
  "stk-navy-deep": "#172350",
} as const;

export type ThemeKey = keyof typeof THEME;

/** `:root { --bg: …; … }` for app/layout.tsx. */
export const themeCss = () => `:root{${Object.entries(THEME).map(([k, v]) => `--${k}:${v}`).join(";")}}`;
