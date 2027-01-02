import type { Query } from "@/lib/db";

export type Portfolio = { id: string; name: string; holdings: number; isDefault: boolean };

export type PortfolioRow = { id: string; name: string; is_default: boolean; holdings: number };

/** The default first, the others in the order given (oldest first). */
export function toPortfolios(rows: PortfolioRow[]): Portfolio[] {
  return rows
    .map((row) => ({ id: row.id, name: row.name, holdings: row.holdings, isDefault: row.is_default }))
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
}

/** Every portfolio of the collector `query` runs as (row-level security limits the rows). */
export async function listPortfolios(query: Query): Promise<Portfolio[]> {
  const rows = await query<PortfolioRow>(
    `select p.id, p.name, p.is_default,
            (select count(*)::int from public.holding h where h.portfolio_id = p.id) as holdings
       from public.portfolio p
      order by p.created_at, p.id`,
  );
  return toPortfolios(rows);
}
