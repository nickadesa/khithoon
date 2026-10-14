import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getQuotes } from "./market.functions";
export const marketQuery = queryOptions({
  queryKey: ["market-quotes"],
  queryFn: () =>
    getQuotes({
      data: {
        symbols: [
          "SPX",
          "IXIC",
          "DJI",
          "NVDA",
          "AAPL",
          "MSFT",
          "GOOGL",
          "AMZN",
          "JPM",
          "PTT:SET",
          "ADVANC:SET",
        ],
      },
    }),
  staleTime: 60000,
  retry: 1,
});
export function useMarket() {
  return useSuspenseQuery(marketQuery).data;
}
