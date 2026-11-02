import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
export const getQuotes = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) =>
    z.object({ symbols: z.array(z.string().regex(/^[A-Z0-9.^:/]{1,20}$/)).max(12) }).parse(input),
  )
  .handler(async ({ data }) => {
    const key = process.env["TWELVE_DATA_API_KEY"];
    if (!key)
      return {
        status: "not_connected" as const,
        quotes: [] as { symbol: string; price: number; change: number; datetime: string }[],
      };
    const results = await Promise.all(
      data.symbols.map(async (symbol) => {
        try {
          const res = await fetch(
            `https://api.twelvedata.com/quote?symbol=${encodeURIComponent(symbol)}&apikey=${encodeURIComponent(key)}`,
            { signal: AbortSignal.timeout(8000) },
          );
          const q = (await res.json()) as {
            close?: string;
            percent_change?: string;
            datetime?: string;
            status?: string;
          };
          if (!res.ok || q.status === "error" || !q.close) return null;
          return {
            symbol,
            price: Number(q.close),
            change: Number(q.percent_change || 0),
            datetime: q.datetime || "",
          };
        } catch {
          return null;
        }
      }),
    );
    return {
      status: "connected" as const,
      quotes: results.filter((q): q is NonNullable<typeof q> => q !== null),
    };
  });
