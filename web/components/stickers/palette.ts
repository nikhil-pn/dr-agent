import { THEME as T } from "@/lib/theme";

/** Sticker palette, read from lib/theme.ts (the one palette file). Literal hex so the same art renders in OG images too. */
export const P = {
  ink: T.ink,
  white: T.white,
  red: T["stk-red"],
  redDeep: T["stk-red-deep"],
  redLight: T["stk-red-light"],
  yellow: T["stk-yellow"],
  yellowDeep: T["stk-yellow-deep"],
  green: T["stk-green"],
  greenDeep: T["stk-green-deep"],
  blue: T["stk-blue"],
  blueDeep: T["stk-blue-deep"],
  cream: T["stk-cream"],
  grey: T["stk-grey"],
  greyDeep: T["stk-grey-deep"],
  asphalt: T["stk-asphalt"],
  skin: T["stk-skin"],
  skinDeep: T["stk-skin-deep"],
  navy: T["stk-navy"],
  navyDeep: T["stk-navy-deep"],
} as const;
