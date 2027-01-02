"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

type Props = {
  open: boolean;
  title: string;
  /** Called when the close button or Escape closes it; the owner then sets `open` to false. */
  onClose: () => void;
  children: ReactNode;
  /** Buttons at the bottom right. */
  actions?: ReactNode;
};

/** The browser's modal dialog: it keeps the focus inside and closes with Escape. */
export function Dialog({ open, title, onClose, children, actions }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    // Next keeps a page you have left, hidden. A modal dialog left open there would block the page shown.
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // The browser also reports a close that the owner asked for; that one is not news to them.
      // A close reported after the dialog was opened again is old news too.
      onClose={() => {
        if (open && !ref.current?.open) onClose();
      }}
      className="m-auto w-105 max-w-[calc(100%-2rem)] rounded-panel border border-line-panel bg-panel p-6 text-ink backdrop:bg-black/40"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id={titleId} className="text-lg font-semibold">
          {title}
        </h2>
        <button
          type="button"
          aria-label="Close"
          onClick={() => ref.current?.close()}
          className="h-8 w-8 cursor-pointer rounded-control border-0 bg-transparent font-sans text-xl text-ink-muted"
        >
          ×
        </button>
      </div>
      {children}
      {actions && <div className="mt-6 flex justify-end gap-2">{actions}</div>}
    </dialog>
  );
}
