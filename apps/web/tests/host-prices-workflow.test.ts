import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// The host's daily run (SCRUM-146). The rules that must survive an edit of the workflow.
const read = (name: string) =>
  readFileSync(path.join(__dirname, "..", "..", "..", ".github", "workflows", name), "utf8").replaceAll("\r\n", "\n");

describe("host-prices.yml", () => {
  const text = read("host-prices.yml");

  it("runs once a day after the price source publishes, and by hand", () => {
    expect(text).toContain('cron: "30 22 * * *"');
    expect(text.match(/cron:/g)).toHaveLength(1);
    expect(text).toContain("workflow_dispatch:");
    expect(text).not.toMatch(/^\s+(push|pull_request):/m);
  });

  it("needs nothing from the repository and no rights on it", () => {
    expect(text).not.toContain("actions/checkout");
    expect(text).toContain("permissions: {}");
  });

  it("calls nothing without its two secrets, and only over https", () => {
    expect(text.indexOf("nothing was called")).toBeLessThan(text.indexOf("curl "));
    expect(text).toContain("https://*|http://localhost:*)");
    expect(text).not.toMatch(/--location|-L /);
  });

  it("waits at most 30 minutes and checks it is the same run", () => {
    expect(text).toContain("WAIT_SECONDS:-1800");
    expect(text).toContain('!= "$run"');
  });
});
