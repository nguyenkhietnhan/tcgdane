import * as Sentry from "@sentry/nextjs";
import { connection } from "next/server";
import { SignInPrompt } from "@/components/auth/SignInPrompt";
import type { CardDetailData } from "@/lib/browse/card";
import { isAuthServiceFailure } from "@/lib/portfolio/auth";
import { createClient } from "@/lib/supabase/server";
import styles from "./portfolio.module.css";

export const ADD_UNAVAILABLE = "Adding to a portfolio is unavailable right now.";

/**
 * The card page's "Add to portfolio" part (SCRUM-31). A card without variants has none. It never
 * fails the public card page. Since SCRUM-124 the card comes from the app's own database while
 * collections are still on Supabase, where its ids mean other cards: a signed-in collector is told
 * that adding is unavailable. SCRUM-125 brings the form (AddHoldingForm) back.
 */
export async function AddHolding({ card }: { card: CardDetailData }) {
  if (card.variants.length === 0) return null;
  await connection();
  let signedOut = false;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (!data.user) {
      if (isAuthServiceFailure(error)) throw new Error("add holding sign-in check failed");
      signedOut = true;
    }
  } catch (error) {
    Sentry.captureException(error);
  }

  if (signedOut) return <SignInPrompt returnTo={`/cards/${card.id}`} heading="h2" />;
  return (
    <section className={styles.add} aria-labelledby="add-holding-title">
      <h2 id="add-holding-title">Add to portfolio</h2>
      <p>{ADD_UNAVAILABLE}</p>
    </section>
  );
}
