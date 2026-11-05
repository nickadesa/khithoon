export type Period = 'daily' | 'weekly' | 'monthly';
export type RankedPick = {
  translations?: Record<'en'|'th'|'ko'|'zh'|'ja', { reason: string; caution: string }>;
  symbol: string; name: string; kind: 'Stock' | 'ETF'; score: number;
  confidence: number; risk: 'Low Risk' | 'Medium Risk' | 'High Risk';
  reason: string; caution: string; price: number | null; priceDate: string;
  target: number | null; upside: number | null;
  quality: number; value: number; momentum: number; resilience: number;
};
export type RankingSnapshot = { period: Period; periodStart: string; currentPeriodStart: string; analyzedAt: string; picks: RankedPick[]; basis: string; version?: number; universeSize?: number|undefined; };
export function periodStart(period: Period, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const part = (type: string) => parts.find(p => p.type === type)?.value || '';
  const date = new Date(`${part('year')}-${part('month')}-${part('day')}T00:00:00Z`);
  if (period === 'monthly') date.setUTCDate(1);
  if (period === 'weekly') date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
  return date.toISOString().slice(0, 10);
}
export function calculateScore(quality: number, value: number, momentum: number, resilience: number) {
  const clamp = (v: number) => Math.min(100, Math.max(0, Number.isFinite(v) ? v : 0));
  return Math.round(clamp(quality) * .35 + clamp(value) * .25 + clamp(momentum) * .2 + clamp(resilience) * .2);
}
export function calculateUpside(price: number | null, target: number | null) {
  return price !== null && target !== null && price > 0 && target > 0 ? Math.round((target / price - 1) * 1000) / 10 : null;
}