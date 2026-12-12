import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { buildUpstreamHeaders, proxyPosthogRequest, resolvePosthogUpstream } from "./posthogProxy";

describe("callout-flows public worker", () => {
  it("returns public-demo health status", async () => {
    const res = await SELF.fetch("https://demo-map.hanifcarroll.com/api/health");
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
    const body = (await res.json()) as { ok: boolean; app: string; mode: string };
    expect(body).toEqual({ ok: true, app: "callout-flows", mode: "public-demo" });
  });

  it("returns 404 for unknown /api routes", async () => {
    const res = await SELF.fetch("https://demo-map.hanifcarroll.com/api/unknown");
    expect(res.status).toBe(404);
    const body = (await res.json()) as { error: string };
    expect(body).toEqual({ error: "not_found" });
  });

  it("serves robots.txt and sitemap.xml for Google Search Console", async () => {
    const robots = await SELF.fetch("https://demo-map.hanifcarroll.com/robots.txt");
    expect(robots.status).toBe(200);
    expect(await robots.text()).toContain("Sitemap: https://demo-map.hanifcarroll.com/sitemap.xml");

    const sitemap = await SELF.fetch("https://demo-map.hanifcarroll.com/sitemap.xml");
    expect(sitemap.status).toBe(200);
    expect(await sitemap.text()).toContain("https://demo-map.hanifcarroll.com/");
  });

  it("routes /_m/static/* to us-assets and /_m/* to us.i.posthog.com without cookies or auth headers", async () => {
    expect(resolvePosthogUpstream("/_m/static/array.js")).toBe(
      "https://us-assets.i.posthog.com/static/array.js",
    );
    expect(resolvePosthogUpstream("/_m/e/", "?ip=1")).toBe("https://us.i.posthog.com/e/?ip=1");

    const headers = buildUpstreamHeaders(
      new Headers({
        Cookie: "ph_secret=1",
        Authorization: "Bearer secret",
        Origin: "https://demo-map.hanifcarroll.com",
        Referer: "https://demo-map.hanifcarroll.com/secret",
        "CF-Connecting-IP": "1.2.3.4",
      }),
      new URL("https://demo-map.hanifcarroll.com/_m/e/"),
    );
    expect(headers.get("cookie")).toBeNull();
    expect(headers.get("authorization")).toBeNull();
    expect(headers.get("origin")).toBeNull();
    expect(headers.get("referer")).toBeNull();
    expect(headers.get("x-forwarded-for")).toBe("1.2.3.4");

    let capturedUrl = "";
    const proxied = await proxyPosthogRequest(
      new Request("https://demo-map.hanifcarroll.com/_m/e/?ip=1", { method: "POST", body: "{}" }),
      async (input) => {
        capturedUrl = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
        return new Response("ok", {
          status: 200,
          headers: { "Set-Cookie": "track=bad", "Content-Type": "text/plain" },
        });
      },
    );
    expect(capturedUrl).toBe("https://us.i.posthog.com/e/?ip=1");
    expect(proxied.status).toBe(200);
    expect(proxied.headers.get("set-cookie")).toBeNull();

    const rejected = await proxyPosthogRequest(
      new Request("https://demo-map.hanifcarroll.com/_m/e/", { method: "DELETE" }),
    );
    expect(rejected.status).toBe(405);
  });

  it("serves canonical, complete Open Graph metadata, description <= 155 chars, outgoing links, and og-card.png", async () => {
    const res = await SELF.fetch("https://demo-map.hanifcarroll.com/");
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('<link rel="canonical" href="https://demo-map.hanifcarroll.com/" />');
    expect(html).toContain('<meta property="og:type" content="website" />');
    expect(html).toContain('<meta property="og:url" content="https://demo-map.hanifcarroll.com/" />');
    expect(html).toContain('<meta property="og:image" content="https://demo-map.hanifcarroll.com/og-card.png" />');
    expect(html).toContain('href="https://www.hanifcarroll.com/projects/callout-flows/"');
    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/);
    expect(descMatch).not.toBeNull();
    expect((descMatch?.[1] ?? "").length).toBeGreaterThan(0);
    expect((descMatch?.[1] ?? "").length).toBeLessThanOrEqual(155);

    const ogImg = await SELF.fetch("https://demo-map.hanifcarroll.com/og-card.png");
    expect(ogImg.status).toBe(200);
    expect(ogImg.headers.get("Content-Type")).toContain("image/png");
  });
});
