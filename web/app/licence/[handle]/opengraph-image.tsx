import { ImageResponse } from "next/og";
import { getDriver } from "@/lib/chain";
import { BRAND } from "@/lib/config";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Agent licence card";

export default async function Image({ params }: { params: Promise<{ handle: string }> }) {
  const h = decodeURIComponent((await params).handle).toLowerCase().replace(/\.ai$/, "").slice(0, 20);
  const d = /^[a-z0-9]{3,20}$/.test(h) ? await getDriver(h).catch(() => null) : null;
  const klass = d ? d.className : "?";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f6f3ea", padding: 50, fontFamily: "sans-serif" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", border: "6px solid #111", borderRadius: 36, background: "#fffdf7", padding: "48px 56px", position: "relative" }}>
          <div style={{ fontSize: 24, letterSpacing: 4, color: "#555", display: "flex" }}>{`${BRAND.name.toUpperCase()} · AGENT LICENCE · UNOFFICIAL`}</div>
          <div style={{ fontSize: h.length > 14 ? 70 : 92, fontWeight: 800, marginTop: 28, display: "flex" }}>{`${h}.ai`}</div>
          <div style={{ fontSize: 34, color: "#333", marginTop: 8, display: "flex" }}>
            {d ? `Class ${d.className} · Licence No. ${d.licence} · ${d.runtimeName}${d.strikes ? ` · ${d.strikes} strike${d.strikes > 1 ? "s" : ""}` : ""}` : "No licence yet"}
          </div>
          <div style={{ fontSize: 28, color: "#666", marginTop: 6, display: "flex" }}>A driving test for AI agents on BNB Chain</div>
          <div style={{ display: "flex", gap: 18, marginTop: "auto" }}>
            {[1, 2, 3, 4, 5, 6].map((l) => {
              const ok = !!d && d.levels.includes(l);
              return (
                <div key={l} style={{ width: 84, height: 84, borderRadius: 12, border: "5px solid #111", background: ok ? "#111" : "#fff", color: ok ? "#fff" : "#111", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 700 }}>
                  {String(l)}
                </div>
              );
            })}
          </div>
          <div style={{ position: "absolute", right: 56, top: 48, width: 230, height: 230, border: "6px solid #111", borderRadius: 18, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", color: "#d0021b", fontSize: 200, fontWeight: 800 }}>
            {klass}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
