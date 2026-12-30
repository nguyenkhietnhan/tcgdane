import { describe, expect, it, vi } from "vitest";
import { copyImages, createCopyStore, type ImageTask } from "../../src/lib/storage/copy.ts";
import type { Storage } from "../../src/lib/storage/storage.ts";

const WEBP = new Uint8Array([..."RIFF0000WEBPVP8 "].map((c) => c.charCodeAt(0)));
const source = (name: string) => `https://assets.tcgdex.net/en/${name}.webp`;
const task = (id: number, sourceUrl: string | null, key: string | null = null): ImageTask => ({ table: "product", id, sourceUrl, key });

function fakes(held: string[] = []) {
  const files = new Set(held);
  const storage: Storage = {
    put: async (key) => void files.add(key),
    has: async (key) => files.has(key),
    delete: async (key) => void files.delete(key),
    url: (key) => key,
  };
  const save = vi.fn<(task: ImageTask, key: string | null) => Promise<void>>(async () => {});
  const download = vi.fn<(url: string) => Promise<Uint8Array<ArrayBuffer>>>(async () => WEBP);
  return { storage, save, download };
}

describe("copyImages", () => {
  it("copies what is missing and records it", async () => {
    const { storage, save, download } = fakes();
    const summary = await copyImages({ tasks: [task(1, source("a"))], storage, save, download });
    expect(summary).toEqual({ copied: 1, held: 0, failures: [] });
    expect(save.mock.calls[0][1]).toBe("tcgdex/en/a.webp");
  });

  it("downloads nothing on a second run", async () => {
    const { storage, save, download } = fakes(["tcgdex/en/a.webp"]);
    await copyImages({ tasks: [task(1, source("a"), "tcgdex/en/a.webp")], storage, save, download });
    expect(download).not.toHaveBeenCalled();
    expect(save).not.toHaveBeenCalled();
  });

  it("copies again when the source address changed", async () => {
    const { storage, save, download } = fakes(["tcgdex/en/a.webp"]);
    await copyImages({ tasks: [task(1, source("b"), "tcgdex/en/a.webp")], storage, save, download });
    expect(download).toHaveBeenCalledWith(source("b"));
    expect(save.mock.calls[0][1]).toBe("tcgdex/en/b.webp");
  });

  it("forgets the copy when the source has no image any more", async () => {
    const { storage, save, download } = fakes();
    await copyImages({ tasks: [task(1, null, "tcgdex/en/a.webp")], storage, save, download });
    expect(save.mock.calls[0][1]).toBeNull();
  });

  it("drops the old copy when the new address cannot be copied", async () => {
    const { storage, save, download } = fakes();
    download.mockRejectedValueOnce(new Error("HTTP 500"));
    await copyImages({ tasks: [task(1, source("b"), "tcgdex/en/a.webp")], storage, save, download });
    expect(save.mock.calls.map(([, key]) => key)).toEqual([null]);
  });

  it("lists a failure and goes on", async () => {
    const { storage, save, download } = fakes();
    download.mockRejectedValueOnce(new Error("HTTP 500"));
    download.mockResolvedValueOnce(new Uint8Array([60, 104]));
    const summary = await copyImages({
      tasks: [task(1, source("a")), task(2, source("b")), task(3, "https://example.com/c.webp"), task(4, source("d"))],
      storage,
      save,
      download,
    });
    expect(summary.copied).toBe(1);
    expect(summary.failures.map((f) => f.what)).toEqual(["product 1", "product 2", "product 3"]);
    expect(download).toHaveBeenCalledTimes(3);
    expect(save).toHaveBeenCalledTimes(1);
  });
});

describe("createCopyStore", () => {
  it("leaves out every picture that would give a removed file (SCRUM-163)", async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce([
        { id: 2, image_url: source("removed"), image_key: null },
        { id: 3, image_url: source("kept"), image_key: null },
      ])
      .mockResolvedValueOnce([{ id: 7, code: "s1", logo_key: null }])
      .mockResolvedValueOnce([
        { key: null, source_url: source("removed") },
        { key: "tcgdex/en/logo.webp", source_url: null },
      ]);
    const tasks = await createCopyStore(query).listImages(new Map([["s1", source("logo")]]));
    expect(tasks.map((t) => t.id)).toEqual([3]);
    expect(query.mock.calls[0][0]).toContain("image_removed_at is null");
    expect(query.mock.calls[1][0]).toContain("logo_removed_at is null");
  });
});
