import { describe, expect, it } from "vitest";
import { openJobDatabase, safeError } from "../src/lib/jobs-db.ts";

describe("job database errors", () => {
  it("keep only the code of a connection or login failure, as the job log is public", () => {
    const dns = Object.assign(new Error("getaddrinfo ENOTFOUND db.secret.host"), { code: "ENOTFOUND" });
    const login = Object.assign(new Error('password authentication failed for user "jobs"'), { code: "28P01", severity: "FATAL" });
    expect(safeError(dns).message).toBe("database connection failed (ENOTFOUND)");
    expect(safeError(login).message).toBe("database connection failed (28P01)");
    expect(safeError(new AggregateError([], "")).message).toBe("database connection failed (no code)");
  });

  it("keep the message of a statement error", () => {
    const sql = Object.assign(new Error("permission denied for table fx_rate"), { code: "42501", severity: "ERROR" });
    expect(safeError(sql).message).toBe("permission denied for table fx_rate");
  });
});

describe("openJobDatabase", () => {
  it("refuses an unencrypted server on another computer", () => {
    expect(() => openJobDatabase("postgres://u:p@db.example.com:5432/d")).toThrow("sslmode=verify-full");
    expect(() => openJobDatabase("nonsense")).toThrow("not a database address");
  });

  it("accepts this computer, and a verified server elsewhere", async () => {
    await openJobDatabase("postgres://u:p@127.0.0.1:5432/d").close();
    await openJobDatabase("postgres://u:p@db.example.com:5432/d?sslmode=verify-full").close();
  });
});
