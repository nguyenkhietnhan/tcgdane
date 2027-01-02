import { afterEach, describe, expect, it, vi } from "vitest";
import { openJobDatabase, safeError } from "../src/lib/jobs-db.ts";

describe("job database errors", () => {
  it("keep only the code of a connection or login failure, as the job log is public", () => {
    const dns = Object.assign(new Error("getaddrinfo ENOTFOUND db.secret.host"), { code: "ENOTFOUND" });
    const login = Object.assign(new Error('password authentication failed for user "jobs"'), { code: "28P01", severity: "FATAL" });
    expect(safeError(dns).message).toBe("database connection failed (ENOTFOUND)");
    expect(safeError(login).message).toBe("database connection failed (28P01)");
    expect(safeError(new AggregateError([], "")).message).toBe("database connection failed (no code)");
  });

  it("keep only the code of any fatal server error", () => {
    const pooler = Object.assign(new Error("Tenant or user jobs.secret not found"), { code: "XX000", severity: "FATAL" });
    expect(safeError(pooler).message).toBe("database connection failed (XX000)");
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

  it("refuses parameters that would get round the check", () => {
    expect(() => openJobDatabase("postgres://u:p@localhost/d?host=db.example.com")).toThrow("not as a parameter");
    expect(() => openJobDatabase("postgres://u:p@db.example.com/d?sslmode=verify-full&sslmode=disable")).toThrow("sslmode");
  });

  it("accepts this computer, and a verified server elsewhere", async () => {
    await openJobDatabase("postgres://u:p@127.0.0.1:5432/d").close();
    await openJobDatabase("postgres://u:p@db.example.com:5432/d?sslmode=verify-full").close();
  });

  describe("with a named plain host", () => {
    afterEach(() => vi.unstubAllEnvs());

    it("accepts that host without TLS, and no other", async () => {
      vi.stubEnv("JOB_DATABASE_PLAIN_HOST", "db-internal");
      await openJobDatabase("postgres://u:p@db-internal:5432/d").close();
      for (const host of ["db.example.com", "db-internal.example.com", "other-db-internal", "db"]) {
        expect(() => openJobDatabase(`postgres://u:p@${host}:5432/d`), host).toThrow("sslmode=verify-full");
      }
      expect(() => openJobDatabase("postgres://u:p@db-internal/d?host=db.example.com")).toThrow("not as a parameter");
    });
  });
});
