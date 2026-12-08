import { z } from "zod";
import { QRToolError, type QRSettings } from "./types";

export const settingsSchema = z
  .object({
    foreground: z.string().regex(/^#[\da-f]{6}$/i),
    background: z.string().regex(/^#[\da-f]{6}$/i),
    size: z.number().int().min(128).max(4096),
    error_correction: z.enum(["L", "M", "Q", "H"]),
    margin: z.number().int().min(4).max(16),
    has_logo: z.boolean(),
  })
  .strict()
  .refine((s) => !s.has_logo || s.error_correction === "H");

function luminance(hex: string) {
  const rgb = [1, 3, 5]
    .map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}
export function contrastRatio(foreground: string, background: string) {
  const a = luminance(foreground),
    b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
export function validateSettings(settings: QRSettings): QRSettings {
  const parsed = settingsSchema.safeParse(settings);
  if (!parsed.success)
    throw new QRToolError(
      "invalid_input",
      "Check your QR size, colors, margin, and error correction settings.",
    );
  if (
    contrastRatio(settings.foreground, settings.background) < 4.5 ||
    luminance(settings.foreground) >= luminance(settings.background)
  )
    throw new QRToolError(
      "invalid_input",
      "Choose a darker foreground and a lighter background with stronger contrast.",
    );
  return {
    ...parsed.data,
    foreground: parsed.data.foreground.toLowerCase(),
    background: parsed.data.background.toLowerCase(),
  };
}
