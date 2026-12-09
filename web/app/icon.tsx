import { ImageResponse } from "next/og";
import { Emblem } from "@/components/stickers";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** Favicon: the Dr. Agent emblem. */
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "transparent" }}>
        <Emblem size={64} />
      </div>
    ),
    size,
  );
}
