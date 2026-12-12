import { describe, expect, it } from "vitest";
import { supabaseEnv } from "@/lib/supabase/env";

describe("supabaseEnv", () => {
  it("returns both values", () => {
    expect(
      supabaseEnv({ NEXT_PUBLIC_SUPABASE_URL: "http://x", NEXT_PUBLIC_SUPABASE_ANON_KEY: "k" }),
    ).toEqual({ url: "http://x", anonKey: "k" });
  });

  it("names every missing variable", () => {
    expect(() => supabaseEnv({})).toThrow(
      "NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY",
    );
    expect(() => supabaseEnv({ NEXT_PUBLIC_SUPABASE_URL: "http://x" })).toThrow(
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    );
  });
});
