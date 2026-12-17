// The exchange rate adapter. Nothing else may depend on a provider.

export type FxSource = {
  /** Stored with every rate. */
  name: string;
  /** The newest day the source has, as YYYY-MM-DD. */
  latestDate(): Promise<string>;
  /** VND for one USD on that day, or null when the source has no data for it. */
  rateOn(date: string): Promise<number | null>;
};
