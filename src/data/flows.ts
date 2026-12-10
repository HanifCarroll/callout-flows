export type Platform = "ios" | "android";
export type ViewPlatform = Platform | "both";

export type JourneyId = "todays-route" | "job-completion" | "dispatch-alerts";

export interface Journey {
  id: JourneyId;
  name: string;
  shortName: string;
  color: string;
  summary: string;
  steps: string[];
}

export interface ScreenDef {
  id: string;
  title: string;
  journey: JourneyId;
  summary: string;
  notes: string;
  highlights: string[];
  hasVideo?: boolean;
  videoFile?: string;
}

export interface FlowEdgeDef {
  id: string;
  source: string;
  target: string;
  label: string;
  journey: JourneyId;
  dashed?: boolean;
}

export const JOURNEYS: Journey[] = [
  {
    id: "todays-route",
    name: "1. Today’s Route",
    shortName: "Today’s Route",
    color: "#0F172A",
    summary:
      "How technicians review their daily schedule, check gate codes and truck parts before arriving, and check in on site.",
    steps: ["route-today", "job-details", "job-on-site"],
  },
  {
    id: "job-completion",
    name: "2. Job Completion",
    shortName: "Completion",
    color: "#0D9488",
    summary:
      "Enforcing required before-and-after jobsite photos, collecting a customer signature, and syncing sign-off.",
    steps: ["job-on-site", "photo-checklist", "customer-signoff", "job-signed-off"],
  },
  {
    id: "dispatch-alerts",
    name: "3. Dispatch & Alerts",
    shortName: "Dispatch",
    color: "#D97706",
    summary:
      "Flagging a missing part or delay from the field, notifying the customer with a new window, and tracking the crew.",
    steps: ["route-today", "job-on-site", "flag-issue", "reschedule-notify", "crew-overview"],
  },
];

export const SCREENS: ScreenDef[] = [
  {
    id: "route-today",
    title: "Today’s Route",
    journey: "todays-route",
    summary:
      "Daily route list with a Next Stop banner, live arrival ETA, trade tags, and platform-native All / Open / Done filtering.",
    notes:
      "Uses an iOS segmented control on iPhone and Material 3 tonal filter chips with checkmarks on Android.",
    highlights: [
      "Next Stop priority banner keeps the urgent #WO-204 call pinned at the top",
      "Gate codes surface right on the route card so techs see access details early",
      "Native segmented control (iPhone) vs. Material 3 filter chips (Android)",
    ],
  },
  {
    id: "job-details",
    title: "Job Details",
    journey: "todays-route",
    summary:
      "Address and route shortcut, oversized Call Customer action, high-contrast gate code card, and loaded parts checklist.",
    notes:
      "Built for bright truck cabs and gloved hands, with a 54px Call Customer button and sticky Start Job bar.",
    highlights: [
      "Oversized Call Customer button keeps one-tap dialing easy with work gloves",
      "Amber Gate & Access Code card pins #4821 and pet notes above the parts list",
      "Shows On Truck vs. Supply Pickup status for every required part",
    ],
  },
  {
    id: "job-on-site",
    title: "On-Site Active",
    journey: "todays-route",
    summary:
      "Live jobsite timer, quick shortcuts to Photos or Flag Delay, interactive service checklist, and technician work notes.",
    notes:
      "Tracks elapsed time on site while letting technicians check off steps or escalate a missing part in one tap.",
    highlights: [
      "Tabular-numeral elapsed timer updates live while the tech works",
      "Side-by-side shortcuts jump straight to Photos or Flag Delay / Part",
      "Service checklist keeps diagnostic readings and load checks structured",
    ],
  },
  {
    id: "photo-checklist",
    title: "Before & After Photos",
    journey: "job-completion",
    summary:
      "Required before-and-after photo slots with timestamps and a hard completion gate requiring 2 photos before sign-off.",
    notes:
      "Prevents techs from reaching the signature screen until both required before and after photos are attached.",
    highlights: [
      "Progress bar and status badge enforce at least 2 photos before sign-off",
      "Before/After thumbnails carry capture timestamps and fault/repair tags",
      "Optional serial-plate slot supports warranty documentation without blocking",
    ],
  },
  {
    id: "customer-signoff",
    title: "Customer Signature",
    journey: "job-completion",
    summary:
      "Completed work summary, walkthrough confirmation checkboxes, interactive finger-signature pad, and printed signee field.",
    notes:
      "Keeps the work summary and verification boxes visible right above the signature pad so customers know what they approve.",
    highlights: [
      "Interactive touch signature pad with a one-tap Clear action",
      "Requires walkthrough confirmation and printed customer name before sign-off",
      "Shows total time on site and attached photo count before final tap",
    ],
  },
  {
    id: "job-signed-off",
    title: "Job Signed Off",
    journey: "job-completion",
    summary:
      "Animated completion badge, dispatch sync pill, job recap card, and one-tap transition to the next stop on the route.",
    notes:
      "Captured as a live motion clip on both iOS Simulator and Android Emulator showing the spring checkmark animation.",
    highlights: [
      "Spring checkmark and expanding pulse ring confirm sign-off unmistakably",
      "Shows synced photo count, time on site, and next arrival address",
      "Hands the technician straight to the next stop (#WO-205) in one tap",
    ],
    hasVideo: true,
    videoFile: "job-signed-off",
  },
  {
    id: "flag-issue",
    title: "Flag Delay or Part",
    journey: "dispatch-alerts",
    summary:
      "Fast field escalation screen to pick an issue reason, select a missing part tag, choose delay minutes, and message dispatch.",
    notes:
      "Designed so a technician can log a supply-house detour in under 15 seconds without calling the office.",
    highlights: [
      "2x2 issue grid covers Missing Part, Traffic / Late, Access Blocked, and Extra Scope",
      "Quick-pick part tags eliminate typing long model names on a phone",
      "Automatically flows into customer rescheduling and dispatch notification",
    ],
  },
  {
    id: "reschedule-notify",
    title: "Reschedule & Notify",
    journey: "dispatch-alerts",
    summary:
      "Platform-native sheet to pick a new arrival window, toggle customer SMS & dispatcher alert, and preview the exact text.",
    notes:
      "Presents as an iOS modal sheet on iPhone and a Material 3 bottom sheet on Android.",
    highlights: [
      "iOS native sheet presentation vs. Android Material 3 bottom sheet container",
      "Live Customer SMS Preview updates automatically as you pick a new window",
      "Lets the tech alert both the homeowner and shop dispatcher together",
    ],
  },
  {
    id: "crew-overview",
    title: "Crew Status Overview",
    journey: "dispatch-alerts",
    summary:
      "Shift overview showing all 4 technicians, live status badges (On Site, Delayed, En Route, Signed Off), and route progress.",
    notes:
      "Gives shop leads and dispatchers an instant look at delays and completed stops across vans.",
    highlights: [
      "Top KPI tiles summarize Techs, On Site, Delayed, and Completed Stops",
      "Highlights delayed vans in red with the exact missing part and +45m ETA",
      "Per-van progress bars show remaining stops at a glance",
    ],
  },
];

