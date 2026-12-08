import { qrEventSchema, type QREvent } from "./events-schema";

let pending: Promise<unknown> = Promise.resolve();
export function trackQREvent(
  event: Omit<QREvent, "event_id" | "tool">,
  enabled = false,
) {
  if (
    !enabled ||
    typeof location === "undefined" ||
    location.origin !== "https://askandexplore.com" ||
    typeof navigator === "undefined" ||
    navigator.doNotTrack === "1" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl
  )
    return;
  const parsed = qrEventSchema.safeParse({
    ...event,
    tool: "qr-generator",
    event_id: crypto.randomUUID(),
  });
  if (!parsed.success) return;
  const body = JSON.stringify(parsed.data);
  pending = pending
    .catch(() => undefined)
    .then(async () => {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await fetch("/api/tools/qr-code-generator/events", {
            method: "POST",
            credentials: "same-origin",
            keepalive: true,
            headers: { "Content-Type": "application/json" },
            body,
            signal: AbortSignal.timeout(5000),
          });
          if (response.ok || response.status < 500) return;
        } catch {
          /* Best effort; never block the tool or expose input in errors. */
        }
      }
    });
}
