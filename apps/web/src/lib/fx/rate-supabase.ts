// Holding writes and portfolio pages read this until SCRUM-125 moves them to the app's database.
// The rate that applies on a date (D19): that day's, else the nearest earlier one, else the
// nearest later one.

import type { SupabaseClient } from "@supabase/supabase-js";

/** VND for one USD on `date` (YYYY-MM-DD), or null when no rate is stored at all. */
export async function getUsdVndRate(client: SupabaseClient, date: string): Promise<number | null> {
  const rates = () => client.from("fx_rate").select("usd_vnd").limit(1);

  const earlier = await rates().lte("rate_date", date).order("rate_date", { ascending: false });
  if (earlier.error) throw new Error(earlier.error.message);
  if (earlier.data.length > 0) return Number(earlier.data[0].usd_vnd);

  const later = await rates().gt("rate_date", date).order("rate_date", { ascending: true });
  if (later.error) throw new Error(later.error.message);
  return later.data.length > 0 ? Number(later.data[0].usd_vnd) : null;
}
