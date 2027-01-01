import { describe, expect, it, vi } from "vitest";
import { connectWithRetry } from "@/lib/db/connect";

const timeout = () => new Error("Connection terminated due to connection timeout");
const coded = (code: string) => Object.assign(new Error("failed"), { code });

describe("connectWithRetry", () => {
  it("tries once more after a connect timeout or a database that is not up yet", async () => {
    for (const error of [timeout(), coded("ECONNREFUSED"), coded("57P03")]) {
      const connect = vi.fn().mockRejectedValueOnce(error).mockResolvedValue("client");
      expect(await connectWithRetry(connect)).toBe("client");
      expect(connect).toHaveBeenCalledTimes(2);
    }
  });

  it("gives up after the second failure", async () => {
    const connect = vi.fn().mockRejectedValue(timeout());
    await expect(connectWithRetry(connect)).rejects.toThrow("connection timeout");
    expect(connect).toHaveBeenCalledTimes(2);
  });

  it("does not try again for a full pool or a refused login", async () => {
    for (const error of [new Error("timeout exceeded when trying to connect"), coded("28P01")]) {
      const connect = vi.fn().mockRejectedValue(error);
      await expect(connectWithRetry(connect)).rejects.toBe(error);
      expect(connect).toHaveBeenCalledTimes(1);
    }
  });
});
