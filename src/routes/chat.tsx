import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { communityQuery } from "@/lib/khithoon/community-query";
import { ChatPage } from "@/components/khithoon/chat";
import { headMeta } from "@/lib/khithoon/data";
export const Route = createFileRoute("/chat")({validateSearch:(search:Record<string,unknown>):{friend?:string}=>{const friend=search["friend"];return typeof friend==='string'&&/^[0-9a-f-]{36}$/i.test(friend)?{friend}:{};},head:()=>headMeta("Private messages with friends", "Private stock conversations and shared posts between mutually following KhitHoon investors."),loader:({context})=>context.queryClient.ensureQueryData(communityQuery),component:Page});
function Page(){return <ChatPage {...(Route.useSearch().friend ? {friend:Route.useSearch().friend} : {})} data={useSuspenseQuery({...communityQuery,refetchInterval:10000}).data}/>;}