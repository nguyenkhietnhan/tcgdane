import * as Sentry from "@sentry/nextjs";
import Link from "next/link";
import { connection } from "next/server";
import { SignInPrompt } from "@/components/auth/SignInPrompt";
import type { CardDetailData } from "@/lib/browse/card";
import { getCurrency } from "@/lib/currency-server";
import { isAuthServiceFailure } from "@/lib/portfolio/auth";
import { listPortfolios, type Portfolio } from "@/lib/portfolio/list";
import { createClient } from "@/lib/supabase/server";
import { AddHoldingForm } from "./AddHoldingForm";
import styles from "./portfolio.module.css";

export const ADD_UNAVAILABLE = "Adding to a portfolio is unavailable right now.";

/**
 * The card page's "Add to portfolio" part (SCRUM-31). A card without variants has none. It never
 * fails the public card page: a problem is reported and said in place of the form.
 */
export async function AddHolding({ card }: { card: CardDetailData }) {
  if (card.variants.length === 0) return null;
  await connection();
  let portfolios: Portfolio[] | null = null;
  let signedOut = false;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (data.user) portfolios = await listPortfolios(supabase);
    else if (isAuthServiceFailure(error)) throw new Error("add holding sign-in check failed");
    else signedOut = true;
  } catch (error) {
    Sentry.captureException(error);
  }

  if (signedOut) return <SignInPrompt returnTo={`/cards/${card.id}`} heading="h2" />;
  return (
    <section className={styles.add} aria-labelledby="add-holding-title">
      <h2 id="add-holding-title">Add to portfolio</h2>
      {portfolios === null ? (
        <p>{ADD_UNAVAILABLE}</p>
      ) : portfolios.length === 0 ? (
        <p>
          You have no portfolio yet. <Link href="/portfolio">Create one</Link> first.
        </p>
      ) : (
        <AddHoldingForm
          cardId={card.id}
          portfolios={portfolios.map(({ id, name }) => ({ id, name }))}
          variants={card.variants.map((v) => ({
            id: v.id,
            label: [v.finish, v.language, v.grade].filter(Boolean).join(" · "),
            graded: v.grade !== null,
          }))}
          currency={await getCurrency()}
        />
      )}
    </section>
  );
}
