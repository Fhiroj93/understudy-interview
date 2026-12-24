import { size, socialImage } from "@/lib/social-image";

export { size };
export const contentType = "image/png";
export const alt = "A theatre stage with a closed curtain. On it stands: Tonight the part of software engineer is played by you.";

export default function Image() {
  return socialImage();
}
