/// <reference types="bun" />
import { describe, expect, it } from "bun:test";
import { INITIAL_CREW, INITIAL_JOBS, INITIAL_PHOTOS } from "./jobs";
import {
  computeCrewMetrics,
  countRequiredPhotos,
  filterJobs,
  formatElapsedClock,
  formatSmsPreview,
} from "./selectors";

describe("Callout dispatch selectors", () => {
  it("filters open and done jobs accurately", () => {
    expect(filterJobs(INITIAL_JOBS, "all")).toHaveLength(4);
    expect(filterJobs(INITIAL_JOBS, "open")).toHaveLength(3);
    expect(filterJobs(INITIAL_JOBS, "done")).toHaveLength(1);
  });

  it("enforces at least 2 required before/after photos before sign-off", () => {
    expect(countRequiredPhotos(INITIAL_PHOTOS)).toEqual({
      capturedRequired: 2,
      totalRequired: 2,
      readyForSignoff: true,
    });

    const missingAfter = INITIAL_PHOTOS.map((p) =>
      p.id === "after" ? { ...p, captured: false } : p,
    );
    expect(countRequiredPhotos(missingAfter).readyForSignoff).toBe(false);
  });

  it("formats elapsed on-site clock cleanly", () => {
    expect(formatElapsedClock(24 * 60 + 18)).toBe("00:24:18");
    expect(formatElapsedClock(3665)).toBe("01:01:05");
  });

  it("builds customer reschedule SMS preview with part name and window", () => {
    const sms = formatSmsPreview({
      customerName: "Elena Vasquez",
      techName: "Devon Alvarez",
      issueKind: "missing_part",
      partName: "Blower Motor",
      newWindow: "Today · 3:30 – 4:30 PM",
    });
    expect(sms).toContain("Hi Elena");
    expect(sms).toContain("Blower Motor");
    expect(sms).toContain("Today · 3:30 – 4:30 PM");
  });

  it("computes crew KPI totals", () => {
    expect(computeCrewMetrics(INITIAL_CREW)).toEqual({
      totalTechs: 4,
      onSite: 1,
      delayed: 1,
      completedStops: 7,
    });
  });
});
