import "server-only";
import { productionAnalyticsEnabled } from "@/lib/platform";
import { NextRequest, NextResponse } from "next/server";
import { backendHeaders } from "@/lib/api/backend-auth";
import {
  analyticsSecret,
  COOKIE,
  decodeSession,
  newSession,
  optedOut,
  requestOrigin,
  setSession,
} from "@/lib/analytics/session";
import { readBoundedJson } from "@/lib/security/read-json";
import { configuredApiUrl } from "@/lib/security/urls";
import { qrEventSchema } from "./events-schema";

const headers = { "Cache-Control": "private, no-store" };
// Matches the existing backend's per-process limiter. Keys are signed session IDs,
// never supplied by the browser body; the backend adds its own global/session limits.
const windows = new Map<string, { start: number; count: number }>();
function allowed(key: string) {
  const now = Date.now();
  if (windows.size >= 10000)
    for (const [id, entry] of windows)
      if (now - entry.start >= 60000) windows.delete(id);
  let entry = windows.get(key);
  if (!entry || now - entry.start >= 60000) {
    if (windows.size >= 10000 && !entry) return false;
    entry = { start: now, count: 0 };
    windows.set(key, entry);
  }
  return ++entry.count <= 120;
}
export async function handleQREvent(request: NextRequest) {
  if (
    request.headers.get("origin") !== requestOrigin(request) ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return new NextResponse(null, { status: 403, headers });
  if (
    !productionAnalyticsEnabled() ||
    request.nextUrl.origin !== "https://askandexplore.com" ||
    optedOut(request.headers)
  ) {
    const response = new NextResponse(null, { status: 204, headers });
    response.cookies.delete(COOKIE);
    return response;
  }
  if (
    request.headers.get("content-type")?.split(";", 1)[0] !== "application/json"
  )
    return new NextResponse(null, { status: 415, headers });
  let event;
  try {
    event = qrEventSchema.parse(
      await readBoundedJson(
        new Response(request.body, { headers: request.headers }),
        4096,
      ),
    );
  } catch {
    return new NextResponse(null, { status: 400, headers });
  }
  const secret = analyticsSecret(),
    api = configuredApiUrl(process.env.API_BASE_URL);
  if (!secret || !api) return new NextResponse(null, { status: 204, headers });
  const session =
    decodeSession(request.cookies.get(COOKIE)?.value, secret) ||
    newSession(null, null);
  if (!allowed(session.id))
    return new NextResponse(null, {
      status: 429,
      headers: { ...headers, "Retry-After": "60" },
    });
  // Set the cookie on retries too so subsequent events retain the same identity.
  const responseFor = (status: number, retry?: string) => {
    const response = new NextResponse(null, { status, headers });
    if (retry) response.headers.set("Retry-After", retry);
    setSession(
      response,
      session,
      secret,
      request.nextUrl.protocol === "https:",
    );
    return response;
  };
  try {
    const response = await fetch(`${api}/api/v1/analytics/tool-events`, {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      credentials: "omit",
      signal: AbortSignal.timeout(5000),
      headers: {
        ...backendHeaders(),
        "Content-Type": "application/json",
        "X-Analytics-Key": secret,
      },
      body: JSON.stringify({ ...event, session_id: session.id }),
    });
    if (response.status === 429) return responseFor(429, "60");
    return responseFor(response.status === 204 ? 204 : 503);
  } catch {
    return responseFor(503);
  }
}
