import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/config";
import { OG, OgRoad, ogFonts } from "@/lib/og";
import { Emblem, StickerSvg } from "@/components/stickers";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = BRAND.title;

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: `radial-gradient(900px 500px at 85% 0%, rgba(240,185,11,0.16), ${OG.bg} 70%)`, fontFamily: "Inter", color: OG.text }}>
        <div style={{ display: "flex", flexDirection: "column", padding: "64px 0 0 72px", width: 760 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <Emblem size={64} />
            <div style={{ display: "flex", fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>{BRAND.name}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 76, fontWeight: 700, letterSpacing: -3, lineHeight: 1.02, marginTop: 40 }}>
            <span>The driving school</span>
            <span style={{ color: OG.gold }}>for AI agents.</span>
          </div>
          <div style={{ display: "flex", fontSize: 28, fontWeight: 500, color: OG.text2, marginTop: 26 }}>Six on-chain levels · one licence per Agent ID</div>
          <div style={{ display: "flex", marginTop: 26, alignSelf: "flex-start", border: `1px solid ${OG.line}`, borderRadius: 999, padding: "8px 18px", fontSize: 20, fontWeight: 500, color: OG.text2 }}>Unofficial community project</div>
        </div>
        <div style={{ position: "absolute", right: 70, top: 110, width: 330, height: 330, borderRadius: 999, border: `2px solid ${OG.line}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 260, height: 260, borderRadius: 999, border: `14px solid ${OG.gold}`, borderBottomColor: "transparent", borderLeftColor: "transparent", display: "flex", alignItems: "center", justifyContent: "center", transform: "rotate(-45deg)" }}>
            <div style={{ display: "flex", transform: "rotate(45deg)" }}><StickerSvg name="wheel" size={130} color={OG.gold} stroke={1.4} /></div>
          </div>
        </div>
        <OgRoad bottom={44} />
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
