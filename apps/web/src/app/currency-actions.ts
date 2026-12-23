"use server";

import { cookies } from "next/headers";
import { CURRENCY_COOKIE, CURRENCY_COOKIE_MAX_AGE_SECONDS, isCurrency } from "@/lib/currency";

/**
 * Saves the choice in the browser. Setting the cookie makes Next.js render the page again.
 * The profile copy returns with SCRUM-125, which moves profiles to the app's own database.
 */
export async function setCurrency(value: string): Promise<void> {
  if (!isCurrency(value)) return;
  (await cookies()).set(CURRENCY_COOKIE, value, {
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CURRENCY_COOKIE_MAX_AGE_SECONDS,
  });
}
