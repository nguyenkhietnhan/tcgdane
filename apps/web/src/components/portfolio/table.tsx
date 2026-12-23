/** A table that stacks into labelled lines on a phone (SCRUM-141). */

import type { ReactNode } from "react";

export const TABLE = "w-full border-collapse text-sm max-sm:block";
export const BODY = "max-sm:block";
export const ROW = "border-b border-line-panel max-sm:flex max-sm:flex-col max-sm:gap-1 max-sm:py-3";
export const CELL = "py-2 pr-3 align-top max-sm:block max-sm:p-0";
export const HEAD = "py-2 pr-3 text-left text-xs font-semibold text-ink-muted";

export function Headings({ names }: { names: string[] }) {
  return (
    <thead className="border-b border-line max-sm:sr-only">
      <tr>
        {names.map((name) => (
          <th key={name} scope="col" className={HEAD}>
            {name}
          </th>
        ))}
      </tr>
    </thead>
  );
}

/**
 * One value. Its label shows on a phone, where there are no column headings. With nothing to show,
 * the cell is a dash without the label.
 */
export function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <td className={CELL}>
      {children === null || children === undefined ? (
        "\u2014"
      ) : (
        <>
          <span className="text-ink-muted sm:sr-only">{label}: </span>
          {children}
        </>
      )}
    </td>
  );
}
