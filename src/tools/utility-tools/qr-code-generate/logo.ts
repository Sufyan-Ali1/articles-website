import { MAX_LOGO_BYTES } from "./config";
import { QRToolError, type QRLogo } from "./types";

export function imageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () =>
      reject(
        new QRToolError(
          "logo_invalid",
          "This image could not be read. Choose a PNG, JPEG, or WebP image.",
        ),
      );
    image.src = url;
  });
}
export async function loadLogo(file: File): Promise<QRLogo> {
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > MAX_LOGO_BYTES ||
    file.size === 0
  )
    throw new QRToolError(
      "logo_invalid",
      "Choose a PNG, JPEG, or WebP logo smaller than 2 MB.",
    );
  const url = URL.createObjectURL(file);
  try {
    const image = await imageFromUrl(url);
    if (
      image.naturalWidth > 4096 ||
      image.naturalHeight > 4096 ||
      image.naturalWidth < 1 ||
      image.naturalHeight < 1
    )
      throw new QRToolError(
        "logo_invalid",
        "Choose a logo no larger than 4096 × 4096 pixels.",
      );
    const ratio = Math.min(
      1,
      256 / Math.max(image.naturalWidth, image.naturalHeight),
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
    const context = canvas.getContext("2d");
    if (!context)
      throw new QRToolError(
        "logo_invalid",
        "Your browser could not process this logo.",
      );
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return {
      dataUrl: canvas.toDataURL("image/png"),
      width: canvas.width,
      height: canvas.height,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}
