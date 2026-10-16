import { createFileRoute } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { getRankings } from '@/lib/khithoon/ai-ranking.functions';
import { headMeta } from '@/lib/khithoon/data';
import { AITopPicks } from '@/components/khithoon/ai-top-picks';
const rankingsQuery = queryOptions({ queryKey: ['ai-ranking-snapshots'], queryFn: () => getRankings(), staleTime: 300000, retry: false });
export const Route = createFileRoute('/ai-top-picks')({
  head: () => headMeta('AI Top Picks & Stock Ranking', 'Dated US stock and ETF research snapshots, AI scores, risk levels and transparent Thai investment insights.'),
  loader: ({ context }) => context.queryClient.ensureQueryData(rankingsQuery),
  component: Page,
});
function Page() { return <AITopPicks snapshots={useSuspenseQuery(rankingsQuery).data} />; }