import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#6b0755",
        }}
      >
        <svg width="180" height="180" viewBox="0 0 64 64">
          <path
            fill="#ffffff"
            d="M24 12H48V18H43V39C43 47 38 52 30 52C24 52 19 49 17 44L23 41C24.5 44 27 46 30 46C34 46 36 43.5 36 39V18H24Z"
          />
        </svg>
      </div>
    ),
    size,
  );
}
