export const RANKING_VERSION = 5;
export const PICK_COUNT = 10;
export function validTopTen(picks: { symbol: string }[], universe?: string[]) {
  return picks.length === PICK_COUNT && new Set(picks.map((p) => p.symbol)).size === PICK_COUNT && picks.every((p) => !universe || universe.includes(p.symbol));
}