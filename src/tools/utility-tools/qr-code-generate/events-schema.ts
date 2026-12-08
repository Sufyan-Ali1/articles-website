import { z } from "zod";
import { settingsSchema } from "./settings";

export const qrEventSchema = z
  .object({
    event_id: z.string().uuid(),
    tool: z.literal("qr-generator"),
    action: z.enum(["opened", "generated", "download_clicked", "failed"]),
    operation_id: z.string().uuid().optional(),
    qr_type: z
      .enum([
        "url",
        "text",
        "wifi",
        "contact",
        "email",
        "phone",
        "sms",
        "whatsapp",
      ])
      .optional(),
    settings: settingsSchema.optional(),
    download_format: z.enum(["png", "svg"]).optional(),
    error_code: z
      .enum([
        "invalid_input",
        "capacity_exceeded",
        "generation_failed",
        "download_failed",
        "logo_invalid",
      ])
      .optional(),
    duration_ms: z.number().int().min(0).max(3_600_000).optional(),
  })
  .strict()
  .superRefine((event, ctx) => {
    const bad = (message: string) => ctx.addIssue({ code: "custom", message });
    if (event.action !== "opened" && (!event.operation_id || !event.qr_type))
      bad("Operation and QR type required");
    if (
      event.action === "opened" &&
      (event.operation_id || event.settings || event.duration_ms !== undefined)
    )
      bad("Opened event cannot include operation details");
    if (
      ["generated", "download_clicked"].includes(event.action) &&
      !event.settings
    )
      bad("Effective settings required");
    if (
      (event.action === "download_clicked") !==
      Boolean(event.download_format)
    )
      bad("Download format does not match action");
    if ((event.action === "failed") !== Boolean(event.error_code))
      bad("Error code does not match action");
    if (
      event.duration_ms !== undefined &&
      !["generated", "failed"].includes(event.action)
    )
      bad("Duration does not match action");
  });
export type QREvent = z.infer<typeof qrEventSchema>;
