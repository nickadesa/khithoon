import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type SymbolHit = { symbol: string; name: string; exchange: string; type: string };
export type LiveQuote = {
  symbol: string;
  name: string;
  exchange: string;
  currency: string;
  price: number;
  change: number;
  open: number;
  high: number;
  low: number;
  prevClose: number;
  volume: number;
  avgVolume: number;
  low52: number;
  high52: number;
  datetime: string;
  marketOpen?: boolean|undefined;
};

const US_EXCHANGES = new Set(["NASDAQ", "NYSE", "AMEX", "NYSE ARCA", "ARCA", "BATS", "CBOE"]);

/** Live US stock/ETF symbol search. Returns empty list when provider unavailable. */
export const searchUsSymbols = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ q: z.string().trim().min(1).max(40) }).parse(input))
  .handler(async ({ data }) => {
    const key = process.env["TWELVE_DATA_API_KEY"];
    if (!key) return { status: "not_connected" as const, hits: [] as SymbolHit[] };
    try {
      const res = await fetch(
        `https://api.twelvedata.com/symbol_search?symbol=${encodeURIComponent(data.q)}&outputsize=60&apikey=${encodeURIComponent(key)}`,
        { signal: AbortSignal.timeout(8000) },
      );
      const json = (await res.json()) as {
        data?: { symbol: string; instrument_name: string; exchange: string; instrument_type: string; country: string }[];
      };
      const seen = new Set<string>();
      const hits: SymbolHit[] = [];
      for (const d of json.data ?? []) {
        if (d.country !== "United States" || !US_EXCHANGES.has(d.exchange.toUpperCase())) continue;
        if (d.instrument_type !== "Common Stock" && d.instrument_type !== "ETF") continue;
        if (seen.has(d.symbol)) continue;
        seen.add(d.symbol);
        hits.push({ symbol: d.symbol, name: d.instrument_name, exchange: d.exchange, type: d.instrument_type });
        if (hits.length >= 20) break;
      }
      return { status: "connected" as const, hits };
    } catch {
      return { status: "error" as const, hits: [] as SymbolHit[] };
    }
  });

/** Live quote for any US ticker. */
export const getLiveQuote = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) =>
    z.object({ symbol: z.string().regex(/^[A-Z0-9.:-]{1,20}$/) }).parse(input),
  )
  .handler(async ({ data }) => {
    const key = process.env["TWELVE_DATA_API_KEY"];
    if (!key) return { status: "not_connected" as const, quote: null as LiveQuote | null };
    try {
      const res = await fetch(
        `https://api.twelvedata.com/quote?symbol=${encodeURIComponent(data.symbol)}&apikey=${encodeURIComponent(key)}`,
        { signal: AbortSignal.timeout(8000) },
      );
      const q = (await res.json()) as Record<string, unknown> & {
        fifty_two_week?: { low?: string; high?: string };
      };
      if (!res.ok || q["status"] === "error" || !q["close"])
        return { status: "not_found" as const, quote: null as LiveQuote | null };
      const n = (k: string) => Number(q[k] ?? 0);
      const quote: LiveQuote = {
        symbol: String(q["symbol"] ?? data.symbol),
        name: String(q["name"] ?? data.symbol),
        exchange: String(q["exchange"] ?? ""),
        currency: String(q["currency"] ?? "USD"),
        price: n("close"),
        change: n("percent_change"),
        open: n("open"),
        high: n("high"),
        low: n("low"),
        prevClose: n("previous_close"),
        volume: n("volume"),
        avgVolume: n("average_volume"),
        low52: Number(q.fifty_two_week?.low ?? 0),
        high52: Number(q.fifty_two_week?.high ?? 0),
        datetime: String(q["datetime"] ?? ""),
        marketOpen:typeof q['is_market_open']==='boolean'?q['is_market_open']:undefined,
      };
      return { status: "connected" as const, quote };
    } catch {
      return { status: "error" as const, quote: null as LiveQuote | null };
    }
  });
