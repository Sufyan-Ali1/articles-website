import { nonProductionHostname } from "@/lib/platform";
import { NextResponse, type NextRequest } from "next/server";
import { backendHeaders } from "@/lib/api/backend-auth";
import { configuredApiUrl } from "@/lib/security/urls";
import { readBoundedJson } from "@/lib/security/read-json";
import { parseFilters, type SearchParams } from "@/lib/utils/filters";
import { isPublishedArticle } from "@/lib/utils/article-publication";
import { reportApiFailure } from "@/lib/api/diagnostics";

function missing(request: NextRequest) {
  // Rewrite to an unmatched route to reuse the normal recovery UI. The status
  // is decided before a Suspense boundary can commit a 200 response.
  const response = NextResponse.rewrite(
    new URL("/__missing-content", request.url),
    { status: 404 },
  );
  response.headers.set("X-Robots-Tag", "noindex");
  response.headers.set("Cache-Control", "no-store");
  return response;
}

async function inspect(path: string) {
  const origin = configuredApiUrl(process.env.API_BASE_URL);
  if (!origin) return null;
  return fetch(`${origin}/api/v1/${path}`, {
    headers: backendHeaders(),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
}

export async function proxy(request: NextRequest) {
  const startedAt = Date.now();
  if (request.nextUrl.pathname.startsWith("/cached-archive/")) {
    // OpenNext's self-reference queue regenerates the internal route with the
    // build's secret Next prerender token. Public requests cannot use this path.
    if (
      request.method === "HEAD" &&
      process.env.NEXT_PREVIEW_MODE_ID &&
      request.headers.get("x-prerender-revalidate") ===
        process.env.NEXT_PREVIEW_MODE_ID
    )
      return NextResponse.next();
    return missing(request);
  }
  if (nonProductionHostname(request.nextUrl.hostname)) {
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    // Do not let a host-specific indexing directive enter a shared HTML cache.
    response.headers.set("Cache-Control", "private, no-store");
    if (
      !/^\/(?:articles(?:\/[^/]+)?|category\/[^/]+)$/.test(
        request.nextUrl.pathname,
      )
    )
      return response;
    const result = cachePublicArchive(
      request,
      await inspectContent(request, startedAt),
    );
    result.headers.set("X-Robots-Tag", "noindex, nofollow");
    result.headers.set("Cache-Control", "private, no-store");
    return result;
  }
  return cachePublicArchive(request, await inspectContent(request, startedAt));
}

// Next cannot statically render a route that reads searchParams. Route only
// unfiltered archives to the same UI with fixed params; filtered/paged views
// continue through the request-time route. The browser URL/canonical stay public.
function cachePublicArchive(request: NextRequest, response: NextResponse) {
  if (
    !response.headers.has("x-middleware-next") ||
    !["GET", "HEAD"].includes(request.method)
  )
    return response;
  // Filter forms submit empty fields and explicit defaults. These still show
  // the first unfiltered page; do not force SSR just because they have a query.
  // Keep unknown parameters and layout/topic selections on the dynamic route.
  const defaults: Record<string, string> = {
    search: "",
    category: "",
    article_type: "",
    tag: "",
    page: "1",
    sort: "-published_at",
    view: "grid",
  };
  if (
    [...request.nextUrl.searchParams].some(
      ([key, value]) =>
        key !== "_rsc" &&
        (!Object.hasOwn(defaults, key) || value !== defaults[key]),
    )
  )
    return response;
  if (!/^\/(?:articles|category\/[^/]+)$/.test(request.nextUrl.pathname))
    return response;
  // NextURL normalizes loopback hosts to localhost. Preserve the actual Host
  // so OpenNext recognizes this as an internal rewrite during local preview.
  const target = new URL(request.url);
  target.host = request.headers.get("host") || target.host;
  target.pathname = `/cached-archive${request.nextUrl.pathname}`;
  for (const key of Object.keys(defaults)) target.searchParams.delete(key);
  return NextResponse.rewrite(target);
}

async function inspectContent(request: NextRequest, startedAt: number) {
  if (!["GET", "HEAD"].includes(request.method)) return NextResponse.next();
  const match = /^\/(articles|category)\/([^/]+)$/.exec(
    request.nextUrl.pathname,
  );
  if (!match && request.nextUrl.pathname !== "/articles")
    return NextResponse.next();
  const article = match?.[1] === "articles";
  const category = match?.[1] === "category" ? match[2] : undefined;
  try {
    if (match) {
      const slug = match[2];
      if (
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
        slug.length > (article ? 350 : 180)
      )
        return missing(request);
      const response = await inspect(
        `${article ? "articles" : "categories"}/${encodeURIComponent(slug)}`,
      );
      if (response?.status === 404 || response?.status === 410) {
        await response.body?.cancel();
        return missing(request);
      }
      if (response?.ok && article) {
        // A successful API response can still describe a draft or scheduled story.
        // Check publication before serving previously generated HTML.
        const body = (await readBoundedJson(response)) as {
          data?: { published_at?: unknown };
        };
        if (
          body.data &&
          (body.data.published_at === null ||
            typeof body.data.published_at === "string") &&
          !isPublishedArticle({ published_at: body.data.published_at })
        )
          return missing(request);
      } else if (response?.ok && category) {
        const body = (await readBoundedJson(response, 256 * 1024)) as {
          data?: { is_active?: unknown };
        };
        if (body.data?.is_active === false) return missing(request);
      } else {
        // Do not decode unsuccessful upstream responses.
        await response?.body?.cancel();
      }
    }
    if (!article) {
      const params: SearchParams = {};
      for (const key of request.nextUrl.searchParams.keys()) {
        const values = request.nextUrl.searchParams.getAll(key);
        params[key] = values.length === 1 ? values[0] : values;
      }
      const filters = {
        ...parseFilters(params),
        ...(category ? { category } : {}),
      };
      if ((filters.page || 1) > 1) {
        // Fetch one summary to obtain the total, rather than a full archive.
        const query = new URLSearchParams(
          Object.entries({ ...filters, page: 1, page_size: 1 })
            .filter(([, v]) => v !== undefined)
            .map(([k, v]) => [k, String(v)]),
        );
        const response = await inspect(`articles?${query}`);
        if (response?.ok) {
          const body = (await readBoundedJson(response, 256 * 1024)) as {
            meta?: { total?: unknown };
          };
          const total = body.meta?.total;
          if (
            typeof total === "number" &&
            Number.isSafeInteger(total) &&
            total >= 0 &&
            filters.page! > Math.max(1, Math.ceil(total / 12))
          )
            return missing(request);
        } else {
          await response?.body?.cancel();
        }
      }
    }
  } catch (error) {
    reportApiFailure("content-status", "proxy", startedAt, error);
    // A timeout/configuration/upstream failure does not prove content is missing.
    // Let the route's normal error/recovery handling resolve it.
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/cached-archive/:path*",
    "/articles",
    "/articles/:slug",
    "/category/:slug",
    {
      source: "/((?!api/|_next/static|_next/image|images/|favicon.ico).*)",
      has: [
        {
          type: "host",
          value:
            "(?:localhost|.*\\.localhost|127\\.0\\.0\\.1|\\[::1\\]|(?:.*\\.)?workers\\.dev)(?::[0-9]+)?",
        },
      ],
    },
  ],
};
