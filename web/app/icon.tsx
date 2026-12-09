import { ImageResponse } from "next/og";
import { StickerSvg } from "@/components/stickers";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** Favicon: the Dr. Agent examiner sticker. */
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "transparent" }}>
        <StickerSvg name="doctor" size={64} />
      </div>
    ),
    size,
  );
}
