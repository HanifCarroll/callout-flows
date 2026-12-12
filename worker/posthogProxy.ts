export const PROXY_PREFIX = "/_m";

const ALLOWED_METHODS = new Set(["GET", "POST", "HEAD", "OPTIONS"]);
const STRIPPED_HEADERS = new Set([
  "authorization",
  "cookie",
  "host",
  "origin",
  "referer",
  "x-forwarded-host",
]);

export function resolvePosthogUpstream(pathname: string, search = ""): string | null {
  if (pathname !== PROXY_PREFIX && !pathname.startsWith(`${PROXY_PREFIX}/`)) {
    return null;
  }
  const suffix = pathname.slice(PROXY_PREFIX.length) || "/";
  const host = suffix.startsWith("/static/")
    ? "https://us-assets.i.posthog.com"
    : "https://us.i.posthog.com";
  return `${host}${suffix}${search}`;
}

export function buildUpstreamHeaders(incoming: Headers, requestUrl: URL): Headers {
  const headers = new Headers();
  for (const [key, value] of incoming.entries()) {
    if (!STRIPPED_HEADERS.has(key.toLowerCase())) {
      headers.set(key, value);
    }
  }
  const clientIp = incoming.get("cf-connecting-ip");
  if (clientIp) {
    headers.set("x-forwarded-for", clientIp);
  }
  headers.set("x-forwarded-host", requestUrl.host);
  headers.set("x-forwarded-proto", "https");
  return headers;
}

export async function proxyPosthogRequest(
  request: Request,
  fetcher: typeof fetch = globalThis.fetch,
): Promise<Response> {
  const url = new URL(request.url);
  const upstream = resolvePosthogUpstream(url.pathname, url.search);
  if (!upstream) {
    return new Response("Not Found", { status: 404 });
  }
  if (!ALLOWED_METHODS.has(request.method)) {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  let proxied: Response;
  try {
    proxied = await fetcher(upstream, {
      method: request.method,
      headers: buildUpstreamHeaders(request.headers, url),
      ...(hasBody ? { body: request.body } : {}),
      redirect: "manual",
    });
  } catch {
    return new Response("Bad Gateway", { status: 502 });
  }

  const responseHeaders = new Headers(proxied.headers);
  responseHeaders.delete("set-cookie");
  return new Response(proxied.body, {
    status: proxied.status,
    statusText: proxied.statusText,
    headers: responseHeaders,
  });
}
