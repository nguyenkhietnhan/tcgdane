import { CONDITIONS, type HoldingInput } from "./holding";

/** One press of `+` (PRD v4 section 3): one copy, the add form's own defaults and no cost. */
export function quickAddInput(portfolioId: string, variantId: number, today: string): HoldingInput {
  return {
    portfolioId,
    variantId: String(variantId),
    condition: CONDITIONS[0], // Ignored for a graded printing.
    quantity: "1",
    purchaseDate: today,
    today,
    cost: "",
    costCurrency: "USD",
  };
}
