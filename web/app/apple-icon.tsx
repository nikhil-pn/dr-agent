import { ImageResponse } from "next/og";
import { StickerSvg } from "@/components/stickers";
import { THEME } from "@/lib/theme";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: THEME.red }}>
        <StickerSvg name="doctor" size={150} />
      </div>
    ),
    size,
  );
}
