import { describe,it,expect } from 'vitest';
import { fxImpact, periodScore, distinctShortlist,localizedResearch } from '@/lib/khithoon/research-rules';
import { researchUniverse } from '@/lib/khithoon/universe';
import { lessons } from '@/lib/khithoon/lessons';
import type { RankedPick } from '@/lib/khithoon/ai-ranking';
const pick=(symbol:string,score:number):RankedPick=>({symbol,score,name:symbol,kind:'Stock',confidence:40,risk:'Medium Risk',reason:'ต้นฉบับ',caution:'ระวัง',price:null,priceDate:'',target:null,upside:null,quality:0,value:0,momentum:0,resilience:0});
describe('Research rules',()=>{
 it('covers at least 100 distinct US stocks and ETFs with required sectors',()=>{expect(researchUniverse.length).toBeGreaterThanOrEqual(100);expect(new Set(researchUniverse.map(x=>x.symbol)).size).toBe(researchUniverse.length);for(const sector of ['Technology','Healthcare','Financials','Consumer','Energy','Defense','ETFs'])expect(researchUniverse.some(x=>x.sector===sector)).toBe(true);});
 it('daily primarily scores momentum',()=>{expect(periodScore('daily',0,0,100,0)).toBe(65);});
 it('weekly primarily scores rotation and catalyst evidence',()=>{expect(periodScore('weekly',0,100,0,0)).toBe(50);});
 it('monthly prioritizes quality and dividend evidence',()=>{expect(periodScore('monthly',100,100,0,0)).toBe(80);});
 it('shortlists have ten picks and no overlap with other periods',()=>{const all=Array.from({length:40},(_,i)=>pick('S'+i,100-i));const daily=distinctShortlist(all,[]);const weekly=distinctShortlist(all,daily.map(x=>x.symbol));const monthly=distinctShortlist(all,[...daily,...weekly].map(x=>x.symbol));expect([daily.length,weekly.length,monthly.length]).toEqual([10,10,10]);expect(new Set([...daily,...weekly,...monthly].map(x=>x.symbol)).size).toBe(30);});
 it('combines stock gain and baht appreciation multiplicatively',()=>{expect(fxImpact(10,35,33)).toBeCloseTo(3.7142857);expect(fxImpact(0,35,36)).toBeCloseTo(2.8571428);expect(fxImpact(10,0,33)).toBeNull();});
 it('reads saved reasons in each of five languages',()=>{const p={...pick('A',1),translations:{en:{reason:'English',caution:'E'},th:{reason:'ไทย',caution:'T'},ko:{reason:'한국어',caution:'K'},zh:{reason:'中文',caution:'C'},ja:{reason:'日本語',caution:'J'}}};for(const lang of ['en','th','ko','zh','ja'] as const)expect(localizedResearch(p,lang).reason).toBe(p.translations[lang].reason);});
 it('has fourteen bilingual guides with takeaways and actions',()=>{expect(lessons).toHaveLength(14);for(const l of lessons){expect(l.bodyTh.length).toBe(l.body.length);expect(l.takeawaysTh.length).toBeGreaterThan(0);expect(l.actions.length).toBeGreaterThan(0);}});
});