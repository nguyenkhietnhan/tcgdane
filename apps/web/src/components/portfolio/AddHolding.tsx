import * as Sentry from "@sentry/nextjs";
import Link from "next/link";
import { connection } from "next/server";
import { SignInPrompt } from "@/components/auth/SignInPrompt";
import { getSessionUser } from "@/lib/auth-server/session";
import type { CardDetailData } from "@/lib/browse/card";
import { getCurrency } from "@/lib/currency-server";
import { withUser } from "@/lib/db";
import { listPortfolios, type Portfolio } from "@/lib/portfolio/list";
import { AddToPortfolio, ChosenHoldingForm } from "./AddToPortfolio";

export const ADD_UNAVAILABLE = "Adding to a portfolio is unavailable right now.";

/**
 * The card page's "Add to portfolio" button and dialog (SCRUM-31, SCRUM-138). A card without
 * variants has none. It never fails the public card page: a problem is reported and said in place
 * of the form.
 */
export async function AddHolding({ card }: { card: CardDetailData }) {
  if (card.variants.length === 0) return null;
  await connection();
  let portfolios: Portfolio[] | null = null;
  let signedOut = false;
  try {
    const user = await getSessionUser();
    if (user) portfolios = await withUser(user.id, listPortfolios);
    else signedOut = true;
  } catch (error) {
    Sentry.captureException(error);
  }

  if (signedOut) {
    return (
      <AddToPortfolio>
        <SignInPrompt returnTo={`/cards/${card.id}`} heading="h2" />
      </AddToPortfolio>
    );
  }
  return (
    <AddToPortfolio>
      {portfolios === null ? (
        <p>{ADD_UNAVAILABLE}</p>
      ) : portfolios.length === 0 ? (
        <p>
          You have no portfolio yet. <Link href="/portfolio">Create one</Link> first.
        </p>
      ) : (
        <ChosenHoldingForm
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
    </AddToPortfolio>
  );
}
