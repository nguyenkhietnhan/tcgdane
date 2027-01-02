import type { ReactNode } from "react";

type Props = {
  /** Names the table for screen readers. */
  caption: string;
  columns: string[];
  /** The body rows. */
  children: ReactNode;
};

/** A data table that scrolls sideways on a narrow screen. */
export function Table({ caption, columns, children }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-base [&_td]:border-t [&_td]:border-solid [&_td]:border-line-panel [&_td]:px-3 [&_td]:py-2">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="h-10">
            {columns.map((column) => (
              <th key={column} scope="col" className="px-3 text-xs font-semibold text-ink-muted">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
