"use client";

import * as Sentry from "@sentry/nextjs";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { type FormEvent, useState, useSyncExternalStore, useTransition } from "react";
import {
  createPortfolio,
  deletePortfolio,
  type PortfolioResult,
  renamePortfolio,
} from "@/app/portfolio/actions";
import type { Portfolio } from "@/lib/portfolio/list";
import { PORTFOLIO_MESSAGES } from "@/lib/portfolio/name";
import styles from "./portfolio.module.css";

const noSubscription = () => () => {};

export function PortfolioManager({ portfolios }: { portfolios: Portfolio[] }) {
  // Controls stay off until the page is interactive, so no typing or click is lost.
  const ready = useSyncExternalStore(noSubscription, () => true, () => false);
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [createError, setCreateError] = useState<string>();
  const [listError, setListError] = useState<string>();
  const [editing, setEditing] = useState<{ id: string; name: string }>();
  const [confirming, setConfirming] = useState<{ id: string; holdings: number }>();
  const busy = !ready || pending;

  function run(
    action: () => Promise<PortfolioResult>,
    onError: (message: string) => void,
    done: (result: PortfolioResult) => void,
  ) {
    setCreateError(undefined);
    setListError(undefined);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.status === "error") onError(result.message);
        done(result);
      } catch (error) {
        unstable_rethrow(error);
        Sentry.captureException(error);
        onError(PORTFOLIO_MESSAGES.failed);
      }
    });
  }

  function create(event: FormEvent) {
    event.preventDefault();
    const submitted = name;
    run(
      () => createPortfolio(submitted),
      setCreateError,
      (result) => {
        // Keep anything typed while the save was running.
        if (result.status === "ok") setName((current) => (current === submitted ? "" : current));
      },
    );
  }

  function rename(event: FormEvent) {
    event.preventDefault();
    if (!editing) return;
    run(
      () => renamePortfolio(editing.id, editing.name),
      setListError,
      (result) => {
        if (result.status === "ok") setEditing(undefined);
      },
    );
  }

  function remove(id: string, confirmed = 0) {
    run(
      () => deletePortfolio(id, confirmed),
      setListError,
      (result) => {
        setConfirming(
          result.status === "confirm" ? { id, holdings: result.holdings } : undefined,
        );
      },
    );
  }

  return (
    <section className={styles.page} aria-labelledby="portfolios-title">
      <h1 id="portfolios-title">Portfolios</h1>

      {listError && (
        <p role="alert" className={styles.error}>
          {listError}
        </p>
      )}

      {portfolios.length === 0 ? (
        <p>You have no portfolios yet.</p>
      ) : (
        <ul className={styles.list}>
          {portfolios.map((portfolio) => (
            <li key={portfolio.id} className={styles.item}>
              {editing?.id === portfolio.id ? (
                <form onSubmit={rename} className={styles.row} noValidate>
                  <input
                    aria-label={`New name for ${portfolio.name}`}
                    value={editing.name}
                    onChange={(event) => setEditing({ id: portfolio.id, name: event.target.value })}
                    className={styles.field}
                    autoFocus
                  />
                  <button type="submit" className={styles.button} disabled={busy}>
                    Save
                  </button>
                  <button
                    type="button"
                    className={styles.button}
                    onClick={() => {
                      setEditing(undefined);
                      setListError(undefined);
                    }}
                    disabled={busy}
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <div className={styles.row}>
                  <Link href={`/portfolio/${portfolio.id}`} className={styles.name}>
                    {portfolio.name}
                  </Link>
                  {portfolio.isDefault && <span className={styles.badge}>Default</span>}
                  <span className={styles.count}>
                    {portfolio.holdings} {portfolio.holdings === 1 ? "holding" : "holdings"}
                  </span>
                  <button
                    type="button"
                    className={styles.button}
                    onClick={() => {
                      setEditing({ id: portfolio.id, name: portfolio.name });
                      setConfirming(undefined);
                      setListError(undefined);
                    }}
                    disabled={busy}
                  >
                    Rename
                  </button>
                  {!portfolio.isDefault && (
                    <button
                      type="button"
                      className={styles.button}
                      onClick={() => remove(portfolio.id)}
                      disabled={busy}
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
              {confirming?.id === portfolio.id && (
                <div
                  role="alertdialog"
                  aria-label={`Delete ${portfolio.name}`}
                  className={styles.confirm}
                >
                  <p>
                    Delete “{portfolio.name}”? Its {confirming.holdings}{" "}
                    {confirming.holdings === 1 ? "holding" : "holdings"} will be deleted too.
                  </p>
                  <div className={styles.row}>
                    <button
                      type="button"
                      className={styles.button}
                      onClick={() => remove(portfolio.id, confirming.holdings)}
                      disabled={busy}
                    >
                      Delete portfolio
                    </button>
                    <button
                      type="button"
                      className={styles.button}
                      onClick={() => setConfirming(undefined)}
                      disabled={busy}
                      autoFocus
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={create} className={styles.create} noValidate>
        <label htmlFor="portfolio-name">Portfolio name</label>
        <div className={styles.row}>
          <input
            id="portfolio-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(createError)}
            aria-describedby={createError ? "portfolio-name-error" : undefined}
            className={styles.field}
            disabled={!ready}
          />
          <button type="submit" className={styles.button} disabled={busy}>
            Create portfolio
          </button>
        </div>
        {createError && (
          <p id="portfolio-name-error" role="alert" className={styles.error}>
            {createError}
          </p>
        )}
      </form>
    </section>
  );
}
