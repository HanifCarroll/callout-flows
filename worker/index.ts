import type { Env } from "./env";
import { PROXY_PREFIX, proxyPosthogRequest } from "./posthogProxy";

function applyStandardHeaders(headers: Headers, pathname: string) {
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  if (pathname.startsWith("/shots/")) {
    headers.set("Cache-Control", "public, max-age=86400");
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === PROXY_PREFIX || pathname.startsWith(`${PROXY_PREFIX}/`)) {
      return proxyPosthogRequest(request);
    }

    if (pathname === "/api/health" && request.method === "GET") {
      return new Response(
        JSON.stringify({ ok: true, app: "callout-flows", mode: "public-demo" }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json; charset=UTF-8",
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
          },
        },
      );
    }

    if (pathname.startsWith("/api/")) {
      return new Response(JSON.stringify({ error: "not_found" }), {
        status: 404,
        headers: {
          "Content-Type": "application/json; charset=UTF-8",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    const assetRes = await env.ASSETS.fetch(request);
    if (assetRes.status === 404 && !pathname.includes(".")) {
      const indexRes = await env.ASSETS.fetch(new Request(new URL("/index.html", url), request));
      const headers = new Headers(indexRes.headers);
      applyStandardHeaders(headers, "/index.html");
      return new Response(indexRes.body, {
        status: indexRes.status,
        statusText: indexRes.statusText,
        headers,
      });
    }

    const headers = new Headers(assetRes.headers);
    applyStandardHeaders(headers, pathname);
    return new Response(assetRes.body, {
      status: assetRes.status,
      statusText: assetRes.statusText,
      headers,
    });
  },
};
