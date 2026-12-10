export type JobStatus = "scheduled" | "en_route" | "on_site" | "delayed" | "done";
export type TradeType = "HVAC" | "Plumbing" | "Electrical";
export type IssueKind = "missing_part" | "traffic" | "access" | "extra_scope";

export interface PartItem {
  id: string;
  name: string;
  sku: string;
  onTruck: boolean;
}

export interface JobRecord {
  id: string;
  workOrder: string;
  title: string;
  customerName: string;
  phone: string;
  address: string;
  neighborhood: string;
  windowLabel: string;
  etaMinutes: number;
  trade: TradeType;
  priority: "urgent" | "standard";
  status: JobStatus;
  gateCode?: string;
  customerNotes: string;
  parts: PartItem[];
}

export interface ChecklistTask {
  id: string;
  label: string;
  done: boolean;
}

export interface PhotoSlot {
  id: "before" | "after" | "panel_tag";
  label: string;
  required: boolean;
  captured: boolean;
  capturedAt?: string;
  caption: string;
}

export interface CrewMember {
  id: string;
  name: string;
  van: string;
  trade: TradeType;
  status: JobStatus;
  currentJob: string;
  statusDetail: string;
  completedStops: number;
  totalStops: number;
}

export const TECH_PROFILE = {
  name: "Devon Alvarez",
  shop: "Northstar Mechanical & HVAC",
  dispatcher: "Carla Morales",
  van: "Van #04",
};

export const INITIAL_JOBS: JobRecord[] = [
  {
    id: "204",
    workOrder: "WO-204",
    title: "Condenser not kicking on",
    customerName: "Elena Vasquez",
    phone: "(555) 014-8290",
    address: "418 Cedar Ridge Dr",
    neighborhood: "North Oak",
    windowLabel: "10:30 – 11:30 AM",
    etaMinutes: 12,
    trade: "HVAC",
    priority: "urgent",
    status: "en_route",
    gateCode: "#4821",
    customerNotes:
      "Side driveway gate stays locked—enter #4821 on keypad. Dog stays indoors. Compressor unit sits behind cedar lattice on west wall.",
    parts: [
      { id: "p1", name: "45/5 µF Dual-Run Capacitor", sku: "CAP-455", onTruck: true },
      { id: "p2", name: "30A Single-Pole Contactor", sku: "CON-301", onTruck: true },
      { id: "p3", name: "1/3 HP Condenser Fan Motor", sku: "MOT-330", onTruck: false },
    ],
  },
  {
    id: "205",
    workOrder: "WO-205",
    title: "Tankless water heater descaling",
    customerName: "Greg & Maya Lin",
    phone: "(555) 019-3314",
    address: "2104 Oakwood Ave",
    neighborhood: "Westside",
    windowLabel: "1:00 – 2:00 PM",
    etaMinutes: 24,
    trade: "Plumbing",
    priority: "standard",
    status: "scheduled",
    gateCode: "#1940",
    customerNotes:
      "Back door access from alley. Garage breaker labeled WH-1.",
    parts: [
      { id: "p4", name: "Descaling flush pump kit", sku: "PLM-210", onTruck: true },
      { id: "p5", name: "3/4\" isolation valve", sku: "VLV-075", onTruck: true },
    ],
  },
  {
    id: "206",
    workOrder: "WO-206",
    title: "200A sub-panel breaker trip",
    customerName: "Harbor Bakery Kitchen",
    phone: "(555) 011-7725",
    address: "905 Willow Creek Rd",
    neighborhood: "Riverfront",
    windowLabel: "3:00 – 4:00 PM",
    etaMinutes: 31,
    trade: "Electrical",
    priority: "urgent",
    status: "scheduled",
    customerNotes:
      "Ask for Sam at loading dock. Main utility room is beside walk-in cooler.",
    parts: [
      { id: "p6", name: "50A GFCI Twin Breaker", sku: "ELC-502", onTruck: true },
    ],
  },
  {
    id: "203",
    workOrder: "WO-203",
    title: "Spring thermostat & filter tune-up",
    customerName: "Arthur Pendelton",
    phone: "(555) 016-5041",
    address: "1530 Maple Ct",
    neighborhood: "Pinecrest",
    windowLabel: "8:30 – 9:30 AM",
    etaMinutes: 0,
    trade: "HVAC",
    priority: "standard",
    status: "done",
    customerNotes: "Attic pull-down ladder in hallway.",
    parts: [
      { id: "p7", name: "20x25x4 MERV-11 Filter", sku: "FLT-204", onTruck: true },
    ],
  },
];

