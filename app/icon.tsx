import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default async function Icon() {
  const avatar = await readFile(join(process.cwd(), "public/images/avatar.jpg"), "base64");
  return new ImageResponse(
    <img src={`data:image/jpeg;base64,${avatar}`} {...size} alt="" style={{ borderRadius: "50%" }} />,
    size,
  );
}