export const FLOW_EDGES: FlowEdgeDef[] = [
  { id: "e-route-details", source: "route-today", target: "job-details", label: "Open #WO-204", journey: "todays-route" },
  { id: "e-details-onsite", source: "job-details", target: "job-on-site", label: "Check in on site", journey: "todays-route" },
  { id: "e-onsite-photos", source: "job-on-site", target: "photo-checklist", label: "Required photos", journey: "job-completion" },
  { id: "e-photos-signoff", source: "photo-checklist", target: "customer-signoff", label: "2/2 verified", journey: "job-completion" },
  { id: "e-signoff-done", source: "customer-signoff", target: "job-signed-off", label: "Complete sign-off", journey: "job-completion" },
  { id: "e-route-flag", source: "route-today", target: "flag-issue", label: "Alert", journey: "dispatch-alerts", dashed: true },
  { id: "e-onsite-flag", source: "job-on-site", target: "flag-issue", label: "Flag delay / part", journey: "dispatch-alerts", dashed: true },
  { id: "e-flag-resched", source: "flag-issue", target: "reschedule-notify", label: "Pick new window", journey: "dispatch-alerts" },
  { id: "e-resched-crew", source: "reschedule-notify", target: "crew-overview", label: "Update crew board", journey: "dispatch-alerts" },
];

export const SCREEN_MAP = new Map(SCREENS.map((s) => [s.id, s]));
export const JOURNEY_MAP = new Map(JOURNEYS.map((j) => [j.id, j]));

export const LAUNCHER_VARIANTS = [
  {
    id: "launcher-option-a",
    title: "Option A — Slate Badge",
    iosSrc: "/shots/launcher/ios-launcher-option-a.webp",
    androidSrc: "/shots/launcher/android-launcher-option-a.webp",
    note: "Deep slate background (#0F172A) with a warm-amber pin and service bolt. Blends cleanly with dark-mode truck mounts and subtle docks.",
  },
  {
    id: "launcher-option-b",
    title: "Option B — High-Contrast Field Mark",
    iosSrc: "/shots/launcher/ios-launcher-option-b.webp",
    androidSrc: "/shots/launcher/android-launcher-option-b.webp",
    note: "High-visibility amber background (#F59E0B) with a bold slate emblem. Engineered so technicians spot the app immediately in bright sunlight.",
  },
] as const;

export function shotSrc(screenId: string, platform: Platform): string {
  return `/shots/${platform}/${screenId}.webp`;
}

export function thumbSrc(screenId: string, platform: Platform): string {
  return `/shots/thumbs/${platform}/${screenId}.webp`;
}

export function videoSrc(videoFile: string, platform: Platform): string {
  return `/shots/${platform}/${videoFile}.mp4`;
}
