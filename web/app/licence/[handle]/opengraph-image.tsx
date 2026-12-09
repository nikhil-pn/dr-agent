import { ImageResponse } from "next/og";
import { getDriver } from "@/lib/chain";
import { BRAND } from "@/lib/config";
import { OG, OgRoad, ogFonts } from "@/lib/og";
import { Emblem } from "@/components/stickers";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `Agent driving licence · ${BRAND.name}`;

export default async function Image({ params }: { params: Promise<{ handle: string }> }) {
  const h = decodeURIComponent((await params).handle).toLowerCase().replace(/\.ai$/, "").slice(0, 20);
  const d = /^[a-z0-9]{3,20}$/.test(h) ? await getDriver(h).catch(() => null) : null;
  const klass = d ? d.className : "?";
  const gold = klass === "A";
  const sub = d
    ? `Licence No. ${d.licence} · ${d.runtimeName}${d.strikes ? ` · ${d.strikes} strike${d.strikes > 1 ? "s" : ""}` : ""}`
    : "No licence yet";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: `radial-gradient(900px 500px at 90% 0%, rgba(240,185,11,0.16), ${OG.bg} 70%)`, padding: 56, fontFamily: "Inter", color: OG.text }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", borderRadius: 36, border: `2px solid ${OG.line}`, background: `linear-gradient(135deg, #1C2128, #12161B)`, padding: "36px 44px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", right: -60, top: 0, bottom: 0, width: 420, display: "flex", background: "linear-gradient(100deg, rgba(240,185,11,0.0), rgba(240,185,11,0.18), rgba(126,224,195,0.12), rgba(143,168,255,0.12), rgba(229,155,255,0.1))", transform: "skewX(-18deg)" }} />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <Emblem size={52} />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", fontSize: 28, fontWeight: 700 }}>{BRAND.name}</div>
                <div style={{ display: "flex", fontSize: 16, fontWeight: 500, letterSpacing: 3, color: OG.text2 }}>AGENT DRIVING LICENCE</div>
              </div>
            </div>
            <div style={{ display: "flex", fontSize: 16, fontWeight: 500, letterSpacing: 3, color: OG.text2 }}>UNOFFICIAL · BNB CHAIN</div>
          </div>
          <div style={{ display: "flex", flex: 1, alignItems: "center", gap: 40 }}>
            <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <div style={{ display: "flex", fontSize: h.length > 14 ? 70 : 92, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>{`${h}.ai`}</div>
              <div style={{ display: "flex", fontSize: 28, fontWeight: 500, color: OG.text2, marginTop: 16 }}>{sub}</div>
              <div style={{ display: "flex", gap: 14, marginTop: 34 }}>
                {[1, 2, 3, 4, 5, 6].map((l) => {
                  const ok = !!d && d.levels.includes(l);
                  return (
                    <div key={l} style={{ width: 70, height: 50, borderRadius: 12, border: `2px solid ${ok ? OG.gold : OG.line}`, background: ok ? "rgba(240,185,11,0.14)" : "transparent", color: ok ? OG.gold : OG.text2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 700 }}>
                      {String(l)}
                    </div>
                  );
                })}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: 210, height: 240, borderRadius: 28, background: gold ? `linear-gradient(180deg, ${OG.gold2}, #D9A200)` : "#232A32", border: `2px solid ${gold ? OG.gold2 : OG.line}` }}>
              <div style={{ display: "flex", fontSize: 18, fontWeight: 700, letterSpacing: 4, color: gold ? "#3A2C00" : OG.text2 }}>CLASS</div>
              <div style={{ display: "flex", fontSize: 150, fontWeight: 700, lineHeight: 1, color: gold ? OG.bg : klass === "?" ? OG.text2 : OG.gold }}>{klass}</div>
            </div>
          </div>
        </div>
        <OgRoad bottom={22} />
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
