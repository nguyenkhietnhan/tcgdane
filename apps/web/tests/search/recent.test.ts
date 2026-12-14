import { describe, expect, it } from "vitest";
import { addRecent, clearRecent, loadRecent, MAX_RECENT, RECENT_KEY } from "@/lib/search/recent";

function memoryStore(initial?: string) {
  const data = new Map<string, string>(initial ? [[RECENT_KEY, initial]] : []);
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

const broken = {
  getItem: () => {
    throw new Error("blocked");
  },
  setItem: () => {
    throw new Error("full");
  },
  removeItem: () => {
    throw new Error("blocked");
  },
};

describe("recent searches", () => {
  it("lists newest first", () => {
    const store = memoryStore();
    addRecent("pikachu", store);
    addRecent("charizard", store);
    expect(loadRecent(store)).toEqual(["charizard", "pikachu"]);
  });

  it("keeps a repeated search once, at the top, ignoring case", () => {
    const store = memoryStore();
    addRecent("pikachu", store);
    addRecent("charizard", store);
    addRecent("PIKACHU", store);
    expect(loadRecent(store)).toEqual(["PIKACHU", "charizard"]);
  });

  it("keeps the latest 10", () => {
    const store = memoryStore();
    for (let i = 1; i <= 11; i++) addRecent(`term${i}`, store);
    const list = loadRecent(store);
    expect(list).toHaveLength(MAX_RECENT);
    expect(list[0]).toBe("term11");
    expect(list).not.toContain("term1");
  });

  it("ignores blank text", () => {
    const store = memoryStore();
    expect(addRecent("   ", store)).toEqual([]);
  });

  it("clears the list", () => {
    const store = memoryStore();
    addRecent("pikachu", store);
    expect(clearRecent(store)).toEqual([]);
    expect(loadRecent(store)).toEqual([]);
  });

  it("gives an empty list for damaged data", () => {
    expect(loadRecent(memoryStore("not json"))).toEqual([]);
    expect(loadRecent(memoryStore('{"a":1}'))).toEqual([]);
    expect(loadRecent(memoryStore('[1,"ok",""]'))).toEqual(["ok"]);
  });

  it("still works when storage throws", () => {
    expect(loadRecent(broken)).toEqual([]);
    expect(addRecent("pikachu", broken)).toEqual([]);
    expect(clearRecent(broken)).toEqual([]);
  });

  it("does not keep a search when the write fails but reading works", () => {
    const readOnly = { ...memoryStore(), setItem: broken.setItem };
    expect(addRecent("pikachu", readOnly)).toEqual([]);
  });

  it("works with no storage at all", () => {
    expect(loadRecent(undefined)).toEqual([]);
    expect(addRecent("pikachu", undefined)).toEqual([]);
  });
});
