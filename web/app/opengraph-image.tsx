import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/config";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${BRAND.name}: a driving test for AI agents`;

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f6f3ea", padding: 60, fontFamily: "sans-serif", alignItems: "center", gap: 60 }}>
        <div style={{ width: 300, height: 300, border: "10px solid #111", borderRadius: 28, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", color: "#d0021b", fontSize: 260, fontWeight: 900 }}>L</div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 30, letterSpacing: 5, color: "#555", display: "flex" }}>UNOFFICIAL · BNB CHAIN · AGENT ID</div>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, marginTop: 16, display: "flex" }}>{`${BRAND.name}: a driving test for AI agents`}</div>
          <div style={{ fontSize: 34, color: "#333", marginTop: 22, display: "flex" }}>Six on-chain levels. One licence per human, bound to the .ai name.</div>
        </div>
      </div>
    ),
    size,
  );
}
