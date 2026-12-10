import type { Platform } from "../data/flows";
import { SEEDED_DEMO_PINS } from "../data/demoPins";

export const DEMO_PINS_STORAGE_KEY = "callout_demo_pins_v1";

export interface PinReply {
  id: string;
  pinId: string;
  author: string;
  body: string;
  createdAt: string;
}

export interface CommentPin {
  id: string;
  screenId: string;
  platform: Platform;
  x: number;
  y: number;
  author: string;
  body: string;
  resolved: boolean;
  createdAt: string;
  updatedAt: string;
  replies: PinReply[];
}

function cloneSeeded(): CommentPin[] {
  return SEEDED_DEMO_PINS.map((pin) => ({
    ...pin,
    replies: pin.replies.map((r) => ({ ...r })),
  }));
}

function getStorage(storage?: Pick<Storage, "getItem" | "setItem" | "removeItem">): Pick<Storage, "getItem" | "setItem" | "removeItem"> | null {
  if (storage) return storage;
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function isValidPin(item: unknown): item is CommentPin {
  if (!item || typeof item !== "object" || Array.isArray(item)) return false;
  const p = item as Record<string, unknown>;
  return (
    typeof p.id === "string" &&
    typeof p.screenId === "string" &&
    (p.platform === "ios" || p.platform === "android") &&
    typeof p.x === "number" &&
    typeof p.y === "number" &&
    typeof p.author === "string" &&
    typeof p.body === "string" &&
    typeof p.resolved === "boolean" &&
    Array.isArray(p.replies)
  );
}

export function loadPins(storage?: Pick<Storage, "getItem" | "setItem" | "removeItem">): CommentPin[] {
  const store = getStorage(storage);
  if (!store) return cloneSeeded();
  try {
    const raw = store.getItem(DEMO_PINS_STORAGE_KEY);
    if (!raw) return cloneSeeded();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return cloneSeeded();
    return parsed.filter(isValidPin);
  } catch {
    return cloneSeeded();
  }
}

export function savePins(
  pins: CommentPin[],
  storage?: Pick<Storage, "getItem" | "setItem" | "removeItem">,
): void {
  const store = getStorage(storage);
  if (!store) return;
  try {
    store.setItem(DEMO_PINS_STORAGE_KEY, JSON.stringify(pins));
  } catch {
    // Ignore storage quota or private browsing write failures
  }
}

export function hasDemoEdits(storage?: Pick<Storage, "getItem" | "setItem" | "removeItem">): boolean {
  const store = getStorage(storage);
  if (!store) return false;
  try {
    return store.getItem(DEMO_PINS_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export function resetDemoPins(storage?: Pick<Storage, "getItem" | "setItem" | "removeItem">): CommentPin[] {
  const store = getStorage(storage);
  if (store) {
    try {
      store.removeItem(DEMO_PINS_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  return cloneSeeded();
}

export function createPinInList(
  pins: CommentPin[],
  input: { screenId: string; platform: Platform; x: number; y: number; author: string; body: string },
  storage?: Pick<Storage, "getItem" | "setItem" | "removeItem">,
): { pins: CommentPin[]; created: CommentPin } {
  const now = new Date().toISOString();
  const created: CommentPin = {
    id: crypto.randomUUID(),
    screenId: input.screenId,
    platform: input.platform,
    x: Number(Math.max(0, Math.min(100, input.x)).toFixed(2)),
    y: Number(Math.max(0, Math.min(100, input.y)).toFixed(2)),
    author: input.author.trim(),
    body: input.body.trim(),
    resolved: false,
    createdAt: now,
    updatedAt: now,
    replies: [],
  };
  const next = [...pins, created];
  savePins(next, storage);
  return { pins: next, created };
}

export function togglePinResolvedInList(
  pins: CommentPin[],
  pinId: string,
  resolved: boolean,
  storage?: Pick<Storage, "getItem" | "setItem" | "removeItem">,
): CommentPin[] {
  const now = new Date().toISOString();
  const next = pins.map((p) => (p.id === pinId ? { ...p, resolved, updatedAt: now } : p));
  savePins(next, storage);
  return next;
}

export function deletePinInList(
  pins: CommentPin[],
  pinId: string,
  storage?: Pick<Storage, "getItem" | "setItem" | "removeItem">,
): CommentPin[] {
  const next = pins.filter((p) => p.id !== pinId);
  savePins(next, storage);
  return next;
}

export function addPinReplyInList(
  pins: CommentPin[],
  pinId: string,
  author: string,
  body: string,
  storage?: Pick<Storage, "getItem" | "setItem" | "removeItem">,
): { pins: CommentPin[]; reply: PinReply } {
  const now = new Date().toISOString();
  const reply: PinReply = {
    id: crypto.randomUUID(),
    pinId,
    author: author.trim(),
    body: body.trim(),
    createdAt: now,
  };
  const next = pins.map((p) =>
    p.id === pinId ? { ...p, updatedAt: now, replies: [...p.replies, reply] } : p,
  );
  savePins(next, storage);
  return { pins: next, reply };
}
