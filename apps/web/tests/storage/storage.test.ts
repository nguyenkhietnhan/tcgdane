import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { imageSrc, isSafeKey, keyFor } from "../../src/lib/storage/keys.ts";
import { createStorage, localStorage, r2Storage, readLocal } from "../../src/lib/storage/storage.ts";

describe("storage keys", () => {
  it("names a copy after its source path", () => {
    expect(keyFor("https://assets.tcgdex.net/en/base/base1/1/high.webp")).toBe("tcgdex/en/base/base1/1/high.webp");
    expect(keyFor("https://assets.tcgdex.net/en/ex/exu/%3F/high.webp")).toBe("tcgdex/en/ex/exu/_253F/high.webp");
  });

  it("refuses other hosts and plain http", () => {
    expect(keyFor("https://example.com/a.webp")).toBeNull();
    expect(keyFor("http://assets.tcgdex.net/a.webp")).toBeNull();
    expect(keyFor("nonsense")).toBeNull();
  });

  it("never names a file outside the folder", () => {
    for (const key of ["../a", "a/../b", "a//b", "/a", "a\\b", "", "a".repeat(201)]) expect(isSafeKey(key)).toBe(false);
  });

  it("builds the public address, or none without a copy", () => {
    expect(imageSrc("tcgdex/a.webp", undefined)).toBe("/media/tcgdex/a.webp");
    expect(imageSrc("tcgdex/a.webp", "https://img.example.com/")).toBe("https://img.example.com/tcgdex/a.webp");
    expect(imageSrc(null)).toBeNull();
  });
});

describe("local storage", () => {
  let directory: string;
  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), "tcgdane-store-"));
  });
  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it("stores and reads a file", async () => {
    const storage = localStorage(directory);
    expect(await storage.has("a/b.webp")).toBe(false);
    await storage.put("a/b.webp", new Uint8Array([1, 2]), "image/webp");
    expect(await storage.has("a/b.webp")).toBe(true);
    expect(await readLocal("a/b.webp", directory)).toEqual(new Uint8Array([1, 2]));
    expect(await readLocal("a", directory)).toBeNull();
    expect(await readLocal("../b.webp", directory)).toBeNull();
    await expect(storage.put("../x", new Uint8Array(), "image/webp")).rejects.toThrow();
    await storage.delete("a/b.webp");
    expect(await storage.has("a/b.webp")).toBe(false);
    await expect(storage.delete("a/b.webp")).resolves.toBeUndefined();
    await expect(storage.delete("../x")).rejects.toThrow();
  });
});

describe("R2 storage", () => {
  const settings = { accountId: "acc", bucket: "images", accessKeyId: "id", secretAccessKey: "secret", base: "https://img.example.com" };

  it("sends a signed upload to the bucket", async () => {
    const fetchFn = vi.fn<(request: Request) => Promise<Response>>(async () => new Response(null, { status: 200 }));
    await r2Storage(settings, fetchFn as unknown as typeof fetch).put("a/b.webp", new Uint8Array([1]), "image/webp");
    const request = fetchFn.mock.calls[0][0];
    expect(request.method).toBe("PUT");
    expect(request.url).toBe("https://acc.r2.cloudflarestorage.com/images/a/b.webp");
    expect(request.headers.get("Authorization")).toContain("AWS4-HMAC-SHA256");
    expect(request.headers.get("Content-Type")).toBe("image/webp");
  });

  it("tells a missing object from a failure", async () => {
    const answering = (status: number) =>
      r2Storage(settings, (async () => new Response(null, { status })) as unknown as typeof fetch);
    expect(await answering(404).has("a")).toBe(false);
    expect(await answering(200).has("a")).toBe(true);
    await expect(answering(403).has("a")).rejects.toThrow("403");
  });

  it("deletes an object, also one already gone", async () => {
    const fetchFn = vi.fn<(request: Request) => Promise<Response>>(async () => new Response(null, { status: 204 }));
    await r2Storage(settings, fetchFn as unknown as typeof fetch).delete("a/b.webp");
    expect(fetchFn.mock.calls[0][0].method).toBe("DELETE");
    const answering = (status: number) =>
      r2Storage(settings, (async () => new Response(null, { status })) as unknown as typeof fetch);
    await expect(answering(404).delete("a")).resolves.toBeUndefined();
    await expect(answering(403).delete("a")).rejects.toThrow("403");
  });

  it("is chosen only by STORAGE_MODE, with every setting", () => {
    expect(createStorage({}).url("a")).toBe("/media/a");
    expect(() => createStorage({ STORAGE_MODE: "r2" })).toThrow("R2_BUCKET");
    expect(() => createStorage({ STORAGE_MODE: "s3" })).toThrow("STORAGE_MODE");
  });
});
