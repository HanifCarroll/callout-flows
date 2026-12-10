import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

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
});
