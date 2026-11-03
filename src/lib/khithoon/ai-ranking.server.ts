import { createOpenAI } from '@ai-sdk/openai';
import { APICallError, NoObjectGeneratedError, Output, streamText } from 'ai';
import { z } from 'zod';
import { createLovableAiGatewayRunIdFetch } from './ai-run-id.server.ts';
import { calculateScore, periodStart, type Period, type RankedPick } from './ai-ranking';
import { stocks } from './data';
import { metrics } from './screener';
import { RANKING_VERSION, PICK_COUNT, validTopTen } from './ranking-rules';
export { RANKING_VERSION } from './ranking-rules';

const schema = z.object({ picks: z.array(z.object({
  symbol: z.string(), quality: z.number(), value: z.number(), momentum: z.number(), resilience: z.number(),
  confidence: z.number(), risk: z.enum(['Low Risk', 'Medium Risk', 'High Risk']), reason: z.string(), caution: z.string(),
}).strict()) }).strict();
// Every US stock in the app's stock list plus two broad ETFs.
const universe = [
  ...stocks.filter(s => s.market === 'US').map(s => ({ symbol: s.symbol, name: s.name, kind: 'Stock' as const })),
  { symbol: 'SPY', name: 'SPDR S&P 500 ETF', kind: 'ETF' as const },
  { symbol: 'QQQ', name: 'Invesco QQQ ETF', kind: 'ETF' as const },
];
export const RANKING_UNIVERSE_SIZE = universe.length;
const sampleRatios = (symbol: string) => {
  const s = stocks.find(x => x.symbol === symbol), m = metrics[symbol];
  return s && m ? { sector: s.sector, pe: s.pe, dividendYield: s.yield, marketCapB: s.cap, rsi14: s.rsi, ...m } : null;
};
export async function generateRanking(period: Period, signal?: AbortSignal) {
  const { supabaseAdmin: db } = await import('@/integrations/supabase/client.server');
  const start = periodStart(period);
  const { data: existing, error: readError } = await db.from('ai_ranking_snapshots').select('id,data').eq('period', period).eq('period_start', start).maybeSingle();
  if (readError) throw readError;
  // Older snapshots covered a smaller universe; replace them once with a full ranking.
  if (existing && (existing.data as { version?: number })?.version === RANKING_VERSION && validTopTen((existing.data as { picks: RankedPick[] }).picks)) return { status: 'cached' };
  const { data: job } = await db.from('ai_ranking_job').select('*').eq('id', 'rankings').maybeSingle();
  if (job?.paused) return { status: 'paused', message: job.reason };
  const { data: locked, error: lockError } = await db.rpc('acquire_ai_ranking_lease');
  if (lockError) throw lockError;
  if (!locked) return { status: 'busy' };
  try {
    const apiKey = process.env['LOVABLE_API_KEY'];
    const marketKey = process.env['TWELVE_DATA_API_KEY'];
    if (!apiKey || !marketKey) throw new Error('การเชื่อมต่อ AI หรือข้อมูลตลาดยังไม่พร้อม');
    const inputs = [];
    // Sequential requests stay within the market provider's shared rate budget.
    // One batch request; symbols the provider rejects (e.g. rate limit) get a null price instead of a guess.
    type Q = { close?: string; datetime?: string; percent_change?: string; status?: string };
    // Provider allows ~8 quote credits per minute: fetch in chunks of 7, one minute apart.
    const batch: Record<string, Q> = {};
    for (let i = 0; i < universe.length; i += 7) {
      if (i) await new Promise(r => setTimeout(r, 62_000));
      const chunk = universe.slice(i, i + 7).map(u => u.symbol);
      try {
        const response = await fetch(`https://api.twelvedata.com/quote?symbol=${chunk.join(',')}&apikey=${encodeURIComponent(marketKey)}`, { ...(signal ? { signal } : {}) });
        const json = response.ok ? await response.json() as Record<string, Q> & Q : {};
        const first = chunk[0];
        Object.assign(batch, chunk.length === 1 && first ? { [first]: json } : json);
      } catch { /* Quotes stay unavailable. */ }
    }
    for (const item of universe) {
      const q = batch[item.symbol] ?? {};
      const price = Number(q.close);
      inputs.push({ ...item, price: q.status !== 'error' && Number.isFinite(price) && price > 0 ? price : null, priceDate: q.datetime || '', change: q.percent_change ?? null });
    }
    const run = createLovableAiGatewayRunIdFetch();
    const provider = createOpenAI({ baseURL: 'https://ai.gateway.lovable.dev/v1', apiKey, headers: { 'Lovable-API-Key': apiKey, 'X-Lovable-AIG-SDK': 'vercel-ai-sdk' }, fetch: run.fetch });
    let upstreamError: unknown;
    const result = streamText({
      model: provider.responses('openai/gpt-6-astra'), maxRetries: 0, ...(signal ? { abortSignal: signal } : {}),
      output: Output.object({ schema }),
      providerOptions: { openai: { forceReasoning: true, reasoningEffort: 'low', reasoningSummary: 'auto', store: false, include: ['reasoning.encrypted_content'] } },
      system: 'You are a cautious investment research analyst for Thai investors. Use only supplied market observations and general business knowledge. Never invent current fundamentals, news, forecasts, fair values or target prices. This is an app-universe qualitative research shortlist, not personalized advice or a probability of returns. Rank EVERY symbol in the supplied universe exactly once (no omissions, no additions). sampleRatios are illustrative reference values, not verified current fundamentals; use them only as rough context and keep valuation confidence modest. Score each dimension 0-100: business quality 35%, valuation evidence 25%, momentum evidence 20%, resilience 20%. Missing valuation/technical evidence must reduce dimension score and confidence, not be guessed. Confidence 0-100 is subjective evidence strength, not probability. Reasons and cautions must be concise Thai, at most two sentences each. Risk levels are relative, not guarantees. Explain missing evidence in caution. Do not claim daily/weekly/monthly returns. Daily/weekly/monthly are snapshot frequencies, not forecast horizons.',
      prompt: JSON.stringify({ analysisDate: new Date().toISOString(), period, universe: inputs.map(i => ({ ...i, sampleRatios: sampleRatios(i.symbol) })), evidenceLimitations: 'Quotes plus illustrative sample ratios. No verified fundamentals, historical series, analyst targets or news. No target or upside can be computed.' }),
      onError: ({ error }) => { upstreamError = error; },
    });
    let output: z.infer<typeof schema>;
    try { output = await result.output; } catch (error) {
      if (upstreamError) throw upstreamError;
      if (!NoObjectGeneratedError.isInstance(error)) throw error;
      try { output = schema.parse(JSON.parse(error.text || '')); } catch { throw new Error('AI ส่งผลการวิเคราะห์ไม่ครบถ้วน จึงยังไม่เผยแพร่อันดับ'); }
    }
    const seen = new Set<string>();
    const clamp = (v: number) => Math.round(Math.max(0, Math.min(100, v)));
    const picks: RankedPick[] = [];
    for (const raw of output.picks) {
      const item = inputs.find(x => x.symbol === raw.symbol);
      if (!item || seen.has(item.symbol)) continue;
      seen.add(item.symbol);
      const quality = clamp(raw.quality), value = clamp(raw.value), momentum = clamp(raw.momentum), resilience = clamp(raw.resilience);
      picks.push({ ...raw, ...item, quality, value, momentum, resilience, confidence: Math.min(60, clamp(raw.confidence)), reason: raw.reason.slice(0, 500), caution: raw.caution.slice(0, 500), score: calculateScore(quality, value, momentum, resilience), target: null, upside: null });
    }
    if (picks.length !== universe.length) throw new Error(`AI ส่งอันดับไม่ครบ ${universe.length} รายการ จึงยังไม่เผยแพร่ผล`);
    picks.sort((a, b) => b.score - a.score);
    const shortlist = picks.slice(0, PICK_COUNT);
    if (!validTopTen(shortlist, universe.map(item => item.symbol))) throw new Error('Cannot publish an incomplete Top 10');
    const data = JSON.parse(JSON.stringify({ version: RANKING_VERSION, picks: shortlist, basis: 'Top 10 selected from the limited KhitHoon research universe, not a whole-market screen. Twelve Data quotes where available + illustrative sample ratios + AI qualitative assessment; no verified fundamentals, history, news or targets. Confidence capped at 60/100 for limited evidence.' }));
    const { error } = existing
      ? await db.from('ai_ranking_snapshots').update({ data, analyzed_at: new Date().toISOString() }).eq('id', existing.id)
      : await db.from('ai_ranking_snapshots').insert({ period, period_start: start, data });
    if (error) throw error;
    return { status: 'created' };
  } catch (error) {
    const status = APICallError.isInstance(error) ? error.statusCode : 500;
    let message = error instanceof Error ? error.message : 'ไม่สามารถวิเคราะห์ได้';
    if (APICallError.isInstance(error) && error.responseBody) {
      try { const body = JSON.parse(error.responseBody); message = body.message || body.error?.message || message; } catch { /* Keep safe SDK message. */ }
    }
    // Credit, policy and provider denials stay paused across invocations; no automated probes.
    if (status === 402 || status === 403 || status === 404 || status === 401) {
      await db.from('ai_ranking_job').update({ paused: true, reason: message.slice(0, 1000), status_code: status }).eq('id', 'rankings');
    }
    return { status: 'error', code: status, message };
  } finally {
    await db.from('ai_ranking_job').update({ lease_until: null }).eq('id', 'rankings');
  }
}