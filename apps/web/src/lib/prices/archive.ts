// TCGCSV's daily price archives (SCRUM-129): one 7z file per day, kept once downloaded, as its
// owner asks. Extraction is done by 7-Zip: the bsdtar that comes with Windows fails on some days.

import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { createPacedGet, NotFoundError, type PacedOptions, SourceError } from "../http/paced-fetch.ts";
import type { Archive } from "./backfill.ts";
import type { PriceRow } from "./source.ts";
import { TCGCSV_BASE_URL, toPriceRows } from "./tcgcsv.ts";

const USER_AGENT = "tcgdane-price-backfill/0.1 (one-time history backfill)";
const POKEMON = "3";
const SIGNATURE = Buffer.from([0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c]);

/** Unpacks the files matching `pattern` into the empty folder `into`. */
export type Extract = (file: string, into: string, pattern: string) => Promise<void>;

/** The 7-Zip program: SEVEN_ZIP, else its usual place on Windows, else `7z` on the path. */
export function sevenZipPath(env: Record<string, string | undefined> = process.env, exists = existsSync): string {
  if (env.SEVEN_ZIP) return env.SEVEN_ZIP;
  const usual = env.ProgramFiles ? join(env.ProgramFiles, "7-Zip", "7z.exe") : "";
  return usual && exists(usual) ? usual : "7z";
}

export const sevenZip: Extract = async (file, into, pattern) => {
  const tool = sevenZipPath();
  try {
    await promisify(execFile)(tool, ["x", "-y", "-bso0", "-bsp0", `-o${into}`, file, pattern]);
  } catch (error) {
    const detail = (error as { stderr?: string }).stderr?.trim() || (error instanceof Error ? error.message : "");
    throw new Error(`${tool} could not unpack the archive (7-Zip is needed): ${detail}`);
  }
};

export function createTcgcsvArchive(
  directory: string,
  options: PacedOptions & { extract?: Extract } = {},
): Archive {
  const { extract = sevenZip, ...paced } = options;
  const get = createPacedGet(
    TCGCSV_BASE_URL,
    { "User-Agent": USER_AGENT },
    // TCGCSV limits archives more than other requests and throttles for 10 minutes, so a refused
    // download waits longer than that before it is asked for again.
    { minGapMs: 10_000, timeoutMs: 120_000, retries: 2, retryWaitMs: 11 * 60_000, ...paced },
  );
  const name = (date: string) => `prices-${date}.ppmd.7z`;

  return {
    async fetch(date) {
      const file = join(directory, name(date));
      if (await stat(file).then(() => true, () => false)) return "held";
      let body: Buffer;
      try {
        body = await get(`archive/tcgplayer/${name(date)}`, async (response) =>
          Buffer.from(await response.arrayBuffer()),
        );
      } catch (error) {
        if (error instanceof NotFoundError) return "missing";
        throw error;
      }
      if (!body.subarray(0, SIGNATURE.length).equals(SIGNATURE)) {
        throw new SourceError(`${name(date)}: not a 7z archive`);
      }
      await mkdir(directory, { recursive: true });
      // Renamed when whole, so a stopped download never counts as held.
      await writeFile(`${file}.part`, body);
      await rename(`${file}.part`, file);
      return "downloaded";
    },

    async read(date) {
      // The archive is data from outside: it is unpacked into a new folder of its own.
      const into = await mkdtemp(join(tmpdir(), "tcgdane-archive-"));
      const file = join(directory, name(date));
      try {
        await extract(file, into, `${date}/${POKEMON}/*`);
        const root = join(into, date, POKEMON);
        const groups = (await readdir(root)).filter((entry) => /^[0-9]+$/.test(entry));
        if (groups.length === 0) throw new SourceError(`${name(date)}: no price files`);
        const rows: PriceRow[] = [];
        for (const group of groups) {
          const answer = JSON.parse(await readFile(join(root, group, "prices"), "utf8")) as {
            success?: unknown;
            results?: unknown;
          };
          if (answer.success !== true || !Array.isArray(answer.results)) {
            throw new SourceError(`${name(date)}: unexpected content in group ${group}`);
          }
          rows.push(...toPriceRows(answer.results));
        }
        if (rows.length === 0) throw new SourceError(`${name(date)}: no price rows`);
        return rows;
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        // Kept, not fetched again by itself: the tool may be at fault, and a day is asked for once.
        throw new Error(`${reason} (if only this day fails, delete ${file} so it is downloaded again)`);
      } finally {
        await rm(into, { recursive: true, force: true });
      }
    },
  };
}
