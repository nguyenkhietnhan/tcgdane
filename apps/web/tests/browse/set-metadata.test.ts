import { describe, expect, it, vi } from "vitest";

const getSet = vi.fn();
vi.mock("@/lib/browse/queries", () => ({ getSet, listSetCards: vi.fn() }));

const { generateMetadata } = await import("@/app/sets/[code]/page");

const params = (code: string) => Promise.resolve({ code });

describe("set page generateMetadata", () => {
  it("uses the set name", async () => {
    getSet.mockResolvedValue({ code: "sv1", name: "Scarlet Test", releaseDate: null });
    expect(await generateMetadata({ params: params("sv1") })).toEqual({ title: "Scarlet Test | TCG Dane" });
    expect(getSet).toHaveBeenCalledWith("sv1");
  });

  it("leaves special characters as written", async () => {
    getSet.mockResolvedValue({ code: "sv1", name: "Scarlet & Violet Test", releaseDate: null });
    expect(await generateMetadata({ params: params("sv1") })).toEqual({ title: "Scarlet & Violet Test | TCG Dane" });
  });

  it("falls back to the plain title for an unknown code", async () => {
    getSet.mockResolvedValue(null);
    expect(await generateMetadata({ params: params("nope") })).toEqual({ title: "Set | TCG Dane" });
  });

  it("falls back to the plain title when the read fails", async () => {
    // Built on each call, so the rejection is never left unhandled before the page catches it.
    getSet.mockImplementation(() => Promise.reject(new Error("database down")));
    expect(await generateMetadata({ params: params("sv1") })).toEqual({ title: "Set | TCG Dane" });
  });
});
