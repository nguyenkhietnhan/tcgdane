import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import ResetPasswordPage from "@/app/reset-password/page";

const connection = vi.fn<() => Promise<void>>();
const createClient = vi.fn(async () => ({ auth: { getUser: async () => ({ data: { user: { id: "u1" } } }) } }));

vi.mock("next/server", () => ({ connection: () => connection() }));
vi.mock("next/headers", () => ({ cookies: async () => ({ has: () => true }) }));
vi.mock("@/lib/supabase/server", () => ({ createClient: () => createClient() }));
vi.mock("@/app/reset-password/actions", () => ({}));

/** The async component behind the page's Suspense boundary. */
function renderGuarded() {
  const main = ResetPasswordPage() as ReactElement<{ children: ReactElement<{ children: ReactElement }>[] }>;
  const guarded = main.props.children[1].props.children;
  return (guarded.type as () => Promise<ReactElement>)();
}

describe("ResetPasswordPage (SCRUM-85)", () => {
  it("waits for a request before it reads the session", async () => {
    let release = () => {};
    connection.mockReturnValue(new Promise<void>((resolve) => (release = resolve)));

    const content = renderGuarded();
    await Promise.resolve();
    expect(createClient).not.toHaveBeenCalled();

    release();
    await content;
    expect(createClient).toHaveBeenCalledOnce();
  });
});
