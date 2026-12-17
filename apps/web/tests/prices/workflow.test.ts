import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const workflow = readFileSync(
  path.resolve(import.meta.dirname, "../../../../.github/workflows/prices.yml"),
  "utf8",
).replace(/\r\n/g, "\n");

describe("prices workflow", () => {
  it("starts only by its daily schedule or by hand", () => {
    const on = workflow.slice(workflow.indexOf("\non:\n") + 5, workflow.indexOf("\npermissions:"));
    const triggers = [...on.matchAll(/^ {2}(\w+):/gm)].map((match) => match[1]);
    expect(triggers).toEqual(["schedule", "workflow_dispatch"]);
  });

  it("runs once a day", () => {
    const crons = [...workflow.matchAll(/cron: "([^"]+)"/g)].map((match) => match[1]);
    expect(crons).toEqual(["30 21 * * *"]);
  });

  it("saves exchange rates even when the price step fails", () => {
    const step = workflow.slice(workflow.indexOf("- name: Save the exchange rates"));
    expect(step).toContain("if: ${{ !cancelled() }}");
    expect(step).toContain("run: npm run ingest:fx");
  });
});
