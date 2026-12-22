// The rate that applies on a date (D19): that day's, else the nearest earlier one, else the
// nearest later one.

import { readAsVisitor } from "@/lib/db";

/** VND for one USD on `date` (YYYY-MM-DD), or null when no rate is stored at all. */
export async function getUsdVndRate(date: string): Promise<number | null> {
  return readAsVisitor(async (query) => {
    const [earlier] = await query<{ usd_vnd: number }>(
      "select usd_vnd from public.fx_rate where rate_date <= $1 order by rate_date desc limit 1",
      [date],
    );
    if (earlier) return Number(earlier.usd_vnd);
    const [later] = await query<{ usd_vnd: number }>(
      "select usd_vnd from public.fx_rate where rate_date > $1 order by rate_date limit 1",
      [date],
    );
    return later ? Number(later.usd_vnd) : null;
  });
}
