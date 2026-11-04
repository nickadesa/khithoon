import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useKhit } from "./provider";
import { chartPoints, type Stock } from "@/lib/khithoon/data";
import { useMarket } from "@/lib/khithoon/market";
import { StockBadge } from "./stock-badge";
export function Sparkline({ large = false, variant = 0 }: { large?: boolean; variant?: number }) {
  const points = chartPoints
    .map((n, i) => `${i * 10},${130 - n + (variant ? Math.sin(i * variant) * 12 : 0)}`)
    .join(" ");
  return (
    <svg
      viewBox="0 0 290 110"
      preserveAspectRatio="none"
      className={large ? "chart-large" : "sparkline"}
      aria-label="Illustrative trend, not live market data"
    >
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth={large ? 2 : 3}
        points={points}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
export function SectionHeading({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="section-heading">
      <div className="min-w-0">
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {children}
    </div>
  );
}
export function StockCard({ stock }: { stock: Stock }) {
  const { toggleWatch, watchlist, t } = useKhit();
  const market = useMarket();
  const quote = market.quotes.find(
    (q) => q.symbol === (stock.market === "TH" ? `${stock.symbol}:SET` : stock.symbol),
  );
  return (
    <article className="stock-card">
      <div className="stock-identity flex min-w-0 items-center justify-between">
        <Link
          to="/stocks/$symbol"
          params={{ symbol: stock.symbol }}
          className="flex min-w-0 items-center gap-3"
        >
          <span className="stock-badge-wrap"><StockBadge symbol={stock.symbol} name={stock.name}/><span className="stock-country-mark" aria-label={stock.market}>{stock.market === "US" ? "🇺🇸" : "🇹🇭"}</span></span>
          <span>
            <strong>{stock.symbol}</strong>
            <span className="block text-xs text-muted-foreground mt-1">{stock.name}</span>
          </span>
        </Link>
        <Button
          variant="ghost"
          size="icon"
          aria-pressed={watchlist.includes(stock.symbol)}
          aria-label={`${watchlist.includes(stock.symbol) ? "Remove" : "Add"} ${stock.symbol} ${t("watchlist", "รายการเฝ้าดู")}`}
          onClick={() => void toggleWatch(stock.symbol)}
        >
          {watchlist.includes(stock.symbol) ? (
            <Heart className="fill-primary text-primary" />
          ) : (
            <Heart />
          )}
        </Button>
      </div>
      <div className="stock-price">
        <span>{quote ? `${stock.market === "US" ? "$" : "฿"}${quote.price.toFixed(2)}` : "—"}</span>
        <span className={`quote-pending stock-change ${quote ? quote.change >= 0 ? "positive" : "negative" : ""}`}>
          {quote
            ? `${quote.change > 0 ? "+" : ""}${quote.change.toFixed(2)}%`
            : t("Awaiting live data", "รอข้อมูลตลาด")}
        </span>
      </div>
      <Sparkline variant={stock.symbol.length} />
      <div className="stock-footer">
        <span>{quote ? quote.datetime : stock.sector}</span>
        <Link
          to="/stocks/$symbol"
          params={{ symbol: stock.symbol }}
          aria-label={`View ${stock.name}`}
        >
          <ArrowUpRight size={17} />
        </Link>
      </div>
    </article>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  );
}
