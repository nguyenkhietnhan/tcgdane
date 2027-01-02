// One daily run at a time, and what the last one did (SCRUM-146). Kept in memory: one server, one
// run a day. A restart forgets it, which the caller reads as a failure.

import { randomUUID } from "node:crypto";

export type PartResult = { ok: boolean; [count: string]: number | boolean };
export type Parts = { prices: () => Promise<PartResult>; fx: () => Promise<PartResult> };

export type RunState = {
  runId?: string;
  state: "none" | "running" | "succeeded" | "failed";
  startedAt?: string;
  finishedAt?: string;
  prices?: PartResult;
  fx?: PartResult;
};

export function createRunner(parts: Parts, onError: (part: keyof Parts, error: unknown) => void) {
  let current: RunState = { state: "none" };

  async function run(name: keyof Parts): Promise<PartResult> {
    try {
      const result = await parts[name]();
      if (!result.ok) onError(name, undefined);
      return result;
    } catch (error) {
      onError(name, error);
      return { ok: false };
    }
  }

  return {
    state: (): RunState => ({ ...current }),
    /** Null when a run is already going; else the work, which the caller must run. */
    start(): (() => Promise<void>) | null {
      if (current.state === "running") return null;
      const begun: RunState = { runId: randomUUID(), state: "running", startedAt: new Date().toISOString() };
      current = begun;
      return async () => {
        // Rates are saved even when the prices failed.
        const prices = await run("prices");
        const fx = await run("fx");
        current = {
          ...begun,
          state: prices.ok && fx.ok ? "succeeded" : "failed",
          finishedAt: new Date().toISOString(),
          prices,
          fx,
        };
      };
    },
  };
}
