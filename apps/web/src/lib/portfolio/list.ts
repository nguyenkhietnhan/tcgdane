import type { SupabaseClient } from "@supabase/supabase-js";

export type Portfolio = { id: string; name: string; holdings: number; isDefault: boolean };

export type PortfolioRow = {
  id: string;
  name: string;
  created_at: string;
  /** Missing on a database that does not have the SCRUM-30 migration yet. */
  is_default?: boolean;
  holding: { count: number }[];
};

/** The most rows one read returns (`max_rows`). */
const PAGE = 1000;

/** The default first, the others oldest first. `rows` must be oldest first. */
export function toPortfolios(rows: PortfolioRow[]): Portfolio[] {
  const marked = rows.some((row) => row.is_default !== undefined);
  // Without the column, the migration's rule picks the default: the oldest "Main", else the oldest.
  const fallback = rows.find((row) => row.name === "Main") ?? rows[0];
  return rows
    .map((row) => ({
      id: row.id,
      name: row.name,
      holdings: row.holding[0]?.count ?? 0,
      isDefault: marked ? row.is_default === true : row === fallback,
    }))
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
}

/** Every portfolio of the signed-in collector (row-level security limits the rows). */
export async function listPortfolios(supabase: SupabaseClient): Promise<Portfolio[]> {
  const rows: PortfolioRow[] = [];
  for (let from = 0; ; from += PAGE) {
    // "*" rather than a column list, so the read works before is_default exists.
    const { data, error } = await supabase
      .from("portfolio")
      .select("*, holding(count)")
      .order("created_at")
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) throw new Error(`portfolio read failed (${error.code})`);
    rows.push(...(data as PortfolioRow[]));
    if (data.length < PAGE) return toPortfolios(rows);
  }
}
