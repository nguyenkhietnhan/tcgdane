// Where the copied images are kept (SCRUM-130): a local folder now, Cloudflare R2 at deploy.

import { mkdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { AwsClient } from "aws4fetch";
import { imageSrc, isSafeKey } from "./keys.ts";

export type Storage = {
  put(key: string, body: Uint8Array<ArrayBuffer>, contentType: string): Promise<void>;
  has(key: string): Promise<boolean>;
  /** A file that is already gone counts as deleted. */
  delete(key: string): Promise<void>;
  url(key: string): string;
};

type Env = Record<string, string | undefined>;

/** The local folder, from the folder the app and the scripts run in (`apps/web`). */
export function storageDirectory(env: Env = process.env): string {
  return resolve(/* turbopackIgnore: true */ env.STORAGE_DIR || ".storage");
}

function fileOf(directory: string, key: string): string {
  if (!isSafeKey(key)) throw new Error("not a storage key");
  return resolve(/* turbopackIgnore: true */ directory, key);
}

export function localStorage(directory: string, base?: string): Storage {
  return {
    async put(key, body) {
      const file = fileOf(directory, key);
      await mkdir(dirname(file), { recursive: true });
      // Renamed when whole, so a stopped copy is not taken as held.
      await writeFile(`${file}.part`, body);
      await rename(`${file}.part`, file);
    },
    has: (key) => stat(fileOf(directory, key)).then((found) => found.isFile(), () => false),
    async delete(key) {
      const file = fileOf(directory, key);
      await rm(file, { force: true });
      await rm(`${file}.part`, { force: true });
    },
    url: (key) => imageSrc(key, base)!,
  };
}

/** The bytes of a local copy, or null when there is none. */
export async function readLocal(key: string, directory = storageDirectory()): Promise<Uint8Array<ArrayBuffer> | null> {
  if (!isSafeKey(key)) return null;
  try {
    return new Uint8Array(await readFile(/* turbopackIgnore: true */ fileOf(directory, key)));
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT" || code === "EISDIR" || code === "ENOTDIR") return null;
    throw error;
  }
}

export type R2Settings = {
  accountId: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  /** Public address of the bucket. */
  base: string;
};

export function r2Storage(settings: R2Settings, fetchFn: typeof fetch = fetch): Storage {
  const client = new AwsClient({
    accessKeyId: settings.accessKeyId,
    secretAccessKey: settings.secretAccessKey,
    service: "s3",
    region: "auto",
  });
  const address = (key: string) => {
    if (!isSafeKey(key)) throw new Error("not a storage key");
    return `https://${settings.accountId}.r2.cloudflarestorage.com/${settings.bucket}/${key}`;
  };
  const send = async (key: string, init: RequestInit) => fetchFn(await client.sign(address(key), init));

  return {
    async put(key, body, contentType) {
      const response = await send(key, {
        method: "PUT",
        body,
        headers: { "Content-Type": contentType, "Cache-Control": "public, max-age=31536000" },
      });
      if (!response.ok) throw new Error(`storing ${key}: HTTP ${response.status}`);
    },
    async has(key) {
      const response = await send(key, { method: "HEAD" });
      if (response.status === 404) return false;
      if (!response.ok) throw new Error(`looking for ${key}: HTTP ${response.status}`);
      return true;
    },
    async delete(key) {
      const response = await send(key, { method: "DELETE" });
      // A missing object answers 204, so a 404 means a wrong bucket or account.
      if (!response.ok) throw new Error(`deleting ${key}: HTTP ${response.status}`);
    },
    url: (key) => imageSrc(key, settings.base)!,
  };
}

const R2_SETTINGS = ["R2_ACCOUNT_ID", "R2_BUCKET", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "STORAGE_URL"] as const;

/** The backend STORAGE_MODE names: "local" (also when unset) or "r2". */
export function createStorage(env: Env = process.env): Storage {
  const mode = env.STORAGE_MODE || "local";
  if (mode === "local") return localStorage(storageDirectory(env), env.STORAGE_URL);
  if (mode !== "r2") throw new Error('STORAGE_MODE must be "local" or "r2"');
  const missing = R2_SETTINGS.filter((name) => !env[name]);
  if (missing.length > 0) throw new Error(`Missing settings: ${missing.join(", ")}`);
  return r2Storage({
    accountId: env.R2_ACCOUNT_ID!,
    bucket: env.R2_BUCKET!,
    accessKeyId: env.R2_ACCESS_KEY_ID!,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY!,
    base: env.STORAGE_URL!,
  });
}
