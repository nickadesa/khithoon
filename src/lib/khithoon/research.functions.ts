import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
export type Observation = { value: number; date: string; source: string };
export type MacroData = { tenYear: Observation|null; fedFunds: Observation|null; fx: Observation|null };
async function jsonFetch(url: string): Promise<unknown> {
  const r = await fetch(url,{signal:AbortSignal.timeout(10000)});
  if(!r.ok) throw new Error('Source unavailable'); return r.json();
}
const record = (v: unknown): Record<string,unknown> => typeof v === 'object' && v !== null ? v as Record<string,unknown> : {};
const positive = (v: unknown) => { const n=Number(v);return Number.isFinite(n)&&n>0?n:null; };
export const getMacroPulse = createServerFn({method:'GET'}).handler(async ():Promise<MacroData> => {
  const [tenYear,fedFunds,fx] = await Promise.all([
    (async()=>{try {
      const year = new Date().getUTCFullYear();
      const r=await fetch(`https://home.treasury.gov/resource-center-data-chart-center/interest-rates/pages/xml?data=daily_treasury_yield_curve&field_tdr_date_value=${year}`,{signal:AbortSignal.timeout(10000)});
      if(!r.ok)return null;const xml=await r.text(); const entries=xml.split('<entry>');
      const observations=entries.flatMap(e=>{const value=positive(e.match(/<d:BC_10YEAR[^>]*>([^<]+)/)?.[1]);const date=e.match(/<d:NEW_DATE[^>]*>([^<]+)/)?.[1]?.slice(0,10);return value!==null&&date?[{value,date,source:'https://home.treasury.gov/resource-center-data-chart-center/interest-rates'}]:[];});
      return observations.sort((a,b)=>b.date.localeCompare(a.date))[0]??null;
    }catch{return null;}})(),
    (async()=>{try{const j=record(await jsonFetch('https://markets.newyorkfed.org/api/rates/unsecured/effr/last/1.json'));const rates=j['refRates'];const r=record(Array.isArray(rates)?rates[0]:null);const value=positive(r['percentRate']);return value!==null?{value,date:String(r['effectiveDate']??''),source:'https://www.newyorkfed.org/markets/reference-rates/effr'}:null;}catch{return null;}})(),
    (async()=>{try{const j=record(await jsonFetch('https://api.frankfurter.dev/v1/latest?base=USD&symbols=THB'));const value=positive(record(j['rates'])['THB']);return value!==null?{value,date:String(j['date']??''),source:'https://frankfurter.dev/'}:null;}catch{return null;}})(),
  ]);return {tenYear,fedFunds,fx};
});
export type EarningsEvent = { symbol:string; date:string; time:string; eps:number|null; revenue:number|null; source:string };
export const getEarningsCalendar = createServerFn({method:'GET'}).handler(async ():Promise<EarningsEvent[]> => {
  const key=process.env['TWELVE_DATA_API_KEY'];if(!key)return [];
  try{const start=new Date().toISOString().slice(0,10);const end=new Date(Date.now()+7*86400000).toISOString().slice(0,10);
    const j=record(await jsonFetch(`https://api.twelvedata.com/earnings_calendar?start_date=${start}&end_date=${end}&country=United%20States&apikey=${encodeURIComponent(key)}`));
    const list=j['earnings'];if(!Array.isArray(list))return [];
    return list.slice(0,50).flatMap(v=>{const r=record(v);const symbol=String(r['symbol']??'');if(!/^[A-Z0-9.-]{1,20}$/.test(symbol))return [];return [{symbol,date:String(r['date']??''),time:String(r['time']??''),eps:r['eps_estimate']==null?null:Number(r['eps_estimate']),revenue:r['revenue_estimate']==null?null:Number(r['revenue_estimate']),source:'https://twelvedata.com/'}];});
  }catch{return [];}
});
export type CompanyResearch = { cap:number|null; pe:number|null; dividend:number|null; revenue:number|null; holders:{name:string;date:string;shares:number|null}[]; source:string };
export const getCompanyResearch = createServerFn({method:'GET'}).inputValidator((v:unknown)=>z.object({symbol:z.string().regex(/^[A-Z0-9.-]{1,20}$/)}).parse(v)).handler(async({data}):Promise<CompanyResearch>=>{
  const empty:CompanyResearch={cap:null,pe:null,dividend:null,revenue:null,holders:[],source:'https://twelvedata.com/'};
  const key=process.env['TWELVE_DATA_API_KEY'];if(!key)return empty;
  const [stats,holding]=await Promise.all([
    jsonFetch(`https://api.twelvedata.com/statistics?symbol=${encodeURIComponent(data.symbol)}&apikey=${encodeURIComponent(key)}`).catch(()=>null),
    jsonFetch(`https://api.twelvedata.com/institutional_holders?symbol=${encodeURIComponent(data.symbol)}&apikey=${encodeURIComponent(key)}`).catch(()=>null),
  ]);
  const s=record(record(stats)['statistics']);const valuation=record(s['valuations_metrics']);const financials=record(s['financials']);const income=record(financials['income_statement']);const dividend=record(s['dividends_and_splits']);
  const h=record(holding)['institutional_holders'];
  return {...empty,cap:positive(valuation['market_capitalization']),pe:positive(valuation['trailing_pe']),dividend:positive(dividend['forward_annual_dividend_yield']),revenue:positive(income['revenue_ttm']),holders:Array.isArray(h)?h.slice(0,5).flatMap(v=>{const r=record(v);return typeof r['name']==='string'?[{name:r['name'],date:String(r['date_reported']??''),shares:positive(r['shares'])}]:[]}):[]};
});