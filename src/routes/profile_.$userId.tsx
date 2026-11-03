import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { communityQuery } from "@/lib/khithoon/community-query";
import { ProfilePage } from "@/components/khithoon/profile";
import { headMeta } from "@/lib/khithoon/data";
export const Route = createFileRoute("/profile_/$userId")({ head:()=>headMeta("Investor community profile", "Investor ideas, community posts and follow relationships on KhitHoon."),loader:({context})=>context.queryClient.ensureQueryData(communityQuery),component:Page });
function Page(){return <ProfilePage id={Route.useParams().userId} data={useSuspenseQuery(communityQuery).data}/>;}