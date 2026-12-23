import type { ReactNode } from "react";

type Props = {
  title: string;
  message?: string;
  /** A decorative mark in a soft square. */
  icon?: ReactNode;
  /** What to do next, such as a primary button. */
  action?: ReactNode;
};

export function EmptyState({ title, message, icon, action }: Props) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
      {icon && (
        <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-panel bg-soft text-xl">
          {icon}
        </span>
      )}
      <h1 className="text-lg font-semibold">{title}</h1>
      {message && <p className="max-w-lg text-base text-ink-muted">{message}</p>}
      {action}
    </div>
  );
}
