import { describe, expect, it } from "vitest";
import { localOnly } from "./database";

describe("the database tests' address", () => {
  it("accepts this computer", () => {
    for (const host of ["127.0.0.1", "localhost", "[::1]"]) {
      expect(() => localOnly(`postgresql://u:p@${host}:5432/x`)).not.toThrow();
    }
  });

  it("refuses anything else, also through a parameter", () => {
    for (const url of ["postgresql://u:p@db.example.com/x", "postgresql://u:p@127.0.0.1/x?host=db.example.com"]) {
      expect(() => localOnly(url)).toThrow("on this computer");
    }
  });
});
