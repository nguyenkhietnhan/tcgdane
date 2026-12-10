// Claude Code PostToolUse hook: lint the file that was just written or edited.
// Reads the hook JSON from stdin. Exit 0 when clean or not applicable; exit 2 (stderr goes to Claude) on lint errors.
import { spawnSync } from "node:child_process";
import path from "node:path";

const LINTABLE = /\.(?:[cm]?[jt]sx?)$/;

let input = "";
for await (const chunk of process.stdin) input += chunk;

let file;
try {
  const data = JSON.parse(input);
  file = data.tool_response?.filePath ?? data.tool_input?.file_path;
} catch {
  process.exit(0);
}
if (!file || !LINTABLE.test(file)) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const rel = path.relative(root, path.resolve(root, file));
if (rel.startsWith("..") || path.isAbsolute(rel)) process.exit(0); // outside this repo

const result = spawnSync("npx", ["eslint", "--no-warn-ignored", rel], {
  cwd: root,
  encoding: "utf8",
  shell: true,
});

if (result.status === 0) process.exit(0);
process.stderr.write(`ESLint failed for ${rel}. Fix these problems before continuing:\n${result.stdout}${result.stderr}`);
process.exit(2);
