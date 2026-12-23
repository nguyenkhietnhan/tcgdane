type Props<T extends string> = {
  label: string;
  /** Unique on the page: the radio group's name. */
  name: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** A few choices side by side, one chosen. Radio buttons underneath, so arrow keys work. */
export function SegmentedControl<T extends string>({ label, name, options, value, onChange }: Props<T>) {
  return (
    <fieldset className="inline-flex gap-0.5 rounded-control border border-line bg-panel p-0.5">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label key={option.value} className="cursor-pointer">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="peer sr-only"
          />
          <span className="inline-flex h-6.5 items-center rounded-control px-2.5 text-sm text-ink peer-checked:bg-soft peer-checked:font-semibold peer-focus-visible:outline-2 peer-focus-visible:outline-ink">
            {option.label}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
