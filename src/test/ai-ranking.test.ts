import { describe, expect, it } from 'vitest';
import { calculateScore, calculateUpside, periodStart } from '@/lib/khithoon/ai-ranking';
describe('AI ranking snapshots', () => {
  it('daily uses the Bangkok calendar day', () => { expect(periodStart('daily', new Date('2026-10-15T18:00:00Z'))).toBe('2026-10-16'); });
  it('weekly starts Monday', () => { expect(periodStart('weekly', new Date('2026-10-16T04:00:00Z'))).toBe('2026-10-12'); });
  it('monthly starts on the first', () => { expect(periodStart('monthly', new Date('2026-10-16T04:00:00Z'))).toBe('2026-10-01'); });
  it('AI scores stay between 0 and 100', () => { expect(calculateScore(200,200,200,200)).toBe(100); expect(calculateScore(-10,-20,-30,-40)).toBe(0); });
  it('weights quality 35%, value 25%, momentum 20% and resilience 20%', () => { expect(calculateScore(100,0,0,0)).toBe(35); expect(calculateScore(0,100,0,0)).toBe(25); expect(calculateScore(0,0,100,100)).toBe(40); });
  it('upside requires a valid price and verified target', () => { expect(calculateUpside(100,120)).toBe(20); expect(calculateUpside(100,null)).toBeNull(); expect(calculateUpside(0,120)).toBeNull(); });
});