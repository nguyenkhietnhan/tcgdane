import { describe, expect, it } from "vitest";
import { setHref } from "@/lib/browse/set-href";

describe("setHref", () => {
  it("names the game and the code", () => {
    expect(setHref("pokemon", "sv1")).toBe("/sets/pokemon/sv1");
  });

  it("gives two games with one code two addresses", () => {
    expect(setHref("pokemon", "x1")).not.toBe(setHref("other", "x1"));
  });

  it("encodes characters that are not safe in an address", () => {
    expect(setHref("pokemon", "a b&c")).toBe("/sets/pokemon/a%20b%26c");
    expect(setHref("pokemon", "a/b")).toBe("/sets/pokemon/a%2Fb");
  });
});
