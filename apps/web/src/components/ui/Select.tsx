import { useId, type ComponentProps } from "react";
import { CONTROL } from "./control";

type Props = ComponentProps<"select"> & { label: string };

export function Select({ label, id, className = "", children, ...props }: Props) {
  const made = useId();
  return (
    <span className="flex flex-col gap-1">
      <label htmlFor={id ?? made} className="text-xs font-medium text-ink-muted">
        {label}
      </label>
      <select id={id ?? made} className={`${CONTROL} ${className}`} {...props}>
        {children}
      </select>
    </span>
  );
}
