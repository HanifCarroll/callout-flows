import { describe, expect, it } from "vitest";
import { SEEDED_DEMO_PINS } from "../data/demoPins";
import {
  addPinReplyInList,
  createPinInList,
  deletePinInList,
  hasDemoEdits,
  loadPins,
  resetDemoPins,
  togglePinResolvedInList,
} from "./pinsStore";

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
  };
}

describe("public demo pinsStore", () => {
  it("loads seeded pins initially and falls back on malformed JSON", () => {
    const store = createMemoryStorage();
    expect(loadPins(store)).toHaveLength(SEEDED_DEMO_PINS.length);
    expect(hasDemoEdits(store)).toBe(false);

    store.setItem("callout_demo_pins_v1", "{bad-json");
    expect(loadPins(store)).toHaveLength(SEEDED_DEMO_PINS.length);
  });

  it("persists create, reply, resolve, delete, and resets cleanly", () => {
    const store = createMemoryStorage();
    let list = loadPins(store);

    const createdRes = createPinInList(
      list,
      {
        screenId: "route-today",
        platform: "ios",
        x: 25,
        y: 40,
        author: "Ray (Owner)",
        body: "Show travel miles alongside ETA.",
      },
      store,
    );
    list = createdRes.pins;
    expect(list).toHaveLength(SEEDED_DEMO_PINS.length + 1);
    expect(hasDemoEdits(store)).toBe(true);

    list = addPinReplyInList(list, createdRes.created.id, "Hanif", "Added to route card.", store).pins;
    expect(list.find((p) => p.id === createdRes.created.id)?.replies).toHaveLength(1);

    list = togglePinResolvedInList(list, createdRes.created.id, true, store);
    expect(list.find((p) => p.id === createdRes.created.id)?.resolved).toBe(true);

    const reloaded = loadPins(store);
    expect(reloaded).toHaveLength(SEEDED_DEMO_PINS.length + 1);

    list = deletePinInList(list, createdRes.created.id, store);
    expect(list).toHaveLength(SEEDED_DEMO_PINS.length);

    const reset = resetDemoPins(store);
    expect(reset).toHaveLength(SEEDED_DEMO_PINS.length);
    expect(hasDemoEdits(store)).toBe(false);
  });
});
