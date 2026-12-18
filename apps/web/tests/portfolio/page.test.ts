import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PortfolioPage from "@/app/portfolio/page";

const connection = vi.fn<() => Promise<void>>();
const createClient = vi.fn();

vi.mock("next/server", () => ({ connection: () => connection() }));
vi.mock("@/lib/supabase/server", () => ({ createClient: () => createClient() }));
vi.mock("@/app/portfolio/actions", () => ({}));

/** The async component behind the page's Suspense boundary. */
function renderContent() {
  const main = PortfolioPage() as ReactElement<{ children: ReactElement<{ children: ReactElement }> }>;
  const content = main.props.children.props.children;
  return (content.type as () => Promise<ReactElement>)();
}

describe("PortfolioPage (SCRUM-85)", () => {
  beforeEach(() => {
    connection.mockReset();
    createClient.mockReset();
    createClient.mockResolvedValue({ auth: { getUser: async () => ({ data: { user: null }, error: null }) } });
  });

  it("waits for a request before it reads the session", async () => {
    let release = () => {};
    connection.mockReturnValue(new Promise<void>((resolve) => (release = resolve)));

    const content = renderContent();
    await Promise.resolve();
    expect(createClient).not.toHaveBeenCalled();

    release();
    await content;
    expect(createClient).toHaveBeenCalledOnce();
  });

  it("lets the prerender interruption through instead of showing signed out", async () => {
    connection.mockRejectedValue(new Error("prerender interrupted"));

    await expect(renderContent()).rejects.toThrow("prerender interrupted");
    expect(createClient).not.toHaveBeenCalled();
  });
});
