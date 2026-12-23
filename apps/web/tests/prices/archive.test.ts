import { mkdir, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createTcgcsvArchive, type Extract, sevenZipPath } from "../../src/lib/prices/archive.ts";

const DATE = "2024-02-08";
const SEVEN_ZIP = new Uint8Array([0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c, 1, 2, 3]);
let directory: string;

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), "tcgdane-test-"));
});
afterEach(async () => {
  await rm(directory, { recursive: true, force: true });
});

const answering = (status: number, body: Uint8Array = SEVEN_ZIP) =>
  vi.fn(async () => new Response(body.slice(), { status }));
const make = (fetchFn: typeof fetch, extract?: Extract) =>
  createTcgcsvArchive(directory, { fetchFn, extract, sleep: async () => {} });

describe("sevenZipPath", () => {
  it("takes the setting, then the usual place on Windows, then the path", () => {
    expect(sevenZipPath({ SEVEN_ZIP: "/opt/7z", ProgramFiles: "C:/P" }, () => true)).toBe("/opt/7z");
    expect(sevenZipPath({ ProgramFiles: "C:/P" }, () => true)).toMatch(/7-Zip.7z\.exe$/);
    expect(sevenZipPath({ ProgramFiles: "C:/P" }, () => false)).toBe("7z");
    expect(sevenZipPath({}, () => true)).toBe("7z");
  });
});

describe("TCGCSV archive", () => {
  it("downloads a day once, with its own User-Agent", async () => {
    const fetchFn = answering(200);
    const archive = make(fetchFn);
    expect(await archive.fetch(DATE)).toBe("downloaded");
    expect(await archive.fetch(DATE)).toBe("held");
    expect(fetchFn).toHaveBeenCalledTimes(1);
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(`https://tcgcsv.com/archive/tcgplayer/prices-${DATE}.ppmd.7z`);
    expect((init.headers as Record<string, string>)["User-Agent"]).toContain("tcgdane");
    expect(await readdir(directory)).toEqual([`prices-${DATE}.ppmd.7z`]);
  });

  it("waits out a throttle of 10 minutes before asking again", async () => {
    const fetchFn = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 429 }))
      .mockResolvedValueOnce(new Response(SEVEN_ZIP.slice()));
    const sleep = vi.fn<(ms: number) => Promise<void>>(async () => {});
    expect(await createTcgcsvArchive(directory, { fetchFn, sleep }).fetch(DATE)).toBe("downloaded");
    expect(sleep.mock.calls.some(([ms]) => ms > 10 * 60_000)).toBe(true);
  });

  it("says when there is no archive", async () => {
    expect(await make(answering(404)).fetch(DATE)).toBe("missing");
    expect(await readdir(directory)).toEqual([]);
  });

  it("keeps nothing that is not an archive", async () => {
    await expect(make(answering(200, new TextEncoder().encode("<html>"))).fetch(DATE)).rejects.toThrow("not a 7z");
    expect(await readdir(directory)).toEqual([]);
  });

  const unpacking = (content: string): Extract => async (_file, into, pattern) => {
    expect(pattern).toBe(`${DATE}/3/*`);
    await mkdir(join(into, DATE, "3", "1367"), { recursive: true });
    await writeFile(join(into, DATE, "3", "1367", "prices"), content);
  };

  it("reads the price rows of every Pokémon group", async () => {
    const content = JSON.stringify({
      success: true,
      results: [{ productId: 5, subTypeName: "Normal", marketPrice: 1.5 }, { productId: "x" }],
    });
    const rows = await make(answering(200), unpacking(content)).read(DATE);
    expect(rows).toEqual([{ productId: 5, finish: "Normal", marketPriceUsd: 1.5 }]);
  });

  it("fails a day with no price rows and names the file", async () => {
    const read = make(answering(200), unpacking('{"success":true,"results":[]}')).read(DATE);
    await expect(read).rejects.toThrow(/no price rows.*delete .*prices-2024-02-08/);
  });

  it("refuses unexpected content", async () => {
    await expect(make(answering(200), unpacking('{"success":false}')).read(DATE)).rejects.toThrow("unexpected content");
  });
});
