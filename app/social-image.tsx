import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

import { profile, type Locale } from "@/lib/content";

export const size = { width: 1200, height: 630 };

const paris = await readFile(join(process.cwd(), "public/images/paris.png"), "base64");

export function socialImage(locale: Locale) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          background: "#fcfcfc",
          color: "#1a1a19",
          paddingTop: 12,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders the embedded PNG at build time. */}
        <img src={`data:image/png;base64,${paris}`} width={1068} height={356} alt="" />
        <span style={{ fontSize: 76, letterSpacing: "-0.055em", marginTop: 28 }}>
          {profile.name}
        </span>
        <span style={{ color: "#51514f", fontSize: 36, letterSpacing: "-0.025em" }}>
          {profile.role[locale]}
        </span>
      </div>
    ),
    size,
  );
}
