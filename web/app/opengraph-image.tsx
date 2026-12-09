import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/config";
import { OG, OgRoad, ogFonts } from "@/lib/og";
import { StickerSvg } from "@/components/stickers";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = BRAND.title;

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: `linear-gradient(160deg, ${OG.redHi} 0%, ${OG.red} 45%, ${OG.redDeep} 100%)`, fontFamily: "Sans" }}>
        <div style={{ display: "flex", flexDirection: "column", padding: "46px 0 0 70px", width: 680 }}>
          <div style={{ display: "flex", alignSelf: "flex-start", background: OG.white, color: OG.ink, border: `4px solid ${OG.ink}`, borderRadius: 999, padding: "8px 22px", fontSize: 26 }}>
            Unofficial · BNB Chain · Agent ID
          </div>
          <div style={{ display: "flex", fontFamily: "Display", fontSize: 132, color: OG.white, marginTop: 18, lineHeight: 1, textShadow: `0 8px 0 ${OG.redDeep}` }}>{BRAND.name}</div>
          <div style={{ display: "flex", fontFamily: "Display", fontSize: 60, color: OG.yellow, marginTop: 8, lineHeight: 1.02, width: 560, textShadow: `0 5px 0 ${OG.redDeep}` }}>{BRAND.tagline}</div>
          <div style={{ display: "flex", fontSize: 28, color: OG.white, marginTop: 18, lineHeight: 1.3 }}>Six on-chain levels · one licence per Agent ID</div>
        </div>
        <div style={{ position: "absolute", right: 110, top: 36, display: "flex" }}><StickerSvg name="emblem" size={340} /></div>
        <div style={{ position: "absolute", right: 36, top: 330, display: "flex" }}><StickerSvg name="trafficLight" size={130} /></div>
        <OgRoad height={110} />
        <div style={{ position: "absolute", left: 560, bottom: 36, display: "flex" }}><StickerSvg name="car" size={230} /></div>
        <div style={{ position: "absolute", left: 70, bottom: 40, display: "flex" }}><StickerSvg name="flag" size={100} /></div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
