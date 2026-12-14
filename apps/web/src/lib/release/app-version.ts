// Build version (SCRUM-67): the tag on the built commit, else the short commit SHA, else empty.
// Plain imports only: Node runs this through scripts/build.ts.

type FetchLike = (url: string, init?: { headers?: Record<string, string>; signal?: AbortSignal }) => Promise<{
  ok: boolean;
  json(): Promise<unknown>;
}>;

export type VersionLookup = {
  /** Commit being built (`VERCEL_GIT_COMMIT_SHA`). Empty for a local build. */
  sha?: string;
  /** `owner/name` of the GitHub repository. */
  repo?: string;
  /** Optional token. Without it the lookup is unauthenticated (public repository). */
  token?: string;
  fetch?: FetchLike;
  timeoutMs?: number;
};

const PAGES = 5;

type TagInfo = { name: string; commit: { sha: string } };

/** Stable tag first; otherwise the highest `-dev.N`. Returns the name without the leading `v`. */
export function pickTag(names: string[]): string | undefined {
  const stable = names.filter((n) => /^v\d+\.\d+\.\d+$/.test(n));
  if (stable.length > 0) return stable[0].slice(1);
  const dev = names
    .map((n) => ({ n, m: /^v\d+\.\d+\.\d+-dev\.(\d+)$/.exec(n) }))
    .filter((x): x is { n: string; m: RegExpExecArray } => x.m !== null)
    .sort((a, b) => Number(b.m[1]) - Number(a.m[1]));
  return dev[0]?.n.slice(1);
}

/** Never throws: any failure gives the short commit SHA. */
export async function resolveAppVersion(lookup: VersionLookup): Promise<string> {
  const { sha, repo, token, timeoutMs = 5000 } = lookup;
  if (!sha) return "";
  const short = sha.slice(0, 7);
  if (!repo) return short;
  const doFetch: FetchLike = lookup.fetch ?? ((url, init) => fetch(url, init));
  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "tcgdane-build",
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    const matching: string[] = [];
    for (let page = 1; page <= PAGES; page++) {
      const res = await doFetch(`https://api.github.com/repos/${repo}/tags?per_page=100&page=${page}`, {
        headers,
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!res.ok) return short;
      const tags = (await res.json()) as TagInfo[];
      for (const tag of tags) if (tag.commit?.sha === sha) matching.push(tag.name);
      if (tags.length < 100) break;
    }
    return pickTag(matching) ?? short;
  } catch {
    return short;
  }
}
