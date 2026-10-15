import type { Stock } from "./data";

/** Illustrative screening metrics (not live values). */
export type Metrics = {
  fpe: number; peg: number; pb: number; ps: number; evEbitda: number;
  payout: number; roe: number; margin: number; revGrowth: number; de: number;
  beta: number; offHigh: number; sma50: boolean; sma200: boolean; volRatio: number;
  chg1d: number; chg1m: number; ytd: number; fractional: boolean;
};
const m = (
  fpe: number, peg: number, pb: number, ps: number, evEbitda: number, payout: number,
  roe: number, margin: number, revGrowth: number, de: number, beta: number, offHigh: number,
  sma50: boolean, sma200: boolean, volRatio: number, chg1d: number, chg1m: number, ytd: number,
  fractional = true,
): Metrics => ({ fpe, peg, pb, ps, evEbitda, payout, roe, margin, revGrowth, de, beta, offHigh, sma50, sma200, volRatio, chg1d, chg1m, ytd, fractional });

export const metrics: Record<string, Metrics> = {
  NVDA: m(32, 1.1, 45, 25, 40, 1, 110, 55, 90, 0.2, 1.7, -4, true, true, 1.6, 2.1, 8, 120),
  AAPL: m(29, 2.6, 48, 8.5, 24, 15, 150, 26, 5, 1.5, 1.2, -6, true, true, 1.0, 0.4, 3, 12),
  MSFT: m(31, 2.2, 11, 12, 25, 25, 35, 36, 15, 0.3, 0.9, -3, true, true, 0.9, 0.6, 2, 15),
  GOOGL: m(20, 1.3, 6.5, 6, 16, 8, 30, 28, 14, 0.1, 1.0, -9, false, true, 1.1, -0.5, -2, 18),
  AMZN: m(34, 1.5, 8, 3.2, 18, 0, 22, 9, 11, 0.6, 1.2, -7, true, true, 1.2, 1.1, 4, 20),
  JPM: m(12, 2.0, 2, 3.8, 0, 25, 17, 33, 9, 1.3, 1.1, -2, true, true, 0.8, 0.3, 1, 25),
  PTT: m(8.5, 1.8, 0.9, 0.4, 4, 50, 9, 4, -3, 0.9, 0.8, -18, false, false, 0.7, -0.4, -3, -8, false),
  ADVANC: m(20, 2.4, 9, 3.5, 8, 75, 38, 18, 4, 1.9, 0.6, -5, true, true, 0.9, 0.2, 1, 9, false),
  META: m(24, 1.2, 8, 9, 15, 7, 35, 38, 22, 0.3, 1.3, -5, true, true, 1.4, 1.3, 6, 40),
  TSLA: m(110, 4.5, 15, 10, 70, 0, 10, 8, 2, 0.1, 2.3, -15, true, true, 2.4, 3.5, 12, 5),
  JNJ: m(15, 2.8, 5.5, 4.2, 12, 45, 24, 18, 4, 0.5, 0.5, -10, false, false, 0.9, -0.2, -1, -2),
  KO: m(22, 3.5, 10, 6.5, 22, 70, 40, 23, 3, 1.6, 0.6, -8, false, true, 0.8, -0.1, -2, 4),
  XOM: m(13, 3.0, 1.9, 1.3, 6, 45, 15, 10, -2, 0.2, 0.9, -14, false, false, 1.3, -1.2, -6, -5),
  PLTR: m(95, 3.8, 30, 60, 150, 0, 15, 18, 25, 0, 2.6, -1, true, true, 2.8, 4.2, 20, 160),
  KBANK: m(7.5, 1.0, 0.7, 2.4, 0, 30, 9, 25, 3, 0.8, 0.9, -3, true, true, 1.7, 0.8, 5, 18, false),
  CPALL: m(22, 1.6, 4, 0.6, 10, 50, 18, 3.5, 7, 2.6, 0.8, -20, false, false, 0.7, -0.6, -4, -10, false),
};

export type Advanced = {
  cap: string; peMin: number; peMax: number; fpeMax: number; pegMax: number; pbMax: number;
  psMax: number; evMax: number; yieldMin: number; payoutMax: number; roeMin: number;
  marginMin: number; growthMin: number; deMax: number; rsi: string; beta: string;
  high: string; trend: string; volMin: number; perf: string; fractional: boolean;
  exchange: string; sort: string;
};
export const defaultAdvanced: Advanced = {
  cap: "any", peMin: 0, peMax: 1000, fpeMax: 1000, pegMax: 100, pbMax: 1000, psMax: 1000,
  evMax: 1000, yieldMin: 0, payoutMax: 100, roeMin: -100, marginMin: -100, growthMin: -100,
  deMax: 100, rsi: "any", beta: "any", high: "any", trend: "any", volMin: 0, perf: "any",
  fractional: false, exchange: "any", sort: "cap",
};

