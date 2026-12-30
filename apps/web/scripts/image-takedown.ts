// Removes one card image or set logo on a takedown request, or puts it back (SCRUM-163).
// Run: npm run image:takedown -- --card <id> (steps: planning/takedown-steps.md)
// Exit status: 0 done, 1 nothing done or something failed, 2 wrong arguments or settings.

import { jobSecrets, openJobDatabase } from "../src/lib/jobs-db.ts";
import { EXIT_DONE, EXIT_FAILED, EXIT_USAGE, missingSettings, redact } from "../src/lib/prices/cli.ts";
import { createStorage } from "../src/lib/storage/storage.ts";
import { databaseHost, isWrongStorage, parseArgs, USAGE } from "../src/lib/storage/takedown-cli.ts";
import { createTakedownStore, removeImage, restoreImage } from "../src/lib/storage/takedown.ts";

const url = process.env.JOB_DATABASE_URL ?? "";
const secrets = url
  ? [...jobSecrets(url), process.env.R2_ACCESS_KEY_ID ?? "", process.env.R2_SECRET_ACCESS_KEY ?? ""]
  : [];

async function main(): Promise<number> {
  const args = parseArgs(process.argv.slice(2));
  if (!args) {
    console.error(USAGE);
    return EXIT_USAGE;
  }
  const missing = missingSettings(process.env);
  if (missing.length > 0) {
    console.error(`Missing settings: ${missing.join(", ")}`);
    return EXIT_USAGE;
  }

  let storage;
  try {
    storage = createStorage();
  } catch (error) {
    console.error(redact(error instanceof Error ? error.message : String(error), secrets));
    return EXIT_USAGE;
  }
  const mode = process.env.STORAGE_MODE || "local";
  const host = databaseHost(url);
  console.log(`Database: ${host}; storage: ${mode}`);
  if (isWrongStorage(host, mode)) {
    console.error(
      "The database and the storage do not match. Use the live database with STORAGE_MODE=r2, or both local.",
    );
    return EXIT_USAGE;
  }

  const database = openJobDatabase(url);
  try {
    const store = createTakedownStore(database.query);
    if (args.restore) {
      const restored = await restoreImage(store, args.target);
      if (!restored) {
        console.error("Nothing to restore: no such card or set, or its picture was not removed.");
        return EXIT_FAILED;
      }
      for (const holder of restored) console.log(`Restored: ${holder.label} [${holder.id}]`);
      console.log("Now run `npm run copy:images` to copy the picture again.");
      return EXIT_DONE;
    }

    const removal = await removeImage(store, storage, args.target);
    if (!removal) {
      console.error("Nothing removed: no such card or set, or the card has no picture.");
      return EXIT_FAILED;
    }
    for (const holder of removal.holders) console.log(`Removed: ${holder.label} [${holder.id}]`);
    for (const key of removal.deleted) {
      console.log(`Deleted file: ${key}`);
      if (mode === "r2") console.log(`Now purge this address in Cloudflare: ${storage.url(key)}`);
    }
    if (removal.failures.length === 0) return EXIT_DONE;
    for (const { key, reason } of removal.failures) console.error(redact(`Not deleted: ${key}: ${reason}`, secrets));
    console.error("Pages no longer show the picture, but the file is still stored. Run the same command again.");
    return EXIT_FAILED;
  } finally {
    await database.close();
  }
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
