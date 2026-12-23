// Ownership on a real database (SCRUM-125): the app's own login, two verified collectors.
// Run with `npm run test:accounts`; skipped without a database. It makes the card and price it uses.

import pg from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { withUser } from "@/lib/db";
import { addHolding } from "@/lib/portfolio/add";
import { deleteHolding, type Target, updateHolding } from "@/lib/portfolio/change";
import { listDashboardHoldings } from "@/lib/portfolio/dashboard-data";
import { listHoldings } from "@/lib/portfolio/holdings";
import { listPortfolios } from "@/lib/portfolio/list";
import { testDatabase } from "./database";

const database = testDatabase();
const GAME = `ownership-${crypto.randomUUID()}`;

describe.skipIf(!database)("collectors are separated", () => {
  let admin: pg.Client;
  let anna = "";
  let ben = "";
  let variantId = 0;
  let target: Target;

  beforeAll(async () => {
    vi.stubEnv("DATABASE_URL", database!.app);
    admin = new pg.Client({ connectionString: database!.admin });
    await admin.connect();
    const account = async () =>
      (
        await admin.query(
          "insert into public.app_user (email, email_verified) values (gen_random_uuid() || '@example.com', true) returning id",
        )
      ).rows[0].id as string;
    anna = await account();
    ben = await account();
    const made = await admin.query(
      `with g as (insert into public.game (slug, name) values ($1, 'Test') returning id),
            s as (insert into public.card_set (game_id, code, name) select id, 't', 'Test' from g returning id),
            p as (insert into public.product (set_id, key, type, name) select id, 't-1', 'card', 'Testmon' from s returning id)
       insert into public.variant (product_id, finish) select id, 'Normal' from p returning id`,
      [GAME],
    );
    variantId = Number(made.rows[0].id);
    // The source name is the game's, so removing it below touches no real run.
    await admin.query("insert into public.price_point values ($1, $2, current_date, 12.5)", [variantId, GAME]);
    await admin.query("insert into public.price_check values ($1, $2, current_date)", [variantId, GAME]);
    await admin.query("insert into public.price_run values ($1, current_date)", [GAME]);
  });

  afterAll(async () => {
    await admin.query("delete from public.app_user where id = any($1::uuid[])", [[anna, ben]]);
    await admin.query("delete from public.price_run where source = $1", [GAME]);
    for (const [table, key] of [
      ["variant", "product_id in (select p.id from public.product p join public.card_set s on s.id = p.set_id join public.game g on g.id = s.game_id where g.slug = $1)"],
      ["product", "set_id in (select s.id from public.card_set s join public.game g on g.id = s.game_id where g.slug = $1)"],
      ["card_set", "game_id in (select id from public.game where slug = $1)"],
      ["game", "slug = $1"],
    ]) {
      await admin.query(`delete from public.${table} where ${key}`, [GAME]);
    }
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

  it("lets another collector neither rename nor delete the portfolio", async () => {
    const renamed = await withUser(ben, (q) =>
      q("update public.portfolio set name = 'Mine' where id = $1 returning id", [target.portfolioId]),
    );
    expect(renamed).toEqual([]);
    const [deleted] = await withUser(ben, (q) =>
      q<{ result: { status: string } }>("select public.delete_portfolio($1, 100) as result", [target.portfolioId]),
    );
    expect(deleted.result.status).toBe("gone");
    const [main] = await withUser(anna, listPortfolios);
    expect(main).toMatchObject({ id: target.portfolioId, name: "Main", holdings: 1 });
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
