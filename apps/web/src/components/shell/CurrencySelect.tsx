"use client";

import * as Sentry from "@sentry/nextjs";
import { useOptimistic, useSyncExternalStore, useTransition } from "react";
import { setCurrency } from "@/app/currency-actions";
import { CURRENCIES, type Currency, parseCurrency } from "@/lib/currency";
import styles from "./shell.module.css";

const subscribe = () => () => {};

/** The top bar's USD/VND choice. Without `value` it is a placeholder while the choice loads. */
export function CurrencySelect({ value }: { value?: Currency }) {
  const [shown, setShown] = useOptimistic<Currency>(value ?? "USD");
  const [, startTransition] = useTransition();
  // False on the server and until the page is interactive: a choice made before that would be lost.
  const ready = useSyncExternalStore(subscribe, () => true, () => false);

  return (
    <select
      className={styles.field}
      aria-label="Currency"
      value={shown}
      disabled={value === undefined || !ready}
      onChange={(event) => {
        const next = parseCurrency(event.target.value);
        startTransition(async () => {
          setShown(next);
          try {
            await setCurrency(next);
          } catch (error) {
            // Offline or a server fault: the selector goes back, with no error page.
            Sentry.captureException(error);
          }
        });
      }}
    >
      {CURRENCIES.map((currency) => (
        <option key={currency} value={currency}>
          {currency}
        </option>
      ))}
    </select>
  );
}
