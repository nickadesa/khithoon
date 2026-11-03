import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { communityQuery } from "@/lib/khithoon/community-query";
import { ProfilePage } from "@/components/khithoon/profile";
import { headMeta } from "@/lib/khithoon/data";
export const Route = createFileRoute("/settings")({head:()=>headMeta("Profile and language settings", "Manage your public display name, bio and KhitHoon language preferences."),loader:({context})=>context.queryClient.ensureQueryData(communityQuery),component:Page});
function Page(){return <ProfilePage settings data={useSuspenseQuery(communityQuery).data}/>;}