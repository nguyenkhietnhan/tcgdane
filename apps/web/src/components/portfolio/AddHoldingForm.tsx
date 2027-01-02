"use client";

import * as Sentry from "@sentry/nextjs";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { type FormEvent, type ReactNode, useState, useSyncExternalStore, useTransition } from "react";
import { type AddHoldingResult, addHolding } from "@/app/cards/[id]/actions";
import { type Currency, CURRENCIES } from "@/lib/currency";
import { CONDITIONS, FIRST_DATE } from "@/lib/portfolio/holding";
import { PORTFOLIO_MESSAGES } from "@/lib/portfolio/name";
import { track } from "@/lib/analytics/track";
import styles from "./portfolio.module.css";

const noSubscription = () => () => {};

/** Today where the collector is, "YYYY-MM-DD". */
function localToday(): string {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

type Props = {
  cardId: number;
  /** The default portfolio first. */
  portfolios: { id: string; name: string }[];
  variants: { id: number; label: string; graded: boolean }[];
  currency: Currency;
  /** The variant chosen when the form opens; the first one without it. */
  initialVariantId?: number;
};

type Saved = { status: "added" | "merged"; quantity: string; id: string; name: string };

export function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className={styles.fieldGroup}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}

export function AddHoldingForm({ cardId, portfolios, variants, currency, initialVariantId }: Props) {
  // Controls stay off until the page is interactive, so no typing or click is lost.
  const ready = useSyncExternalStore(noSubscription, () => true, () => false);
  const [pending, startTransition] = useTransition();
  const [portfolio, setPortfolio] = useState("");
  const [variant, setVariant] = useState(String(initialVariantId ?? ""));
  const [condition, setCondition] = useState<string>(CONDITIONS[0]);
  const [quantity, setQuantity] = useState("1");
  const [date, setDate] = useState<string>();
  const [cost, setCost] = useState("");
  // Follows the top bar's currency until the collector picks one here.
  const [picked, setPicked] = useState<Currency>();
  const [failed, setFailed] = useState<Extract<AddHoldingResult, { status: "error" }>>();
  const [saved, setSaved] = useState<Saved>();

  // A choice that no longer exists (deleted elsewhere) falls back to the first.
  const chosenPortfolio = portfolios.find((p) => p.id === portfolio) ?? portfolios[0];
  const chosenVariant = variants.find((v) => String(v.id) === variant) ?? variants[0];
  const today = ready ? localToday() : "";
  const purchaseDate = date ?? today;
  const costCurrency = picked ?? currency;
  const errors = failed?.errors;

  const describe = (id: string, error?: string) => ({
    id,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
    className: styles.field,
    disabled: !ready,
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const target = chosenPortfolio;
    const amount = quantity;
    setFailed(undefined);
    setSaved(undefined);
    startTransition(async () => {
      try {
        const result = await addHolding(cardId, {
          portfolioId: target.id,
          variantId: String(chosenVariant.id),
          condition: chosenVariant.graded ? "" : condition,
          quantity: amount,
          purchaseDate,
          today: localToday(),
          cost,
          costCurrency,
        });
        if (result.status === "error") setFailed(result);
        else {
          track({ name: "add" });
          setSaved({ status: result.status, quantity: amount.trim(), id: target.id, name: target.name });
          setQuantity("1");
        }
      } catch (error) {
        unstable_rethrow(error);
        Sentry.captureException(error);
        setFailed({ status: "error", message: PORTFOLIO_MESSAGES.failed });
      }
    });
  }

  return (
    <form onSubmit={submit} className={styles.addForm} noValidate>
      <Field id="holding-portfolio" label="Portfolio">
        <select {...describe("holding-portfolio")} value={chosenPortfolio.id} onChange={(e) => setPortfolio(e.target.value)}>
          {portfolios.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </Field>
      <Field id="holding-variant" label="Variant">
        <select {...describe("holding-variant")} value={chosenVariant.id} onChange={(e) => setVariant(e.target.value)}>
          {variants.map((v) => (
            <option key={v.id} value={v.id}>
              {v.label}
            </option>
          ))}
        </select>
      </Field>
      {chosenVariant.graded ? null : (
        <Field id="holding-condition" label="Condition">
          <select {...describe("holding-condition")} value={condition} onChange={(e) => setCondition(e.target.value)}>
            {CONDITIONS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
      )}
      <Field id="holding-quantity" label="Quantity" error={errors?.quantity}>
        <input
          {...describe("holding-quantity", errors?.quantity)}
          inputMode="numeric"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />
      </Field>
      <Field id="holding-date" label="Purchase date" error={errors?.date}>
        <input
          {...describe("holding-date", errors?.date)}
          type="date"
          min={FIRST_DATE}
          max={today || undefined}
          value={purchaseDate}
          onChange={(e) => setDate(e.target.value)}
        />
      </Field>
      <Field id="holding-cost" label="Cost per unit (optional)" error={errors?.cost}>
        <input
          {...describe("holding-cost", errors?.cost)}
          inputMode="decimal"
          value={cost}
          onChange={(e) => setCost(e.target.value)}
        />
      </Field>
      <Field id="holding-currency" label="Cost currency">
        <select {...describe("holding-currency")} value={costCurrency} onChange={(e) => setPicked(e.target.value as Currency)}>
          {CURRENCIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </Field>
      <button type="submit" className={styles.button} disabled={!ready || pending}>
        Add to portfolio
      </button>
      {failed?.message && (
        <p role="alert" className={styles.error}>
          {failed.message}
        </p>
      )}
      <p role="status">
        {saved && (
          <>
            {`Added ${saved.quantity} to ${saved.status === "merged" ? "an existing holding in " : ""}${saved.name}. `}
            <Link href={`/portfolio/${saved.id}`}>View portfolio</Link>
          </>
        )}
      </p>
    </form>
  );
}
