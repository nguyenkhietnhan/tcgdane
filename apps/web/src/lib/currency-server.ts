import { cookies } from "next/headers";
import { cache } from "react";
import { CURRENCY_COOKIE, type Currency, parseCurrency } from "@/lib/currency";

/**
 * The currency to show on this request: the browser's choice (the profile's returns with
 * SCRUM-125). Request data, so call it behind Suspense.
 */
export const getCurrency = cache(
  async (): Promise<Currency> => parseCurrency((await cookies()).get(CURRENCY_COOKIE)?.value),
);
