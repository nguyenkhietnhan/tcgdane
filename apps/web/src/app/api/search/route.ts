import * as Sentry from "@sentry/nextjs";
import { type NextRequest, NextResponse } from "next/server";
import { getCurrency } from "@/lib/currency-server";
import { getUsdVndRate } from "@/lib/fx/rate";
import { cleanQuery, isSearchable, type RowPrice, type SearchResult } from "@/lib/search/query";
import { loadRowPrices } from "@/lib/search/row-prices";
import { createClient } from "@/lib/supabase/server";

const NO_STORE = { "Cache-Control": "no-store" };

type Row = {
  id: number;
  name: string;
  number: string | null;
  rarity: string | null;
  image_url: string | null;
  set_name: string;
  set_code: string;
};

/** The error without the query text, which is user input and is never sent. */
function report(error: unknown, message: string) {
  if (error instanceof Error) {
    Sentry.captureException(error);
    return;
  }
  // A database error is a plain object: its code and message say why the read failed.
  const { code, message: detail } = (error ?? {}) as { code?: string; message?: string };
  Sentry.captureException(new Error(message), { extra: { code, detail } });
}

/** Text search over cards (C-02), each with its price and one-day change (P-05). Public: a visitor who is not signed in can search. */
export async function GET(request: NextRequest) {
  const q = cleanQuery(request.nextUrl.searchParams.get("q"));
  if (!isSearchable(q)) {
    return NextResponse.json({ results: [] }, { headers: NO_STORE });
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("search_cards", { q, max_results: 20 });
    if (error) throw error;

    const results: SearchResult[] = ((data ?? []) as Row[]).map((row) => ({
      id: row.id,
      name: row.name,
      number: row.number,
      rarity: row.rarity,
      imageUrl: row.image_url,
      setName: row.set_name,
      setCode: row.set_code,
    }));
    if (results.length === 0) return NextResponse.json({ results }, { headers: NO_STORE });

    // A price or rate that cannot be read leaves dashes in the rows; the search still answers.
    const [prices, currency] = await Promise.all([
      loadRowPrices(supabase, results.map((card) => card.id)).catch((error: unknown) => {
        report(error, "search prices failed");
        return new Map<number, RowPrice>();
      }),
      getCurrency(),
    ]);
    let vndRate: number | null = null;
    if (currency === "VND") {
      try {
        vndRate = await getUsdVndRate(supabase, new Date().toISOString().slice(0, 10));
      } catch (error) {
        report(error, "search rate failed");
      }
    }
    return NextResponse.json(
      { results: results.map((card) => ({ ...card, price: prices.get(card.id) ?? null })), currency, vndRate },
      { headers: NO_STORE },
    );
  } catch (error) {
    report(error, "card search failed");
    return NextResponse.json({ error: "search_failed" }, { status: 500, headers: NO_STORE });
  }
}
