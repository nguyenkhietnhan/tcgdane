import { describe, expect, it, vi } from "vitest";
import { fxRunFailed } from "../src/lib/fx/cli.ts";
import { createRunner } from "../src/lib/jobs-run/runner.ts";
import { refusal } from "../src/lib/jobs-run/secret.ts";

const ok = async () => ({ ok: true, added: 1 });

describe("the trigger secret", () => {
  const secret = "s".repeat(32);

  it("hides the route until a secret of 32 characters is set", () => {
    expect(refusal(`Bearer ${secret}`, undefined)).toBe(404);
    expect(refusal("Bearer short", "short")).toBe(404);
    expect(refusal(`Bearer ${"s".repeat(31)}`, "s".repeat(31))).toBe(404);
  });

  it("accepts only that secret", () => {
    expect(refusal(null, secret)).toBe(401);
    expect(refusal(secret, secret)).toBe(401);
    expect(refusal(`Bearer ${"t".repeat(32)}`, secret)).toBe(401);
    expect(refusal(`Bearer ${secret}`, secret)).toBeNull();
    expect(refusal(`Bearer ${secret}`, `${secret} \n`)).toBeNull();
  });
});

describe("the daily run", () => {
  it("runs prices then rates, one run at a time", async () => {
    const order: string[] = [];
    const runner = createRunner(
      { prices: async () => (order.push("prices"), ok()), fx: async () => (order.push("fx"), ok()) },
      vi.fn(),
    );
    expect(runner.state()).toEqual({ state: "none" });

    const work = runner.start()!;
    const { runId, state } = runner.state();
    expect(state).toBe("running");
    expect(runner.start()).toBeNull();
    await work();

    expect(order).toEqual(["prices", "fx"]);
    expect(runner.state()).toMatchObject({ runId, state: "succeeded", prices: { ok: true }, fx: { ok: true } });
    expect(runner.start()).not.toBeNull();
    expect(runner.state().runId).not.toBe(runId);
  });

  it("still saves rates when prices fail, and fails the run without the error's text", async () => {
    const onError = vi.fn();
    const fx = vi.fn(ok);
    const failure = new Error("connect to db-internal failed");
    const runner = createRunner({ prices: () => Promise.reject(failure), fx }, onError);
    await runner.start()!();

    expect(fx).toHaveBeenCalled();
    expect(runner.state()).toMatchObject({ state: "failed", prices: { ok: false }, fx: { ok: true } });
    expect(JSON.stringify(runner.state())).not.toContain("db-internal");
    expect(onError).toHaveBeenCalledWith("prices", failure);
  });

  it("fails when a part reports failures", async () => {
    const onError = vi.fn();
    const runner = createRunner({ prices: ok, fx: async () => ({ ok: false }) }, onError);
    await runner.start()!();
    expect(runner.state().state).toBe("failed");
    expect(onError).toHaveBeenCalledWith("fx", undefined);
  });

  it("counts a rate run with no stored rate as failed", () => {
    const summary = { latestDate: "2026-12-25", added: 0, skipped: 0, stored: 0, failures: [] };
    expect(fxRunFailed(summary)).toBe(true);
    expect(fxRunFailed({ ...summary, stored: 5 })).toBe(false);
  });
});
