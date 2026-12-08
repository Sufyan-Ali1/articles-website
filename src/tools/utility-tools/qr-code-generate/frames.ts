import { z } from "zod";
import { contrastRatio } from "./settings";
import { QRToolError } from "./types";

export const FRAME_STYLES = [
  { id: "none", label: "No frame" },
  { id: "outline", label: "Outline" },
  { id: "rounded", label: "Rounded" },
  { id: "corners", label: "Corners" },
  { id: "label-bottom", label: "Label below" },
  { id: "label-top", label: "Label above" },
] as const;
export type QRFrameStyle = (typeof FRAME_STYLES)[number]["id"];
export interface QRDesign {
  frame: QRFrameStyle;
  frame_color: string;
  frame_text: string;
}
export const DEFAULT_DESIGN: QRDesign = {
  frame: "none",
  frame_color: "#0865cc",
  frame_text: "SCAN ME",
};
const designSchema = z
  .object({
    frame: z.enum([
      "none",
      "outline",
      "rounded",
      "corners",
      "label-bottom",
      "label-top",
    ]),
    frame_color: z.string().regex(/^#[\da-f]{6}$/i),
    frame_text: z
      .string()
      .max(48)
      .refine(
        (text) =>
          Array.from(text).length <= 24 && !/[\x00-\x1f\x7f]/.test(text),
      ),
  })
  .strict();
export function validateDesign(design: QRDesign): QRDesign {
  const parsed = designSchema.safeParse(design);
  if (!parsed.success)
    throw new QRToolError(
      "invalid_input",
      "Choose a valid frame color and a one-line caption of up to 24 characters.",
    );
  return { ...parsed.data, frame_color: parsed.data.frame_color.toLowerCase() };
}
export function escapeSvgText(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
export function hasFrameLabel(frame: QRFrameStyle) {
  return frame === "label-bottom" || frame === "label-top";
}

// Decorations live outside the QR box. The complete quiet border stays inside it.
export function frameLayout(size: number, design: QRDesign) {
  if (design.frame === "none") return { x: 0, y: 0, size, decoration: "" };
  const inset = Math.ceil(size * 0.035),
    stroke = Math.max(2, Math.round(size * 0.007));
  const gap = Math.ceil(size * 0.025),
    outer = size - inset * 2;
  const radius =
    design.frame === "rounded"
      ? Math.round(size * 0.07)
      : Math.round(size * 0.025);
  let decoration = "";
  let boxSize = outer - (stroke + gap) * 2;
  let x = inset + stroke + gap,
    y = x;
  if (hasFrameLabel(design.frame)) {
    const labelHeight = Math.round(size * 0.12);
    boxSize = outer - labelHeight - (stroke + gap) * 2;
    x = Math.floor((size - boxSize) / 2);
    y = inset + stroke + gap + (design.frame === "label-top" ? labelHeight : 0);
    const bandY =
      design.frame === "label-top" ? inset : size - inset - labelHeight;
    const textColor =
      contrastRatio("#ffffff", design.frame_color) >=
      contrastRatio("#000000", design.frame_color)
        ? "#ffffff"
        : "#000000";
    const text = design.frame_text.trim() || "SCAN ME";
    const fontSize = Math.min(
      Math.round(size * 0.045),
      Math.floor((outer * 0.82) / Math.max(1, Array.from(text).length) / 0.72),
    );
    decoration = `<rect x="${inset}" y="${inset}" width="${outer}" height="${outer}" rx="${radius}" fill="${design.frame_color}"/><rect x="${inset + stroke}" y="${inset + stroke + (design.frame === "label-top" ? labelHeight : 0)}" width="${outer - stroke * 2}" height="${outer - labelHeight - stroke * 2}" rx="${radius * 0.6}" fill="#ffffff"/><text x="${size / 2}" y="${bandY + labelHeight / 2}" text-anchor="middle" dominant-baseline="central" font-family="Arial,Helvetica,sans-serif" font-size="${fontSize}" font-weight="700" fill="${textColor}">${escapeSvgText(text)}</text>`;
  } else if (design.frame === "corners") {
    const edge = inset,
      far = size - inset,
      arm = Math.round(size * 0.15);
    decoration = `<path d="M${edge} ${edge + arm}V${edge}h${arm}M${far - arm} ${edge}h${arm}v${arm}M${far} ${far - arm}v${arm}h-${arm}M${edge + arm} ${far}H${edge}v-${arm}" fill="none" stroke="${design.frame_color}" stroke-width="${stroke}" stroke-linecap="round"/>`;
  } else {
    decoration = `<rect x="${inset}" y="${inset}" width="${outer}" height="${outer}" rx="${design.frame === "rounded" ? radius : 0}" fill="none" stroke="${design.frame_color}" stroke-width="${stroke}"/>`;
  }
  return { x, y, size: boxSize, decoration };
}
