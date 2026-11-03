import { siApple, siGoogle, siMeta, siNvidia, siTesla } from "simple-icons";

const marks: Record<string, string> = {
  AAPL: siApple.path,
  GOOGL: siGoogle.path,
  GOOG: siGoogle.path,
  META: siMeta.path,
  NVDA: siNvidia.path,
  TSLA: siTesla.path,
};

/** Local vector marks; unknown companies keep their full ticker, never a guessed logo. */
export function StockBadge({ symbol, name, className = "" }: {
  symbol: string;
  name?: string;
  className?: string;
}) {
  const ticker = symbol.toUpperCase();
  const path = marks[ticker];
  return (
    <span className={`stock-logo stock-badge badge-${ticker.replace(/[^A-Z0-9]/g, "")} ${className}`} role="img" aria-label={`${name ?? ticker} (${ticker})`}>
      {path ? (
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={path} fill="currentColor" /></svg>
      ) : ticker === "MSFT" ? (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path className="brand-ms-red" d="M2 2h9v9H2z" />
          <path className="brand-ms-green" d="M13 2h9v9h-9z" />
          <path className="brand-ms-blue" d="M2 13h9v9H2z" />
          <path className="brand-ms-yellow" d="M13 13h9v9h-9z" />
        </svg>
      ) : <span className={`stock-badge-ticker ${ticker.length > 4 ? "stock-badge-ticker-long" : ""}`}>{ticker}</span>}
    </span>
  );
}