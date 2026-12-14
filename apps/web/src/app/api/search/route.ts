import * as Sentry from "@sentry/nextjs";
import { type NextRequest, NextResponse } from "next/server";
import { cleanQuery, isSearchable, type SearchResult } from "@/lib/search/query";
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

/** Text search over cards (C-02). Public: a visitor who is not signed in can search. */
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
    return NextResponse.json({ results }, { headers: NO_STORE });
  } catch (error) {
    // The query text is not sent: it is user input.
    Sentry.captureException(error instanceof Error ? error : new Error("card search failed"));
    return NextResponse.json({ error: "search_failed" }, { status: 500, headers: NO_STORE });
  }
}
