export type Period = 'daily' | 'weekly' | 'monthly';
export type RankedPick = {
  symbol: string; name: string; kind: 'Stock' | 'ETF'; score: number;
  confidence: number; risk: 'Low Risk' | 'Medium Risk' | 'High Risk';
  reason: string; caution: string; price: number | null; priceDate: string;
  target: number | null; upside: number | null;
  quality: number; value: number; momentum: number; resilience: number;
};
export type RankingSnapshot = { period: Period; periodStart: string; analyzedAt: string; picks: RankedPick[]; basis: string; };
export function periodStart(period: Period, now = new Date()) {
  const date = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Bangkok' }));
  if (period === 'monthly') date.setDate(1);
  if (period === 'weekly') date.setDate(date.getDate() - (date.getDay() + 6) % 7);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function calculateScore(quality: number, value: number, momentum: number, resilience: number) {
  const clamp = (v: number) => Math.min(100, Math.max(0, Number.isFinite(v) ? v : 0));
  return Math.round(clamp(quality) * .35 + clamp(value) * .25 + clamp(momentum) * .2 + clamp(resilience) * .2);
}
export function calculateUpside(price: number | null, target: number | null) {
  return price !== null && target !== null && price > 0 && target > 0 ? Math.round((target / price - 1) * 1000) / 10 : null;
}