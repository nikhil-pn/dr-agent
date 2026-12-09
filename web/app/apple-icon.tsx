import { ImageResponse } from "next/og";
import { Emblem } from "@/components/stickers";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0B0E11" }}>
        <Emblem size={150} />
      </div>
    ),
    size,
  );
}
