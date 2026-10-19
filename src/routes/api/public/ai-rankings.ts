import { createFileRoute } from '@tanstack/react-router';
import { authenticateCronRequest } from '@/integrations/supabase/cron-auth';
export const Route = createFileRoute('/api/public/ai-rankings')({ server: { handlers: { POST: async ({ request }) => {
  const denial = await authenticateCronRequest(request);
  if (denial) return denial;
  const { generateRanking } = await import('@/lib/khithoon/ai-ranking.server');
  const { supabaseAdmin: db } = await import('@/integrations/supabase/client.server');
  const { periodStart } = await import('@/lib/khithoon/ai-ranking');
  // One AI call per invocation; completed snapshots are immutable and deduplicated.
  for (const period of ['daily', 'weekly', 'monthly'] as const) {
    const { data, error } = await db.from('ai_ranking_snapshots').select('id,data').eq('period', period).eq('period_start', periodStart(period)).maybeSingle();
    if (error) return Response.json({ message: 'Snapshot storage unavailable' }, { status: 503 });
    if (!data || (data.data as { version?: number })?.version !== 2) { const result = await generateRanking(period, request.signal); return Response.json(result, { status: result.status === 'error' ? result.code || 500 : 200 }); }
  }
  return Response.json({ status: 'cached' });
} } } });