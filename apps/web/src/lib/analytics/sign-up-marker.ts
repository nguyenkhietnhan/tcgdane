/**
 * How a new Google account reaches the analytics (SCRUM-151): the sign-in library sends a newly
 * registered visitor to an address with this marker, and the page records `sign_up` and takes the
 * marker off again. A returning account goes to the address without it.
 */

const KEY = "signup";
const VALUE = "google";
const MARKER = `${KEY}=${VALUE}`;

function split(address: string): { path: string; query: string[]; hash: string } {
  const at = address.indexOf("#");
  const hash = at < 0 ? "" : address.slice(at);
  const [path, ...rest] = (at < 0 ? address : address.slice(0, at)).split("?");
  return { path, query: rest.join("?").split("&").filter(Boolean), hash };
}

function join(path: string, query: string[], hash: string): string {
  return `${path}${query.length ? `?${query.join("&")}` : ""}${hash}`;
}

/** The path with the marker added; its own query and fragment stay as they are. */
export function withSignUpMarker(path: string): string {
  const { path: base, query, hash } = split(path);
  return join(base, [...query, MARKER], hash);
}

/** The address without the marker, or null when it has none. Everything else is left as written. */
export function withoutSignUpMarker(address: string): string | null {
  const { path, query, hash } = split(address);
  const kept = query.filter((part) => part !== MARKER);
  return kept.length === query.length ? null : join(path, kept, hash);
}

/** Records the sign-up a marked address stands for, once: the marker is taken off with it. */
export function countSignUp(address: string, record: () => void, replace: (rest: string) => void): void {
  const rest = withoutSignUpMarker(address);
  if (rest === null) return;
  record();
  replace(rest);
}