export const presets: { id: string; en: string; th: string; patch: Partial<Advanced> }[] = [
  { id: "quality", en: "Buffett quality", th: "หุ้นคุณภาพสไตล์บัฟเฟตต์", patch: { roeMin: 15, deMax: 1, peMax: 30, marginMin: 15 } },
  { id: "dividend", en: "Dividend champions", th: "ปันผลเด่น", patch: { yieldMin: 2.5, payoutMax: 80, sort: "yield" } },
  { id: "value", en: "Deep value", th: "หุ้นคุณค่าราคาถูก", patch: { peMax: 15, pbMax: 3, sort: "pe" } },
  { id: "growth", en: "Fast growers", th: "หุ้นเติบโตสูง", patch: { growthMin: 10, pegMax: 2, sort: "growth" } },
  { id: "momentum", en: "Momentum breakout", th: "โมเมนตัมทะลุแนวต้าน", patch: { trend: "above200", high: "near", volMin: 1.3, sort: "ytd" } },
  { id: "oversold", en: "Oversold rebound", th: "ขายมากเกินไป (Oversold)", patch: { rsi: "oversold", sort: "rsi" } },
  { id: "defensive", en: "Low volatility", th: "ผันผวนต่ำ ปลอดภัย", patch: { beta: "low", deMax: 2 } },
  { id: "mega", en: "Mega-cap leaders", th: "ยักษ์ใหญ่ Mega cap", patch: { cap: "mega" } },
];

const capOk = (cap: number, market: string, band: string) => {
  // cap in USD billions for US, THB 100-billion-ish scale for TH sample data; bands apply to US.
  const v = market === "TH" ? cap * 30 : cap;
  if (band === "mega") return v >= 200;
  if (band === "large") return v >= 10 && v < 200;
  if (band === "mid") return v >= 2 && v < 10;
  if (band === "small") return v < 2;
  return true;
};

export function advancedFilter(list: Stock[], a: Advanced) {
  const out = list.filter((s) => {
    const x = metrics[s.symbol];
    if (!x) return false;
    if (!capOk(s.cap, s.market, a.cap)) return false;
    if (a.exchange !== "any" && s.exchange !== a.exchange) return false;
    if (s.pe < a.peMin || s.pe > a.peMax) return false;
    if (x.fpe > a.fpeMax || x.peg > a.pegMax || x.pb > a.pbMax || x.ps > a.psMax) return false;
    if (a.evMax < 1000 && (x.evEbitda === 0 || x.evEbitda > a.evMax)) return false;
    if (s.yield < a.yieldMin || x.payout > a.payoutMax) return false;
    if (x.roe < a.roeMin || x.margin < a.marginMin || x.revGrowth < a.growthMin || x.de > a.deMax) return false;
    if (a.rsi === "oversold" && s.rsi >= 30) return false;
    if (a.rsi === "neutral" && (s.rsi < 30 || s.rsi > 70)) return false;
    if (a.rsi === "overbought" && s.rsi <= 70) return false;
    if (a.beta === "low" && x.beta >= 1) return false;
    if (a.beta === "market" && (x.beta < 1 || x.beta > 1.5)) return false;
    if (a.beta === "high" && x.beta <= 1.5) return false;
    if (a.high === "near" && x.offHigh < -5) return false;
    if (a.high === "far" && x.offHigh > -15) return false;
    if (a.trend === "above50" && !x.sma50) return false;
    if (a.trend === "above200" && !x.sma200) return false;
    if (a.trend === "below200" && x.sma200) return false;
    if (x.volRatio < a.volMin) return false;
    if (a.perf === "gainers" && x.chg1d <= 0) return false;
    if (a.perf === "losers" && x.chg1d >= 0) return false;
    if (a.perf === "ytdUp" && x.ytd <= 0) return false;
    if (a.perf === "ytdDown" && x.ytd >= 0) return false;
    if (a.fractional && !x.fractional) return false;
    return true;
  });
  const key: Record<string, (s: Stock) => number> = {
    cap: (s) => -s.cap, pe: (s) => s.pe, yield: (s) => -s.yield, rsi: (s) => s.rsi,
    growth: (s) => -(metrics[s.symbol]?.revGrowth ?? 0), ytd: (s) => -(metrics[s.symbol]?.ytd ?? 0),
    roe: (s) => -(metrics[s.symbol]?.roe ?? 0), chg1d: (s) => -(metrics[s.symbol]?.chg1d ?? 0),
  };
  const k = key[a.sort] ?? ((s: Stock) => -s.cap);
  return [...out].sort((p, q) => k(p) - k(q));
}

export function activeCount(a: Advanced) {
  return (Object.keys(defaultAdvanced) as (keyof Advanced)[]).filter(
    (k) => k !== "sort" && a[k] !== defaultAdvanced[k],
  ).length;
}
