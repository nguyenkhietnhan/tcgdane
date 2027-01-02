import { cookies } from "next/headers";
import { cache } from "react";
import { getSessionUser } from "@/lib/auth-server/session";
import { CURRENCY_COOKIE, type Currency, isCurrency, parseCurrency } from "@/lib/currency";
import { withUser } from "@/lib/db";

/**
 * The currency to show on this request: the profile's for a signed-in collector, else the
 * browser's choice. Request data, so call it behind Suspense. Never throws for a database
 * problem: the browser's choice is used then.
 */
export const getCurrency = cache(async (): Promise<Currency> => {
  const saved = parseCurrency((await cookies()).get(CURRENCY_COOKIE)?.value);
  try {
    const user = await getSessionUser();
    if (!user) return saved;
    const [profile] = await withUser(user.id, (query) =>
      query<{ currency: string }>("select currency from public.profile where user_id = $1", [user.id]),
    );
    const currency: unknown = profile?.currency;
    return isCurrency(currency) ? currency : saved;
  } catch {
    return saved;
  }
});
