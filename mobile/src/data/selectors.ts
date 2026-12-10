import type { CrewMember, IssueKind, JobRecord, PhotoSlot } from "./jobs";

export type RouteFilter = "all" | "open" | "done";

export function filterJobs(jobs: JobRecord[], filter: RouteFilter): JobRecord[] {
  if (filter === "open") return jobs.filter((j) => j.status !== "done");
  if (filter === "done") return jobs.filter((j) => j.status === "done");
  return jobs;
}

export function countRequiredPhotos(photos: PhotoSlot[]): {
  capturedRequired: number;
  totalRequired: number;
  readyForSignoff: boolean;
} {
  const required = photos.filter((p) => p.required);
  const capturedRequired = required.filter((p) => p.captured).length;
  return {
    capturedRequired,
    totalRequired: required.length,
    readyForSignoff: capturedRequired >= 2 && capturedRequired === required.length,
  };
}

export function formatElapsedClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, "0")).join(":");
}

export function formatSmsPreview(input: {
  customerName: string;
  techName: string;
  issueKind: IssueKind;
  partName: string;
  newWindow: string;
}): string {
  const firstName = input.customerName.trim().split(" ")[0] || "there";
  const reason =
    input.issueKind === "missing_part"
      ? `picking up a ${input.partName} at our supply house`
      : input.issueKind === "traffic"
        ? "delayed in heavy traffic on our previous stop"
        : input.issueKind === "access"
          ? "coordinating site access for your unit"
          : "completing extended scope on the prior call";
  return `Hi ${firstName}, this is Northstar Mechanical. ${input.techName} is ${reason}. We’ve moved your window to ${input.newWindow}. Reply YES to confirm or call (555) 010-2400.`;
}

export function computeCrewMetrics(crew: CrewMember[]) {
  return {
    totalTechs: crew.length,
    onSite: crew.filter((c) => c.status === "on_site").length,
    delayed: crew.filter((c) => c.status === "delayed").length,
    completedStops: crew.reduce((sum, c) => sum + c.completedStops, 0),
  };
}
