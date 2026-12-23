// Names of the copied images and their public addresses (SCRUM-130). Relative imports only:
// scripts load this file.

/** One part of a key. No part may be "." or "..", so a key never leaves the storage folder. */
const PART = /^(?!\.{1,2}$)[A-Za-z0-9._-]{1,200}$/;

export function isSafeKey(key: string): boolean {
  return key.length <= 500 && key.split("/").every((part) => PART.test(part));
}

/** The only place images are copied from (D18). */
export const SOURCE_HOST = "assets.tcgdex.net";

/** The key of a source address, or null when the address is not one to copy from. */
export function keyFor(sourceUrl: string): string | null {
  let url: URL;
  try {
    url = new URL(sourceUrl);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.host !== SOURCE_HOST) return null;
  // Anything unusual in a name is written as its code, for example "%3F" as "_253F".
  const path = url.pathname.slice(1).replace(/[^A-Za-z0-9./-]/g, (c) => `_${c.charCodeAt(0).toString(16)}`);
  const key = `tcgdex/${path}`;
  return isSafeKey(key) ? key : null;
}

/** The address a page loads a copy from, or null (a placeholder) when there is no copy. */
export function imageSrc(key: string | null | undefined, base = process.env.STORAGE_URL): string | null {
  if (!key) return null;
  return `${(base || "/media").replace(/\/+$/, "")}/${key}`;
}
