import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import type { RankingSnapshot } from './ai-ranking';
import { periodStart } from './ai-ranking';
import { PICK_COUNT, validTopTen, RANKING_VERSION } from './ranking-rules';
export const getRankings = createServerFn({ method: 'GET' }).handler(async (): Promise<RankingSnapshot[]> => {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) throw new Error('การเชื่อมต่อคลังบทวิเคราะห์ยังไม่พร้อม');
  const db = createClient<Database>(url, key, { auth: { persistSession: false }, global: { fetch: (input, init) => {
    const headers = new Headers(init?.headers);
    if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
    headers.set('apikey', key); return fetch(input, { ...init, headers });
  } } });
  const { data, error } = await db.from('ai_ranking_snapshots').select('period,period_start,analyzed_at,data').order('analyzed_at', { ascending: false }).limit(30);
  if (error) throw new Error('ไม่สามารถโหลดบทวิเคราะห์ที่บันทึกไว้ได้');
  return (data || []).flatMap(row => {
    const payload = row.data as { picks?: RankingSnapshot['picks']; basis?: string; version?: number; universeSize?: number };
    if(payload.version!==RANKING_VERSION)return [];
    const picks = Array.isArray(payload.picks) ? [...payload.picks].sort((a,b) => b.score-a.score).slice(0,PICK_COUNT) : [];
    if (!validTopTen(picks)) return [];
    return [{ period: row.period as RankingSnapshot['period'], periodStart: row.period_start, currentPeriodStart: periodStart(row.period as RankingSnapshot['period']), analyzedAt: row.analyzed_at, picks, basis: payload.basis ?? '',version:payload.version,universeSize:payload.universeSize }];
  });
});