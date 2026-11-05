import { streamResponse, GatewayError } from '@lovable.dev/ai-gateway';
import { z } from 'zod';
import { periodStart, type Period, type RankedPick } from './ai-ranking';
import { researchUniverse as universe } from './universe';
import { periodCriteria, periodScore, distinctShortlist } from './research-rules';
import { RANKING_VERSION, validTopTen } from './ranking-rules';
export { RANKING_VERSION } from './ranking-rules';
export const RANKING_UNIVERSE_SIZE = universe.length;
const localized=z.object({reason:z.string().max(500),caution:z.string().max(500)}).strict();
const schema=z.object({picks:z.array(z.object({symbol:z.string(),quality:z.number(),value:z.number(),momentum:z.number(),resilience:z.number(),confidence:z.number(),risk:z.enum(['Low Risk','Medium Risk','High Risk']),translations:z.object({en:localized,th:localized,ko:localized,zh:localized,ja:localized}).strict()}).strict())}).strict();
const obj=(v:unknown):Record<string,unknown>=>typeof v==='object'&&v!==null?v as Record<string,unknown>:{};
async function source(endpoint:string,key:string,symbols:string,signal?:AbortSignal){
 const r=await fetch(`https://api.twelvedata.com/${endpoint}&symbol=${encodeURIComponent(symbols)}&apikey=${encodeURIComponent(key)}`,{signal:signal??AbortSignal.timeout(20000)});if(!r.ok)return {};return obj(await r.json());
}
export async function generateRanking(period:Period,signal?:AbortSignal){
 const {supabaseAdmin:db}=await import('@/integrations/supabase/client.server');
 const start=periodStart(period);
 const {data:existing,error:readError}=await db.from('ai_ranking_snapshots').select('id,data').eq('period',period).eq('period_start',start).maybeSingle();
 if(readError)throw readError;
 const old=obj(existing?.data);
 if(old['version']===RANKING_VERSION&&Array.isArray(old['picks'])&&validTopTen(old['picks']))return {status:'cached'};
 const {data:job}=await db.from('ai_ranking_job').select('*').eq('id','rankings').maybeSingle();
 if(job?.paused)return {status:'paused',message:job.reason};
 const {data:locked,error:lockError}=await db.rpc('acquire_ai_ranking_lease');if(lockError)throw lockError;if(!locked)return {status:'busy'};
 try{
  const key=process.env['TWELVE_DATA_API_KEY'];if(!key)return {status:'unavailable',message:'Market provider is not configured'};
  const {data:other,error:otherError}=await db.from('ai_ranking_snapshots').select('period,data,period_start').neq('period',period).order('analyzed_at',{ascending:false}).limit(30);if(otherError)throw otherError;
  const excluded=(other??[]).flatMap(row=>{const p=obj(row.data);return p['version']===RANKING_VERSION&&row.period_start===periodStart(row.period as Period)&&Array.isArray(p['picks'])?(p['picks'] as RankedPick[]).map(x=>x.symbol):[];});
  const symbols=universe.map(x=>x.symbol).join(',');
  // Bounded batched requests. No per-symbol timers or repeated AI calls; plan denials stop before inference.
  const quotes=await source('quote?format=JSON',key,symbols,signal);
  const priced=universe.filter(u=>{const q=obj(quotes[u.symbol]);return q['status']!=='error'&&Number(q['close'])>0&&typeof q['datetime']==='string';});
  if(priced.length<30)return {status:'unavailable',message:`Verified quote coverage ${priced.length}/${universe.length}. No AI call was made.`};
  const evidence=period==='daily'?await source('time_series?interval=1day&outputsize=22',key,symbols,signal):period==='monthly'?await source('statistics?format=JSON',key,symbols,signal):await source('earnings?outputsize=4',key,symbols,signal);
  const inputs=priced.flatMap(u=>{
   const q=obj(quotes[u.symbol]),e=obj(evidence[u.symbol]);const values=e['values'];const statistics=obj(e['statistics']);
   const complete=period==='daily'?Array.isArray(values)&&values.length>=20:period==='monthly'?Object.keys(obj(statistics['financials'])).length>0&&Object.keys(obj(statistics['dividends_and_splits'])).length>0:Array.isArray(e['earnings'])&&e['earnings'].length>0;
   if(!complete||excluded.includes(u.symbol))return [];return [{...u,price:Number(q['close']),priceDate:String(q['datetime']),observations:period==='monthly'?statistics:e}];
  });
  if(inputs.length<10)return {status:'unavailable',message:`Insufficient verified ${periodCriteria[period].title} evidence. No AI call was made.`};
  const stream=await streamResponse({model:'openai/gpt-6-astra',reasoning:{effort:'low',summary:'auto'},include:['reasoning.encrypted_content'],text:{format:{type:'json_object'}},
   instructions:`Cautious stock research analyst. Rank every supplied symbol once. Return JSON with picks: symbol, quality, value, momentum, resilience, confidence, risk (Low Risk/Medium Risk/High Risk), translations {en,th,ko,zh,ja} each {reason,caution}. Scores 0-100. Period ${period}: ${periodCriteria[period].title}. Daily momentum uses supplied historical price and volume; weekly value measures sector rotation and dated catalysts; monthly value measures dividend sustainability and quality uses financial evidence. Do not invent missing facts, institutional holders, news, targets or upside. Explain evidence limitations; confidence <=60. Concise faithful reasons and cautions in all five languages. This is research, not personal advice.`,
   input:JSON.stringify({request:'Return JSON.',date:new Date().toISOString(),period,criteria:periodCriteria[period],inputs})
  },{maxRetries:0,...(signal?{signal}:{})});
  let text='';for await(const event of stream){if(event.type==='response.output_text.delta')text+=event.delta;}
  const output=schema.parse(JSON.parse(text));const seen=new Set<string>();
  const picks:RankedPick[]=output.picks.flatMap(raw=>{const item=inputs.find(x=>x.symbol===raw.symbol);if(!item||seen.has(raw.symbol))return [];seen.add(raw.symbol);const clamp=(v:number)=>Math.round(Math.max(0,Math.min(100,v)));return [{...raw,symbol:item.symbol,name:item.name,kind:item.kind,price:item.price,priceDate:item.priceDate,quality:clamp(raw.quality),value:clamp(raw.value),momentum:clamp(raw.momentum),resilience:clamp(raw.resilience),confidence:Math.min(60,clamp(raw.confidence)),score:periodScore(period,raw.quality,raw.value,raw.momentum,raw.resilience),reason:raw.translations.th.reason,caution:raw.translations.th.caution,target:null,upside:null}];});
  if(picks.length!==inputs.length)throw new Error('Incomplete ranking response; nothing published');
  const shortlist=distinctShortlist(picks,excluded);if(!validTopTen(shortlist,universe.map(u=>u.symbol)))throw new Error('Incomplete or overlapping shortlist');
  const data=JSON.parse(JSON.stringify({version:RANKING_VERSION,universeSize:universe.length,picks:shortlist,basis:`${periodCriteria[period].title}; verified provider observations; ${inputs.length} eligible candidates; symbols excluded from other current-period lists. Missing coverage is not guessed.`}));
  const {error}=existing?await db.from('ai_ranking_snapshots').update({data,analyzed_at:new Date().toISOString()}).eq('id',existing.id):await db.from('ai_ranking_snapshots').insert({period,period_start:start,data});if(error)throw error;return {status:'created'};
 }catch(error){const status=error instanceof GatewayError?error.httpStatus??500:500;const message=error instanceof Error?error.message:'Analysis unavailable';if([401,402,403,404].includes(status))await db.from('ai_ranking_job').update({paused:true,reason:message.slice(0,1000),status_code:status}).eq('id','rankings');return {status:'error',code:status,message};
 }finally{await db.from('ai_ranking_job').update({lease_until:null}).eq('id','rankings');}
}
