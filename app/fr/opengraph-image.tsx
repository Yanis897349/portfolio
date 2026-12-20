import { socialImage } from "@/app/social-image";
import { profile } from "@/lib/content";

export { size } from "@/app/social-image";
export const contentType = "image/png";
export const alt = profile.title.fr;

export default function OpenGraphImage() {
  return socialImage("fr");
}
