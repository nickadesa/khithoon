import { describe, it, expect } from "vitest";
import { filterStocks, stocks } from "@/lib/khithoon/data";
describe("Stock screening", () => {
  it("keeps US stocks separate from Thai stocks", () => {
    const us = filterStocks(stocks, "US", "", "All sectors", 100, 0);
    expect(us.map((s) => s.symbol)).toContain("NVDA");
    expect(us.map((s) => s.symbol)).not.toContain("PTT");
    const th = filterStocks(stocks, "TH", "", "All sectors", 100, 0);
    expect(th.map((s) => s.symbol)).toEqual(["PTT", "ADVANC", "KBANK", "CPALL"]);
  });
  it("applies selected P/E and dividend yield thresholds together", () => {
    expect(filterStocks(stocks, "US", "", "All sectors", 20, 2).map((s) => s.symbol)).toEqual([
      "JPM",
      "JNJ",
      "XOM",
    ]);
  });
});
import { advancedFilter, defaultAdvanced } from "@/lib/khithoon/screener";
describe("Advanced screening", () => {
  it("RSI oversold keeps only RSI below 30", () => {
    expect(advancedFilter(stocks, { ...defaultAdvanced, rsi: "oversold" }).map((s) => s.symbol)).toEqual(["XOM"]);
  });
  it("mega cap keeps companies of $200B or more", () => {
    const r = advancedFilter(stocks.filter((s) => s.market === "US"), { ...defaultAdvanced, cap: "mega" });
    expect(r.map((s) => s.symbol)).not.toContain("PLTR");
    expect(r.map((s) => s.symbol)).toContain("KO");
  });
  it("sorts by highest dividend", () => {
    expect(advancedFilter(stocks, { ...defaultAdvanced, sort: "yield" })[0]?.symbol).toBe("KBANK");
  });
});
