"use client";

import * as Sentry from "@sentry/nextjs";
import Link from "next/link";
import { useContext, useState, useSyncExternalStore, useTransition } from "react";
import { quickAdd, type QuickAddResult } from "@/app/cards/[id]/actions";
import { Dialog } from "@/components/ui/Dialog";
import { track } from "@/lib/analytics/track";
import type { CardSummary } from "@/lib/cards/card";
import { PORTFOLIO_MESSAGES } from "@/lib/portfolio/name";
import { withReturnPath } from "@/lib/return-path";
import { Announce } from "./AddedNotice";

const noSubscription = () => () => {};

/** Today where the collector is, "YYYY-MM-DD". */
function localToday(): string {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

/** `+`: one press adds the shown printing to the default portfolio; a dialog says why it could not. */
export function AddCardButton({ card }: { card: CardSummary }) {
  // Off until the page is interactive, so no click is lost.
  const ready = useSyncExternalStore(noSubscription, () => true, () => false);
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<QuickAddResult>();
  const announce = useContext(Announce);
  const { printing } = card;
  if (!printing) return null;

  function add(variantId: number, finish: string) {
    setResult(undefined);
    startTransition(async () => {
      try {
        const answer = await quickAdd(card.id, variantId, localToday());
        // By now the card, and this button with it, may be off the page.
        if (answer.status === "added") {
          track({ name: "add" });
          announce?.(`Added 1 ${card.name} (${finish}) to ${answer.portfolio}`);
        }
        setResult(answer);
      } catch (error) {
        Sentry.captureException(error);
        setResult({ status: "error", message: PORTFOLIO_MESSAGES.failed });
      }
    });
  }

  const problem = result && result.status !== "added" ? result : undefined;
  return (
    <span className="flex flex-col items-end gap-1">
      <button
        type="button"
        aria-label={`Add ${card.name} to your portfolio`}
        disabled={!ready || pending}
        onClick={() => add(printing.id, printing.finish)}
        className="h-8 w-8 cursor-pointer rounded-control border border-line bg-panel font-sans text-lg text-ink disabled:cursor-not-allowed disabled:opacity-60"
      >
        +
      </button>
      <span role="status" className="text-xs text-ink-muted">
        {result?.status === "added" && !announce ? `Added 1 ${printing.finish} to ${result.portfolio}` : ""}
      </span>
      {problem ? (
        <Dialog open title="Add to portfolio" onClose={() => setResult(undefined)}>
          {problem.status === "signed_out" ? (
            <p>
              <Link href={withReturnPath("/sign-in", `/cards/${card.id}`)} className="text-primary underline">
                Sign in
              </Link>{" "}
              to add cards to your collection.
            </p>
          ) : problem.status === "no_portfolio" ? (
            <p>
              You have no portfolio yet.{" "}
              <Link href="/portfolio" className="text-primary underline">
                Create one
              </Link>{" "}
              first.
            </p>
          ) : (
            <p role="alert">{problem.message}</p>
          )}
        </Dialog>
      ) : null}
    </span>
  );
}
