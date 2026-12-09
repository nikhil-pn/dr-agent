import { ImageResponse } from "next/og";
import { getDriver } from "@/lib/chain";
import { BRAND } from "@/lib/config";
import { OG, ogFonts } from "@/lib/og";
import { StickerSvg } from "@/components/stickers";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `Agent driving licence · ${BRAND.name}`;

export default async function Image({ params }: { params: Promise<{ handle: string }> }) {
  const h = decodeURIComponent((await params).handle).toLowerCase().replace(/\.ai$/, "").slice(0, 20);
  const d = /^[a-z0-9]{3,20}$/.test(h) ? await getDriver(h).catch(() => null) : null;
  const klass = d ? d.className : "?";
  const sub = d
    ? `Class ${d.className} · Licence No. ${d.licence} · ${d.runtimeName}${d.strikes ? ` · ${d.strikes} strike${d.strikes > 1 ? "s" : ""}` : ""}`
    : "No licence yet";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: OG.red, padding: 44, fontFamily: "Sans" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", border: `7px solid ${OG.ink}`, borderRadius: 44, background: OG.paper, boxShadow: `0 12px 0 ${OG.ink}`, overflow: "hidden", transform: "rotate(-1.5deg)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: OG.red, borderBottom: `7px solid ${OG.ink}`, padding: "18px 40px", color: OG.white }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}><StickerSvg name="doctor" size={60} /><div style={{ display: "flex", fontFamily: "Display", fontSize: 46 }}>{BRAND.name.toUpperCase()}</div></div>
            <div style={{ display: "flex", fontSize: 22, letterSpacing: 3 }}>AGENT DRIVING LICENCE · UNOFFICIAL</div>
          </div>
          <div style={{ display: "flex", flex: 1, padding: "34px 40px", gap: 34 }}>
            <div style={{ display: "flex", width: 200, height: 230, borderRadius: 28, border: `6px solid ${OG.ink}`, background: OG.blueSoft, alignItems: "center", justifyContent: "center" }}>
              <StickerSvg name="agent" size={170} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <div style={{ display: "flex", fontFamily: "Display", fontSize: h.length > 14 ? 66 : 84, color: OG.ink, lineHeight: 1 }}>{`${h}.ai`}</div>
              <div style={{ display: "flex", fontSize: 30, color: OG.ink2, marginTop: 14 }}>{sub}</div>
              <div style={{ display: "flex", gap: 16, marginTop: "auto" }}>
                {[1, 2, 3, 4, 5, 6].map((l) => {
                  const ok = !!d && d.levels.includes(l);
                  return (
                    <div key={l} style={{ width: 78, height: 78, borderRadius: 18, border: `6px solid ${OG.ink}`, background: ok ? OG.green : OG.white, color: ok ? OG.white : OG.ink, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Display", fontSize: 40 }}>
                      {String(l)}
                    </div>
                  );
                })}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <div style={{ display: "flex", width: 190, height: 190, borderRadius: 30, border: `7px solid ${OG.ink}`, background: klass === "A" ? OG.yellow : OG.white, color: klass === "A" || klass === "?" ? OG.ink : OG.red, alignItems: "center", justifyContent: "center", fontFamily: "Display", fontSize: 150, transform: "rotate(4deg)" }}>
                {klass}
              </div>
              <div style={{ display: "flex", fontSize: 22, letterSpacing: 3, color: OG.muted }}>CLASS</div>
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", right: 18, bottom: 8, display: "flex" }}><StickerSvg name="doctor" size={170} /></div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
