"use client";

import * as Sentry from "@sentry/nextjs";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { type FormEvent, useState, useSyncExternalStore, useTransition } from "react";
import { editHolding, type HoldingResult, removeHolding } from "@/app/portfolio/[id]/actions";
import { CURRENCIES, type Currency } from "@/lib/currency";
import { formatUsd, formatVnd } from "@/lib/money";
import type { Shown } from "@/lib/portfolio/change";
import { type Condition, CONDITIONS, type EditInput, HOLDING_MESSAGES } from "@/lib/portfolio/holding";
import type { Holding } from "@/lib/portfolio/holdings";
import { PORTFOLIO_MESSAGES } from "@/lib/portfolio/name";
import { Field } from "./AddHoldingForm";
import styles from "./portfolio.module.css";

const noSubscription = () => () => {};

/** A holding's value and gain/loss as text (SCRUM-34). */
export type Figures = { value: string; gain: string | null };

type Props = {
  portfolioId: string;
  holdings: Holding[];
  currency: Currency;
  /** By holding id; left out when amounts cannot be converted. */
  figures?: Record<string, Figures>;
};

/** The one open edit form or removal confirmation, with the holding as it was when opened. */
type Open = { id: string; kind: "edit" | "remove"; shown: Shown };

type Failure = Extract<HoldingResult, { status: "error" }>;

const shownOf = (h: Holding): Shown => ({
  quantity: h.quantity,
  condition: h.condition as Condition | null,
  cost: h.cost,
});

type EditProps = {
  shown: Shown;
  currency: Currency;
  failed?: Failure;
  busy: boolean;
  onSave: (input: EditInput) => void;
  onCancel: () => void;
};

function EditForm({ shown, currency, failed, busy, onSave, onCancel }: EditProps) {
  const [quantity, setQuantity] = useState(String(shown.quantity));
  const [condition, setCondition] = useState<string>(shown.condition ?? "");
  // The amount as it was entered, in its own currency.
  const [costCurrency, setCostCurrency] = useState<Currency>(shown.cost?.currency ?? currency);
  const [cost, setCost] = useState(
    shown.cost ? String(shown.cost.currency === "USD" ? shown.cost.usd : shown.cost.vnd) : "",
  );
  const errors = failed?.errors;

  const describe = (id: string, error?: string) => ({
    id,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
    className: styles.field,
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    onSave({ quantity, condition, cost, costCurrency });
  }

  return (
    <form onSubmit={submit} className={styles.addForm} noValidate>
      {shown.condition !== null && (
        <Field id="edit-condition" label="Condition">
          <select {...describe("edit-condition")} value={condition} onChange={(e) => setCondition(e.target.value)}>
            {CONDITIONS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
      )}
      <Field id="edit-quantity" label="Quantity" error={errors?.quantity}>
        <input
          {...describe("edit-quantity", errors?.quantity)}
          inputMode="numeric"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          autoFocus
        />
      </Field>
      <Field id="edit-cost" label="Cost per unit (optional)" error={errors?.cost}>
        <input
          {...describe("edit-cost", errors?.cost)}
          inputMode="decimal"
          value={cost}
          onChange={(e) => setCost(e.target.value)}
        />
      </Field>
      <Field id="edit-currency" label="Cost currency">
        <select
          {...describe("edit-currency")}
          value={costCurrency}
          onChange={(e) => setCostCurrency(e.target.value as Currency)}
        >
          {CURRENCIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </Field>
      <div className={styles.row}>
        <button type="submit" className={styles.button} disabled={busy}>
          Save
        </button>
        <button type="button" className={styles.button} onClick={onCancel} disabled={busy}>
          Cancel
        </button>
      </div>
      {failed?.message && (
        <p role="alert" className={styles.error}>
          {failed.message}
        </p>
      )}
    </form>
  );
}

/** A portfolio's holdings, each with Edit and Remove (SCRUM-32). */
export function HoldingItems({ portfolioId, holdings, currency, figures }: Props) {
  // Controls stay off until the page is interactive, so no click is lost.
  const ready = useSyncExternalStore(noSubscription, () => true, () => false);
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState<Open>();
  const [failed, setFailed] = useState<Failure>();
  // Said above the list, because the holding it is about may be gone.
  const [notice, setNotice] = useState<string>();
  const busy = !ready || pending;

  function show(next?: Open) {
    setOpen(next);
    setFailed(undefined);
    setNotice(undefined);
  }

  function run(action: () => Promise<HoldingResult>, changed: string) {
    setFailed(undefined);
    setNotice(undefined);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.status === "error") {
          setFailed(result);
          return;
        }
        setOpen(undefined);
        if (result.status === "changed") setNotice(changed);
        if (result.status === "gone") setNotice(HOLDING_MESSAGES.gone);
      } catch (error) {
        unstable_rethrow(error);
        Sentry.captureException(error);
        setFailed({ status: "error", message: PORTFOLIO_MESSAGES.failed });
      }
    });
  }

  return (
    <>
      {notice && (
        <p role="alert" className={styles.error}>
          {notice}
        </p>
      )}
      <ul className={styles.list}>
        {holdings.map((h) => (
          <li key={h.id} className={styles.item} data-testid="holding">
            <Link href={`/cards/${h.cardId}`} className={styles.name}>
              {h.cardName}
            </Link>
            <div className={styles.holdings}>
              <span>{[h.setName, h.cardNumber].filter(Boolean).join(" · ")}</span>
              <span>{h.variant}</span>
              {h.condition && <span>Condition: {h.condition}</span>}
              <span>Quantity: {h.quantity}</span>
              <span>Bought: {h.purchaseDate}</span>
              <span>
                Cost per unit:{" "}
                {h.cost === null ? "—" : currency === "USD" ? formatUsd(h.cost.usd) : formatVnd(h.cost.vnd)}
              </span>
              {figures?.[h.id] && <span>Value: {figures[h.id].value}</span>}
              {figures?.[h.id]?.gain && <span>Gain/loss: {figures[h.id].gain}</span>}
            </div>
            {open?.id !== h.id && (
              <div className={styles.row}>
                <button
                  type="button"
                  className={styles.button}
                  onClick={() => show({ id: h.id, kind: "edit", shown: shownOf(h) })}
                  disabled={busy}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className={styles.button}
                  onClick={() => show({ id: h.id, kind: "remove", shown: shownOf(h) })}
                  disabled={busy}
                >
                  Remove
                </button>
              </div>
            )}
            {open?.id === h.id && open.kind === "edit" && (
              <EditForm
                shown={open.shown}
                currency={currency}
                failed={failed}
                busy={busy}
                onSave={(input) =>
                  run(() => editHolding(portfolioId, h.id, open.shown, input), HOLDING_MESSAGES.notEdited)
                }
                onCancel={() => show()}
              />
            )}
            {open?.id === h.id && open.kind === "remove" && (
              <div role="alertdialog" aria-label={`Remove ${h.cardName}`} className={styles.confirm}>
                <p>Remove “{h.cardName}” from this portfolio?</p>
                <div className={styles.row}>
                  <button
                    type="button"
                    className={styles.button}
                    onClick={() => run(() => removeHolding(portfolioId, h.id, open.shown), HOLDING_MESSAGES.notRemoved)}
                    disabled={busy}
                  >
                    Remove holding
                  </button>
                  <button type="button" className={styles.button} onClick={() => show()} disabled={busy} autoFocus>
                    Cancel
                  </button>
                </div>
                {failed?.message && (
                  <p role="alert" className={styles.error}>
                    {failed.message}
                  </p>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
