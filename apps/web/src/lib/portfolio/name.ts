/** Portfolio name rules and messages (SCRUM-30). The database checks the same limits. */
export const NAME_MAX = 100;

export const PORTFOLIO_MESSAGES = {
  blank: "Enter a name.",
  tooLong: "Use at most 100 characters.",
  gone: "That portfolio no longer exists.",
  isDefault: "The default portfolio cannot be deleted.",
  failed: "Your change was not saved. Please try again.",
};

/** The trimmed name, or why it cannot be used. Length is counted in characters, as Postgres does. */
export function parseName(value: unknown): { name: string } | { error: string } {
  const name = typeof value === "string" ? value.trim() : "";
  if (!name) return { error: PORTFOLIO_MESSAGES.blank };
  if ([...name].length > NAME_MAX) return { error: PORTFOLIO_MESSAGES.tooLong };
  return { name };
}
