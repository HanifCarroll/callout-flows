import type { CaptureResult } from "posthog-js";
import { describe, expect, it } from "vitest";
import { normalizeReferrerOrigin, sanitizePosthogEvent } from "./analytics";

describe("callout-flows analytics helpers", () => {
  it("normalizes referrer URLs down to origin only", () => {
    expect(normalizeReferrerOrigin("https://hanifcarroll.com/work?ref=card")).toBe(
      "https://hanifcarroll.com",
    );
    expect(normalizeReferrerOrigin("$direct")).toBeUndefined();
    expect(normalizeReferrerOrigin("not-a-url")).toBeUndefined();
  });

  it("strips path and query from $referrer before sending", () => {
    const sample = {
      event: "$pageview",
      properties: {
        $referrer: "https://hanifcarroll.com/secret/path?token=123",
        $referring_domain: "hanifcarroll.com",
      },
    } as unknown as CaptureResult;

    const sanitized = sanitizePosthogEvent(sample);
    expect(sanitized?.properties.$referrer).toBe("https://hanifcarroll.com");
    expect(sanitized?.properties.$referring_domain).toBe("hanifcarroll.com");
  });
});
