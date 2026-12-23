import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import ResetPasswordPage from "@/app/reset-password/page";

const connection = vi.fn<() => Promise<void>>();
const has = vi.fn(() => true);

vi.mock("next/server", () => ({ connection: () => connection() }));
vi.mock("next/headers", () => ({ cookies: async () => ({ has }) }));
vi.mock("@/app/reset-password/actions", () => ({}));

/** The async component behind the page's Suspense boundary. */
function renderGuarded() {
  const main = ResetPasswordPage() as ReactElement<{ children: ReactElement<{ children: ReactElement }>[] }>;
  const guarded = main.props.children[1].props.children;
  return (guarded.type as () => Promise<ReactElement>)();
}

describe("ResetPasswordPage (SCRUM-85)", () => {
  it("waits for a request before it reads the cookie", async () => {
    let release = () => {};
    connection.mockReturnValue(new Promise<void>((resolve) => (release = resolve)));

    const content = renderGuarded();
    await Promise.resolve();
    expect(has).not.toHaveBeenCalled();

    release();
    await content;
    expect(has).toHaveBeenCalledOnce();
  });
});
