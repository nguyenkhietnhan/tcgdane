// Copies card images and set logos into our storage (SCRUM-130). Run: npm run copy:images
// Exit status: 0 done, 1 something failed, 2 arguments given or a setting missing.

import { createTcgdexSource, TCGDEX_ASSET_URL, USER_AGENT } from "../src/lib/catalog/tcgdex.ts";
import { createPacedGet } from "../src/lib/http/paced-fetch.ts";
import { jobSecrets, openJobDatabase } from "../src/lib/jobs-db.ts";
import { EXIT_DONE, EXIT_FAILED, EXIT_USAGE, missingSettings, redact } from "../src/lib/prices/cli.ts";
import { copyImages, createCopyStore } from "../src/lib/storage/copy.ts";
import { createStorage } from "../src/lib/storage/storage.ts";

const url = process.env.JOB_DATABASE_URL ?? "";
const secrets = url
  ? [...jobSecrets(url), process.env.R2_ACCESS_KEY_ID ?? "", process.env.R2_SECRET_ACCESS_KEY ?? ""]
  : [];

async function main(): Promise<number> {
  if (process.argv.length > 2) {
    console.error("Usage: npm run copy:images");
    return EXIT_USAGE;
  }
  const missing = missingSettings(process.env);
  if (missing.length > 0) {
    console.error(`Missing settings: ${missing.join(", ")}`);
    return EXIT_USAGE;
  }

  const storage = createStorage();
  const sets = await createTcgdexSource().listSets();
  // TCGdex gives a logo address without the file type.
  const logos = new Map(sets.flatMap((set) => (set.logo ? [[set.id, `${set.logo}.webp`] as const] : [])));

  const get = createPacedGet(TCGDEX_ASSET_URL, { "User-Agent": USER_AGENT }, { minGapMs: 100 });
  const database = openJobDatabase(url);
  let summary;
  try {
    const store = createCopyStore(database.query);
    summary = await copyImages({
      tasks: await store.listImages(logos),
      storage,
      // keyFor has checked that the address is on the asset host.
      download: (source) =>
        get(new URL(source).pathname.slice(1), async (response) => new Uint8Array(await response.arrayBuffer())),
      save: store.saveKey,
      log: (line) => console.log(line),
    });
  } finally {
    await database.close();
  }

  console.log(`Images copied: ${summary.copied}, already held: ${summary.held}`);
  if (summary.failures.length === 0) return EXIT_DONE;
  console.error(`Failed (${summary.failures.length}):`);
  for (const { what, reason } of summary.failures) console.error(redact(`  ${what}: ${reason}`, secrets));
  return EXIT_FAILED;
}

main().then(
  (code) => {
    process.exitCode = code;
  },
  (error) => {
    console.error(redact(error instanceof Error ? error.message : String(error), secrets));
    process.exitCode = EXIT_FAILED;
  },
);
