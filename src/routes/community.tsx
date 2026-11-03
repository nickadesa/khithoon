import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { communityQuery } from "@/lib/khithoon/community-query";
import { CommunityFeed } from "@/components/khithoon/community-feed";
import { headMeta } from "@/lib/khithoon/data";
export const Route = createFileRoute("/community")({ head: () => headMeta("Community stock ideas", "Discuss US stock ideas, follow investors and share concise bullish and bearish research."), loader: ({context}) => context.queryClient.ensureQueryData(communityQuery), component: Page });
function Page() { return <CommunityFeed data={useSuspenseQuery({...communityQuery,refetchInterval:15000}).data}/>; }