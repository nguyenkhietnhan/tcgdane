import Link from "next/link";

type Props = {
  /** What the tabs are for, for screen readers. */
  label: string;
  items: { href: string; label: string }[];
  /** The `href` of the page shown. */
  current: string;
};

/** Section tabs as links. */
export function Pills({ label, items, current }: Props) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.href === current ? "page" : undefined}
          className="inline-flex h-8 items-center rounded-full border border-line px-3.5 text-sm text-ink aria-[current=page]:border-transparent aria-[current=page]:bg-soft aria-[current=page]:font-semibold"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
