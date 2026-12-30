// Copies the catalog's images into our storage, each one once (SCRUM-130).

import type { Query } from "../jobs-db.ts";
import { keyFor } from "./keys.ts";
import type { Storage } from "./storage.ts";

export type ImageTask = { table: "product" | "card_set"; id: number; sourceUrl: string | null; key: string | null };

export type CopySummary = { copied: number; held: number; failures: { what: string; reason: string }[] };

export type CopyStore = {
  /**
   * Every card with a source image or a recorded copy, and every set with a logo at the source,
   * without the pictures removed on request (SCRUM-163).
   */
  listImages(logos: Map<string, string>): Promise<ImageTask[]>;
  saveKey(task: ImageTask, key: string | null): Promise<void>;
};

/** `query` runs as `service_role`. */
export function createCopyStore(query: Query): CopyStore {
  return {
    async listImages(logos) {
      const cards = await query<{ id: number; image_url: string | null; image_key: string | null }>(
        `select id::int as id, image_url, image_key from public.product
          where (image_url is not null or image_key is not null) and image_removed_at is null order by id`,
      );
      const sets = await query<{ id: number; code: string; logo_key: string | null }>(
        `select s.id::int as id, s.code, s.logo_key from public.card_set s
           join public.game g on g.id = s.game_id
          where g.slug = 'pokemon' and s.logo_removed_at is null order by s.id`,
      );
      // A removed file is blocked for every card and set that would give it.
      const removed = await query<{ key: string | null; source_url: string | null }>(
        `select image_removed_key as key, image_url as source_url from public.product where image_removed_at is not null
         union all
         select logo_removed_key, null from public.card_set where logo_removed_at is not null`,
      );
      const blocked = new Set(removed.flatMap((r) => [r.key, r.source_url && keyFor(r.source_url)]).filter(Boolean));
      const tasks = [
        ...cards.map((c): ImageTask => ({ table: "product", id: c.id, sourceUrl: c.image_url, key: c.image_key })),
        // A set the source names no logo for keeps what it has.
        ...sets.flatMap((s): ImageTask[] => {
          const sourceUrl = logos.get(s.code);
          return sourceUrl ? [{ table: "card_set", id: s.id, sourceUrl, key: s.logo_key }] : [];
        }),
      ];
      return tasks.filter((t) => !(t.sourceUrl && blocked.has(keyFor(t.sourceUrl))));
    },
    async saveKey(task, key) {
      await query(
        task.table === "product"
          ? "update public.product set image_key = $2 where id = $1 and image_removed_at is null"
          : "update public.card_set set logo_key = $2 where id = $1 and logo_removed_at is null",
        [task.id, key],
      );
    },
  };
}

/** WebP files start "RIFF", four bytes of length, "WEBP". */
export function isWebp(body: Uint8Array): boolean {
  const text = (from: number) => String.fromCharCode(...body.subarray(from, from + 4));
  return body.length > 12 && text(0) === "RIFF" && text(8) === "WEBP";
}

export async function copyImages({
  tasks,
  storage,
  download,
  save,
  log = () => {},
}: {
  tasks: ImageTask[];
  storage: Storage;
  download: (sourceUrl: string) => Promise<Uint8Array<ArrayBuffer>>;
  save: CopyStore["saveKey"];
  log?: (line: string) => void;
}): Promise<CopySummary> {
  const summary: CopySummary = { copied: 0, held: 0, failures: [] };
  for (const [index, task] of tasks.entries()) {
    const what = `${task.table} ${task.id}`;
    try {
      // The source dropped the image: the card shows the placeholder again.
      if (task.sourceUrl === null) {
        await save(task, null);
        continue;
      }
      const key = keyFor(task.sourceUrl);
      if (!key) throw new Error("the address is not at the image source");
      if (await storage.has(key)) {
        summary.held++;
      } else {
        const body = await download(task.sourceUrl);
        if (!isWebp(body)) throw new Error("the answer is not an image");
        await storage.put(key, body, "image/webp");
        summary.copied++;
      }
      if (task.key !== key) await save(task, key);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      summary.failures.push({ what, reason });
      // The address changed and the new image is not copied: the old picture may be the wrong one.
      const changed = task.sourceUrl !== null && task.key !== null && task.key !== keyFor(task.sourceUrl);
      if (changed) {
        await save(task, null).catch(() => {
          summary.failures.push({ what, reason: "the old copy could not be removed from the record" });
        });
      }
    }
    if ((index + 1) % 200 === 0) log(`${index + 1} of ${tasks.length} images`);
  }
  return summary;
}
