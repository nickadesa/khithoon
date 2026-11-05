import type { Language } from './preferences';
import type { Period, RankedPick } from './ai-ranking';
export const periodCriteria = {
  daily: { title: 'Momentum', thai: 'โมเมนตัม', weights: [0.1,0.1,0.65,0.15] },
  weekly: { title: 'Sector rotation & catalysts', thai: 'การหมุนกลุ่มและปัจจัยเร่ง', weights: [0.15,0.5,0.2,0.15] },
  monthly: { title: 'Quality & dividend', thai: 'คุณภาพและเงินปันผล', weights: [0.5,0.3,0.05,0.15] },
} as const;
export function periodScore(period: Period, quality: number, evidence: number, momentum: number, resilience: number) {
  return Math.round([quality,evidence,momentum,resilience].reduce((total,v,i) => total + Math.max(0,Math.min(100,Number.isFinite(v)?v:0)) * (periodCriteria[period].weights[i] ?? 0),0));
}
export function distinctShortlist(picks: RankedPick[], excluded: string[], count = 10) {
  const seen = new Set(excluded);
  return [...picks].sort((a,b)=>b.score-a.score || a.symbol.localeCompare(b.symbol)).filter(p=>{
    if(seen.has(p.symbol)) return false; seen.add(p.symbol); return true;
  }).slice(0,count);
}
export function fxImpact(stockReturn: number, entryRate: number, exitRate: number) {
  if(![stockReturn,entryRate,exitRate].every(Number.isFinite) || entryRate <= 0 || exitRate <= 0 || stockReturn < -100) return null;
  return ((1+stockReturn/100)*exitRate/entryRate-1)*100;
}
export function localizedResearch(pick: RankedPick, lang: Language) {
  const text = pick.translations?.[lang];
  return text ?? { reason: pick.reason, caution: pick.caution };
}