export const INITIAL_CHECKLIST: ChecklistTask[] = [
  { id: "c1", label: "Confirm disconnect & verify 240V supply", done: true },
  { id: "c2", label: "Test capacitor microfarad reading under load", done: true },
  { id: "c3", label: "Replace swollen 45/5 µF capacitor & secure leads", done: true },
  { id: "c4", label: "Verify 16°F supply/return split before closing", done: false },
];

export const INITIAL_PHOTOS: PhotoSlot[] = [
  {
    id: "before",
    label: "Before — Fault & Unit Tag",
    required: true,
    captured: true,
    capturedAt: "10:36 AM",
    caption: "Swollen capacitor & corroded spade lug",
  },
  {
    id: "after",
    label: "After — Repaired & Tested",
    required: true,
    captured: true,
    capturedAt: "11:08 AM",
    caption: "New 45/5 µF capacitor wired & strapped",
  },
  {
    id: "panel_tag",
    label: "Optional — Model / Serial Plate",
    required: false,
    captured: false,
    caption: "Tap to capture nameplate if warranty applies",
  },
];

export const INITIAL_CREW: CrewMember[] = [
  {
    id: "m1",
    name: "Devon Alvarez",
    van: "Van #04",
    trade: "HVAC",
    status: "on_site",
    currentJob: "418 Cedar Ridge Dr",
    statusDetail: "On site · 24m elapsed",
    completedStops: 1,
    totalStops: 4,
  },
  {
    id: "m2",
    name: "Marcus Bell",
    van: "Van #07",
    trade: "HVAC",
    status: "delayed",
    currentJob: "742 Birchwood Ln",
    statusDetail: "Missing 1/3 HP blower motor (+45m)",
    completedStops: 1,
    totalStops: 3,
  },
  {
    id: "m3",
    name: "Priya Nair",
    van: "Van #02",
    trade: "Plumbing",
    status: "en_route",
    currentJob: "1190 Lakeview Ter",
    statusDetail: "En route · ETA 9 min",
    completedStops: 2,
    totalStops: 4,
  },
  {
    id: "m4",
    name: "Tomás Herrera",
    van: "Van #09",
    trade: "Electrical",
    status: "done",
    currentJob: "330 Elmhurst Ave",
    statusDetail: "Signed off · heading to shop",
    completedStops: 3,
    totalStops: 3,
  },
];

export const RESCHEDULE_WINDOWS = [
  { id: "w1", label: "Today · 3:30 – 4:30 PM", badge: "Fastest" },
  { id: "w2", label: "Today · 5:00 – 6:00 PM", badge: "Late route" },
  { id: "w3", label: "Tomorrow · 8:30 – 9:30 AM", badge: "First stop" },
] as const;

// Realistic pre-drawn signature paths inside a 320x132 SVG viewBox
export const SAMPLE_SIGNATURE_PATHS = [
  "M 34 86 C 40 52, 54 34, 62 34 C 66 34, 58 66, 48 82 C 44 88, 66 78, 78 66 C 84 60, 80 80, 92 78 C 102 76, 108 58, 114 48 C 116 44, 112 80, 124 78 C 134 76, 140 62, 148 64 C 154 66, 150 80, 162 76",
  "M 176 48 C 182 68, 188 86, 194 84 C 202 82, 214 54, 224 42 C 228 38, 220 76, 234 74 C 244 72, 250 62, 258 64 C 266 66, 260 80, 274 72 C 282 68, 290 62, 296 64",
];
