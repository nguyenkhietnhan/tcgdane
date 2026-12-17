"use client";

import { useOptimistic, useTransition } from "react";
import { setCurrency } from "@/app/currency-actions";
import { CURRENCIES, type Currency, parseCurrency } from "@/lib/currency";
import styles from "./shell.module.css";

/** The top bar's USD/VND choice. Without `value` it is a placeholder while the choice loads. */
export function CurrencySelect({ value }: { value?: Currency }) {
  const [shown, setShown] = useOptimistic<Currency>(value ?? "USD");
  const [, startTransition] = useTransition();

  return (
    <select
      className={styles.field}
      aria-label="Currency"
      value={shown}
      disabled={value === undefined}
      onChange={(event) => {
        const next = parseCurrency(event.target.value);
        startTransition(async () => {
          setShown(next);
          await setCurrency(next);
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
