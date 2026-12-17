import { cookies } from "next/headers";
import { cache } from "react";
import { CURRENCY_COOKIE, type Currency, isCurrency, parseCurrency } from "@/lib/currency";
import { createClient } from "@/lib/supabase/server";

/**
 * The currency to show on this request: the profile's for a signed-in collector, else the
 * browser's choice. Request data, so call it behind Suspense. Never throws for a database
 * problem: the browser's choice is used then.
 */
export const getCurrency = cache(async (): Promise<Currency> => {
  const saved = parseCurrency((await cookies()).get(CURRENCY_COOKIE)?.value);
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return saved;
    const profile = await supabase
      .from("profile")
      .select("currency")
      .eq("user_id", data.user.id)
      .maybeSingle();
    const currency: unknown = profile.data?.currency;
    return isCurrency(currency) ? currency : saved;
  } catch {
    return saved;
  }
});
