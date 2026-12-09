import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Fonts for next/og images (Inter, OFL). Read once per server instance. */
let fonts: Promise<{ name: string; data: Buffer; weight: 500 | 700; style: "normal" }[]> | null = null;
export function ogFonts() {
  fonts ??= Promise.all([
    readFile(join(process.cwd(), "assets/Inter-Bold.ttf")),
    readFile(join(process.cwd(), "assets/Inter-Medium.ttf")),
  ]).then(([bold, medium]) => [
    { name: "Inter", data: bold, weight: 700 as const, style: "normal" as const },
    { name: "Inter", data: medium, weight: 500 as const, style: "normal" as const },
  ]);
  return fonts;
}

export const OG = { bg: "#0B0E11", card: "#161A1F", line: "#2B3139", text: "#EAECEF", text2: "#A3A8B4", gold: "#F0B90B", gold2: "#FCD535", green: "#2EBD85", red: "#F6465D" };

/** Yellow road dashes along the bottom of OG images. */
export function OgRoad({ bottom = 40 }: { bottom?: number }) {
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom, height: 6, display: "flex", gap: 34, paddingLeft: 20 }}>
      {Array.from({ length: 18 }).map((_, i) => (
        <div key={i} style={{ width: 34, height: 6, borderRadius: 3, background: OG.gold, opacity: 0.5 }} />
      ))}
    </div>
  );
}
