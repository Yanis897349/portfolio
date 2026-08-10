import { ImageResponse } from "next/og";

export const alt = "Yanis Kernoua, Software Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#ffffff",
          color: "#222222",
          padding: "58px 64px",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 24, color: "#555555" }}>
          <span style={{ fontWeight: 700, color: "#222222" }}>yanis kernoua</span>
          <span style={{ margin: "0 16px" }}>/</span>
          <span>github</span>
          <span style={{ margin: "0 16px" }}>/</span>
          <span>linkedin</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", width: 720 }}>
          <div style={{ fontSize: 36, lineHeight: 1.45 }}>
            I&apos;m a software engineer and Epitech student in Paris.
          </div>
          <div style={{ marginTop: 18, color: "#666666", fontSize: 29, lineHeight: 1.45 }}>
            I build full-stack applications, backend services, and systems-level software.
          </div>
        </div>
        <div style={{ display: "flex", color: "#777777", fontSize: 22 }}>
          Atlas / Boundary / Trace / Culprit / Raytracer
        </div>
      </div>
    ),
    size,
  );
}
