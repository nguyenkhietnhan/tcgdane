export const PORTFOLIO_UNAVAILABLE = "Your portfolios are unavailable right now.";

/** Until SCRUM-125 moves collections to the app's own database, where the accounts now are. */
export function PortfolioUnavailable() {
  return (
    <>
      <h1>Portfolio</h1>
      <p>{PORTFOLIO_UNAVAILABLE}</p>
    </>
  );
}
