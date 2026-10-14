import { describe, it, expect } from "vitest";
import { filterStocks, stocks } from "@/lib/khithoon/data";
describe("Stock screening", () => {
  it("keeps US stocks separate from Thai stocks", () => {
    const us = filterStocks(stocks, "US", "", "All sectors", 100, 0);
    expect(us.map((s) => s.symbol)).toContain("NVDA");
    expect(us.map((s) => s.symbol)).not.toContain("PTT");
    const th = filterStocks(stocks, "TH", "", "All sectors", 100, 0);
    expect(th.map((s) => s.symbol)).toEqual(["PTT", "ADVANC"]);
  });
  it("applies selected P/E and dividend yield thresholds together", () => {
    expect(filterStocks(stocks, "US", "", "All sectors", 20, 2).map((s) => s.symbol)).toEqual([
      "JPM",
    ]);
  });
});
