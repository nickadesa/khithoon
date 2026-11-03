import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { communityQuery } from "@/lib/khithoon/community-query";
import { ProfilePage } from "@/components/khithoon/profile";
import { headMeta } from "@/lib/khithoon/data";
export const Route = createFileRoute("/profile")({ head:()=>headMeta("My investor profile", "Your KhitHoon profile, followers, followed investors and community posts."),loader:({context})=>context.queryClient.ensureQueryData(communityQuery),component:Page });
function Page(){return <ProfilePage data={useSuspenseQuery(communityQuery).data}/>;}