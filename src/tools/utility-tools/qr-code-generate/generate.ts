import { builtinLogoSvg } from "./builtin-logos";
import {
  DEFAULT_DESIGN,
  frameLayout,
  validateDesign,
  type QRDesign,
} from "./frames";
import { create } from "qrcode";
import { validateSettings } from "./settings";
import {
  QRToolError,
  type QRLogo,
  type QRResult,
  type QRSettings,
} from "./types";

export function generateQR(
  payload: string,
  requested: QRSettings,
  logo: QRLogo | null = null,
  requestedDesign: QRDesign = DEFAULT_DESIGN,
): QRResult {
  const settings = validateSettings({
    ...requested,
    has_logo: Boolean(logo),
    error_correction: logo ? "H" : requested.error_correction,
  });
  const design = validateDesign(requestedDesign);
  const frame = frameLayout(settings.size, design);
  let symbol: ReturnType<typeof create>;
  try {
    symbol = create(payload, {
      errorCorrectionLevel: settings.error_correction,
    });
  } catch {
    throw new QRToolError(
      "capacity_exceeded",
      "This content does not fit at the selected error correction level. Shorten it or choose a lower level without a logo.",
    );
  }
  const count = symbol.modules.size;
  const scale = Math.floor(frame.size / (count + settings.margin * 2));
  if (scale < 2)
    throw new QRToolError(
      "invalid_input",
      "Choose a larger export size for this amount of content (at least two pixels per QR module).",
    );
  const offset =
    Math.floor((frame.size - (count + settings.margin * 2) * scale) / 2) +
    settings.margin * scale;
  const offsetX = frame.x + offset,
    offsetY = frame.y + offset;
  const centerX = frame.x + frame.size / 2,
    centerY = frame.y + frame.size / 2;
  const paths: string[] = [];
  for (let y = 0; y < count; y++) {
    for (let x = 0; x < count; x++) {
      if (symbol.modules.get(y, x))
        paths.push(
          `M${offsetX + x * scale} ${offsetY + y * scale}h${scale}v${scale}h-${scale}z`,
        );
    }
  }
  let overlay = "";
  if (logo) {
    // Only use images normalized by loadLogo; never embed supplied SVG or URLs.
    if (
      (!logo.builtin &&
        !/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(
          logo.dataUrl ?? "",
        )) ||
      !Number.isFinite(logo.width) ||
      !Number.isFinite(logo.height) ||
      logo.width <= 0 ||
      logo.height <= 0
    )
      throw new QRToolError(
        "logo_invalid",
        "Choose a valid PNG, JPEG, or WebP logo.",
      );
    const cutout = Math.floor(count * scale * 0.18),
      side = Math.floor(count * scale * 0.14);
    const width =
      logo.width >= logo.height ? side : (side * logo.width) / logo.height;
    const height =
      logo.height >= logo.width ? side : (side * logo.height) / logo.width;
    const imageX = centerX - width / 2,
      imageY = centerY - height / 2;
    let mark: string;
    if (logo.builtin) {
      const body = builtinLogoSvg(logo.builtin);
      if (!body)
        throw new QRToolError("logo_invalid", "Choose a valid built-in logo.");
      mark = `<g transform="translate(${imageX} ${imageY}) scale(${width / 24} ${height / 24})">${body}</g>`;
    } else {
      mark = `<image x="${imageX}" y="${imageY}" width="${width}" height="${height}" href="${logo.dataUrl}"/>`;
    }
    overlay = `<rect x="${centerX - cutout / 2}" y="${centerY - cutout / 2}" width="${cutout}" height="${cutout}" fill="#ffffff"/>${mark}`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${settings.size}" height="${settings.size}" viewBox="0 0 ${settings.size} ${settings.size}"><rect width="100%" height="100%" fill="${settings.background}"/>${frame.decoration}<rect x="${frame.x}" y="${frame.y}" width="${frame.size}" height="${frame.size}" fill="${settings.background}"/><path fill="${settings.foreground}" d="${paths.join("")}"/>${overlay}</svg>`;
  return {
    svg,
    previewUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
    settings,
    moduleCount: count,
    design,
  };
}
