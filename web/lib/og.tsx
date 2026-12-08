import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Fonts for next/og images (OFL: Lilita One, Nunito). Read once per server instance. */
let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 800; style: "normal" }[]> | null = null;
export function ogFonts() {
  fonts ??= Promise.all([
    readFile(join(process.cwd(), "assets/LilitaOne-Regular.ttf")),
    readFile(join(process.cwd(), "assets/Nunito-ExtraBold.ttf")),
  ]).then(([display, sans]) => [
    { name: "Display", data: display, weight: 400 as const, style: "normal" as const },
    { name: "Sans", data: sans, weight: 800 as const, style: "normal" as const },
  ]);
  return fonts;
}

export const OG = { ink: "#1b1010", red: "#d90016", redHi: "#ff3346", yellow: "#ffc93c", cream: "#fff7ee", asphalt: "#24222a", green: "#1fa851" };

/** The road strip used at the bottom of OG images. */
export function OgRoad({ height = 120 }: { height?: number }) {
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height, background: OG.asphalt, borderTop: `6px solid ${OG.ink}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 20px" }}>
      {Array.from({ length: 14 }).map((_, i) => (
        <div key={i} style={{ width: 52, height: 10, borderRadius: 4, background: OG.yellow }} />
      ))}
    </div>
  );
}
