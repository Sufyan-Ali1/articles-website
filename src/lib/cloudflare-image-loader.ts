import type { ImageLoaderProps } from "next/image";
import { isPublicationImage } from "./security/urls";

// Reuse the existing publication image provider; no Cloudflare Images service.
// Other approved images are served directly, never proxied through a new endpoint.
export default function imageLoader({ src, width, quality }: ImageLoaderProps) {
  if (!isPublicationImage(src)) return src;
  return src.replace(
    "/image/upload/",
    `/image/upload/f_auto,q_${quality || 75},c_limit,w_${width}/`,
  );
}
