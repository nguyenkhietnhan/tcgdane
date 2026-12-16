// Prints the tag the release workflow creates (SCRUM-67).
// Usage: <tags, one per line> | node apps/web/scripts/next-version.ts --branch main|dev [--bump patch|minor|major]
// Without --bump, the marker in the COMMIT_MESSAGE variable decides (SCRUM-76); without either, patch.
import { bumpFromMessage, nextTag, type Branch, type Bump } from "../src/lib/release/next-tag.ts";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? undefined : process.argv[i + 1];
}

async function readStdin(): Promise<string> {
  let text = "";
  for await (const chunk of process.stdin) text += chunk;
  return text;
}

const branch = arg("branch");
const bump = arg("bump") ?? bumpFromMessage(process.env.COMMIT_MESSAGE ?? "");
if (branch !== "main" && branch !== "dev") {
  console.error("--branch must be main or dev");
  process.exit(1);
}
if (bump !== "patch" && bump !== "minor" && bump !== "major") {
  console.error("--bump must be patch, minor or major");
  process.exit(1);
}

try {
  const tags = (await readStdin()).split("\n").map((t) => t.trim()).filter(Boolean);
  console.log(nextTag({ tags, branch: branch as Branch, bump: bump as Bump }));
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
