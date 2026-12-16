// Next build tag (SCRUM-67). Pure, no imports: Node runs this file directly in the release workflow.

export type Branch = "main" | "dev";
export type Bump = "patch" | "minor" | "major";

const STABLE = /^v(\d+)\.(\d+)\.(\d+)$/;

type Version = [number, number, number];

/**
 * The bump a commit asks for (SCRUM-76): `[bump:minor]` or `[bump:major]` at the end of its
 * first line. Anywhere else, or any other value, means patch.
 */
export function bumpFromMessage(message: string): Bump {
  const subject = message.split("\n", 1)[0].trimEnd();
  if (subject.endsWith("[bump:major]")) return "major";
  if (subject.endsWith("[bump:minor]")) return "minor";
  return "patch";
}

/** Highest stable tag (`vX.Y.Z` only, compared by number). Pre-release tags never count. */
export function latestStable(tags: string[]): Version | undefined {
  let best: Version | undefined;
  for (const tag of tags) {
    const m = STABLE.exec(tag.trim());
    if (!m) continue;
    const v: Version = [Number(m[1]), Number(m[2]), Number(m[3])];
    if (!best || compare(v, best) > 0) best = v;
  }
  return best;
}

function compare(a: Version, b: Version): number {
  return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
}

/**
 * The tag to create for a push. On `main`: the stable tag after the highest stable one
 * (`bump` patch, minor or major). On `dev`: `v<base patch + 1>-dev.<N>`, N one more than the
 * existing dev tags for that version; `bump` is ignored there.
 */
export function nextTag(input: { tags: string[]; branch: Branch; bump?: Bump }): string {
  const { tags, branch, bump = "patch" } = input;
  const base = latestStable(tags);
  if (!base) throw new Error("No stable tag (vX.Y.Z) exists; push the backfill tags first.");
  const [major, minor, patch] = base;

  if (branch === "dev") {
    const target = `v${major}.${minor}.${patch + 1}`;
    const prefix = `${target}-dev.`;
    const used = tags.filter((t) => t.trim().startsWith(prefix)).length;
    return `${prefix}${used + 1}`;
  }

  if (bump === "major") return `v${major + 1}.0.0`;
  if (bump === "minor") return `v${major}.${minor + 1}.0`;
  return `v${major}.${minor}.${patch + 1}`;
}
