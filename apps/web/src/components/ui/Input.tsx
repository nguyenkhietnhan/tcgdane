import { useId, type ComponentProps } from "react";
import { CONTROL } from "./control";

type Props = ComponentProps<"input"> & { label: string };

export function Input({ label, id, className = "", ...props }: Props) {
  const made = useId();
  return (
    <span className="flex flex-col gap-1">
      <label htmlFor={id ?? made} className="text-xs font-medium text-ink-muted">
        {label}
      </label>
      <input id={id ?? made} className={`${CONTROL} ${className}`} {...props} />
    </span>
  );
}
