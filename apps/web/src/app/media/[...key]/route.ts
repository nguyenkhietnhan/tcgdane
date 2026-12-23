import { readLocal } from "@/lib/storage/storage";

/** The local copy of the images (SCRUM-130). With R2 the pages link to the bucket instead. */
export async function GET(_request: Request, context: { params: Promise<{ key: string[] }> }) {
  const key = (await context.params).key.join("/");
  const local = (process.env.STORAGE_MODE || "local") === "local";
  const body = local && key.endsWith(".webp") ? await readLocal(key) : null;
  if (!body) return new Response("Not found", { status: 404 });
  return new Response(body, {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
