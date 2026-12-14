"use client";

import { useEffect, useState, type FormEvent, type FocusEvent, type KeyboardEvent } from "react";
import { cleanQuery, isSearchable, type SearchResult } from "@/lib/search/query";
import { addRecent, clearRecent, loadRecent } from "@/lib/search/recent";
import { SearchPanel, type PanelView } from "./SearchPanel";
import styles from "./search.module.css";

const DEBOUNCE_MS = 200;

type Answer = { q: string; results?: SearchResult[]; failed?: boolean };

/** The top bar's search: results as the user types, recent searches when the box is empty. */
export function SearchBox() {
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [attempt, setAttempt] = useState(0);

  const cleaned = cleanQuery(value);
  const searchable = isSearchable(cleaned);

  useEffect(() => {
    if (!searchable) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(cleaned)}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("search failed");
        const body = (await response.json()) as { results: SearchResult[] };
        setAnswer({ q: cleaned, results: body.results });
      } catch {
        // A newer keystroke aborts this request; its answer must not show.
        if (!controller.signal.aborted) setAnswer({ q: cleaned, failed: true });
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [cleaned, searchable, attempt]);

  let view: PanelView;
  if (!searchable) view = { kind: "recent", recent };
  else if (answer?.q !== cleaned) view = { kind: "loading" };
  else if (answer.failed) view = { kind: "error" };
  else if (!answer.results?.length) view = { kind: "empty" };
  else view = { kind: "results", results: answer.results };

  function remember(term: string) {
    if (isSearchable(term)) setRecent(addRecent(term));
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    remember(cleaned);
  }

  // The panel's onMouseDown keeps focus in the box: Safari and Firefox on macOS do not focus
  // buttons on click, so without it the box would blur and the panel close before the click lands.
  function onBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") setOpen(false);
  }

  return (
    <div className={styles.search} onBlur={onBlur} onKeyDown={onKeyDown}>
      <form role="search" onSubmit={onSubmit}>
        <input
          type="search"
          className={styles.field}
          placeholder="Search cards"
          aria-label="Search"
          autoComplete="off"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setRecent(loadRecent());
            setOpen(true);
          }}
        />
      </form>
      {open && (
        <div className={styles.panel} data-testid="search-panel" onMouseDown={(event) => event.preventDefault()}>
          <SearchPanel
            view={view}
            onPick={(term) => {
              setValue(term);
              remember(term);
            }}
            onOpenResult={() => {
              remember(cleaned);
              // The top bar stays mounted when the card page opens, so empty the box here.
              setValue("");
              setOpen(false);
            }}
            onLeave={() => setOpen(false)}
            onClear={() => setRecent(clearRecent())}
            onRetry={() => {
              setAnswer(null);
              setAttempt((n) => n + 1);
            }}
          />
        </div>
      )}
    </div>
  );
}
