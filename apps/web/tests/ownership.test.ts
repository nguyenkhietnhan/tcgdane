// Ownership on a real database (SCRUM-125): the app's own login, two verified collectors.
// Runs only when both addresses are set, against a local database with cards and prices:
//   OWNERSHIP_DATABASE_URL (login tcgdane_app) and OWNERSHIP_ADMIN_URL (to make the accounts).

import pg from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { withUser } from "@/lib/db";
import { addHolding } from "@/lib/portfolio/add";
import { deleteHolding, type Target, updateHolding } from "@/lib/portfolio/change";
import { listDashboardHoldings } from "@/lib/portfolio/dashboard-data";
import { listHoldings } from "@/lib/portfolio/holdings";
import { listPortfolios } from "@/lib/portfolio/list";

const appUrl = process.env.OWNERSHIP_DATABASE_URL;
const adminUrl = process.env.OWNERSHIP_ADMIN_URL;

describe.skipIf(!appUrl || !adminUrl)("collectors are separated", () => {
  let admin: pg.Client;
  let anna = "";
  let ben = "";
  let variantId = 0;
  let target: Target;

  beforeAll(async () => {
    vi.stubEnv("DATABASE_URL", appUrl!);
    admin = new pg.Client({ connectionString: adminUrl });
    await admin.connect();
    const account = async () =>
      (
        await admin.query(
          "insert into public.app_user (email, email_verified) values (gen_random_uuid() || '@example.com', true) returning id",
        )
      ).rows[0].id as string;
    anna = await account();
    ben = await account();
    variantId = Number(
      (await admin.query("select variant_id from public.price_check order by variant_id limit 1")).rows[0].variant_id,
    );
  });

  afterAll(async () => {
    await admin.query("delete from public.app_user where id = any($1::uuid[])", [[anna, ben]]);
    await admin.end();
  });

  it("lets a collector add and read a holding with its price and money", async () => {
    const [main] = await withUser(anna, listPortfolios);
    expect(main).toMatchObject({ name: "Main", isDefault: true, holdings: 0 });
    const cost = { usd: 5, vnd: 130_000, currency: "USD" as const };
    const holding = { portfolioId: main.id, variantId, condition: "NM" as const, quantity: 2, purchaseDate: "2026-01-10", cost };
    expect(await withUser(anna, (q) => addHolding(q, holding))).toEqual({ status: "added", quantity: 2 });
    expect(await withUser(anna, (q) => addHolding(q, holding))).toEqual({ status: "merged", quantity: 4 });

    const [saved] = await withUser(anna, (q) => listHoldings(q, main.id));
    expect(saved).toMatchObject({ quantity: 4, cost, purchaseDate: "2026-01-10", override: null });
    expect(saved.priceUsd).toBeGreaterThan(0);
    const [onDashboard] = await withUser(anna, listDashboardHoldings);
    expect(onDashboard.price!.points.at(-1)!.usd).toBe(saved.priceUsd);
    target = {
      portfolioId: main.id,
      holdingId: saved.id,
      shown: { quantity: 4, condition: "NM", cost, override: null },
    };
  });

  it("shows and changes nothing for another collector", async () => {
    expect((await withUser(ben, listPortfolios)).map((p) => p.id)).not.toContain(target.portfolioId);
    expect(await withUser(ben, (q) => listHoldings(q, target.portfolioId))).toEqual([]);
    expect(await withUser(ben, listDashboardHoldings)).toEqual([]);
    expect(await withUser(ben, (q) => updateHolding(q, target, { quantity: 9 }))).toBe("gone");
    expect(await withUser(ben, (q) => deleteHolding(q, target))).toBe("gone");
    const added = await withUser(ben, (q) =>
      addHolding(q, { portfolioId: target.portfolioId, variantId, condition: "NM", quantity: 1, purchaseDate: "2026-01-10", cost: null }),
    );
    expect(added.status).toBe("gone");
  });

  it("leaves no identity behind on the connection", async () => {
    const [row] = await withUser(ben, (q) => q<{ id: string }>("select app.current_user_id() as id"));
    expect(row.id).toBe(ben);
    const pool = (globalThis as { tcgdanePool?: pg.Pool }).tcgdanePool!;
    const after = await pool.query("select current_setting('app.user_id', true) as id, current_user as role");
    expect(after.rows[0]).toEqual({ id: "", role: "tcgdane_app" });
  });

  it("changes and removes a holding for its owner", async () => {
    expect(await withUser(anna, (q) => updateHolding(q, target, { quantity: 3 }))).toBe("ok");
    expect(await withUser(anna, (q) => updateHolding(q, target, { quantity: 9 }))).toBe("changed");
    const now = { ...target, shown: { ...target.shown, quantity: 3 } };
    expect(await withUser(anna, (q) => deleteHolding(q, now))).toBe("ok");
  });
});
