import type { ComponentProps } from "react";

const VARIANTS = {
  primary: "border-primary bg-primary text-on-primary",
  secondary: "border-line bg-panel text-ink",
};

type Props = ComponentProps<"button"> & { variant?: keyof typeof VARIANTS };

export function Button({ variant = "secondary", type = "button", className = "", ...props }: Props) {
  return (
    <button
      type={type}
      className={`h-8 cursor-pointer rounded-control border px-3.5 font-sans text-sm font-medium disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
