import { imageFromUrl } from "./logo";
import { QRToolError, type ExportFormat, type QRResult } from "./types";

export async function exportQR(
  result: QRResult,
  format: ExportFormat,
): Promise<Blob> {
  if (format === "svg")
    return new Blob([result.svg], { type: "image/svg+xml" });
  const image = await imageFromUrl(result.previewUrl);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = result.settings.size;
  const context = canvas.getContext("2d");
  if (!context)
    throw new QRToolError(
      "download_failed",
      "Your browser could not prepare the image. Try the SVG download.",
    );
  context.imageSmoothingEnabled = false;
  context.drawImage(image, 0, 0);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(
              new QRToolError(
                "download_failed",
                "The PNG could not be prepared. Try the SVG download.",
              ),
            ),
      "image/png",
    ),
  );
}
export async function downloadQR(result: QRResult, format: ExportFormat) {
  const blob = await exportQR(result, format);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `ask-explore-qr.${format}`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Keep the object alive long enough for the browser to start its download.
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
