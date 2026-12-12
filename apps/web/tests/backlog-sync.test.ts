import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

type Story = { sprint: string; points: string; deps: string };

const planning = (file: string) =>
  readFileSync(path.join(__dirname, "..", "..", "..", "planning", file), "utf8").replace(/\r\n/g, "\n");

const normalize = (deps: string) =>
  deps
    .split(",")
    .map((d) => d.trim())
    .filter((d) => d && d.toLowerCase() !== "none")
    .join(",");

/** Backlog table in the sprint plan: | Sprint | Epic | Story | Points | Status | Dependencies | */
function planStories(): Map<string, Story> {
  const section = planning("tcgdane-sprint-plan.md").split("## 6. Backlog table")[1].split("\n## ")[0];
  const stories = new Map<string, Story>();
  for (const line of section.split("\n")) {
    const cells = line.split("|").map((c) => c.trim());
    const id = cells[3]?.match(/^([A-Z]-\d+)\b/)?.[1];
    if (!id) continue;
    stories.set(id, { sprint: cells[1], points: cells[4], deps: normalize(cells[6]) });
  }
  return stories;
}

/** Split one CSV line, honouring double quotes. */
function csvCells(line: string): string[] {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (const ch of line) {
    if (ch === '"') quoted = !quoted;
    else if (ch === "," && !quoted) {
      cells.push(cell);
      cell = "";
    } else cell += ch;
  }
  cells.push(cell);
  return cells;
}

/** CSV columns: Sprint, Epic, ID, Story, Points, MoSCoW, Status, Dependencies */
function csvStories(): Map<string, Story> {
  const stories = new Map<string, Story>();
  for (const line of planning("tcgdane-backlog.csv").split("\n").slice(1)) {
    if (!line.trim()) continue;
    const c = csvCells(line);
    stories.set(c[2], { sprint: c[0], points: c[4], deps: normalize(c[7] ?? "") });
  }
  return stories;
}

describe("sprint plan and backlog CSV agree", () => {
  const plan = planStories();
  const csv = csvStories();

  it("find the stories in both files", () => {
    expect(plan.size).toBeGreaterThan(0);
    expect(csv.size).toBeGreaterThan(0);
  });

  it("list the same story IDs", () => {
    expect([...csv.keys()].sort()).toEqual([...plan.keys()].sort());
  });

  it("give each story the same sprint, points and dependencies", () => {
    for (const [id, story] of plan) {
      const other = csv.get(id);
      expect({ id, ...other }).toEqual({ id, sprint: story.sprint, points: story.points, deps: story.deps });
    }
  });
});
