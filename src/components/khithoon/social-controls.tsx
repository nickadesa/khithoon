import { Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useKhit } from "./provider";
import type { CommunityData } from "@/lib/khithoon/community";

export function PersonAvatar({ name, large = false }: { name: string; large?: boolean }) {
  return <span className={`person-avatar ${large ? "person-avatar-large" : ""}`} aria-hidden="true">{name.trim().slice(0, 2).toUpperCase() || "KH"}</span>;
}
export function FollowButton({ id, data }: { id: string; data: CommunityData }) {
  const { user, t } = useKhit(); const qc = useQueryClient();
  const following = data.follows.some((f) => f.follower_id === user?.id && f.following_id === id);
  const mutation = useMutation({ mutationFn: async () => {
    if (!user) throw new Error(t("Sign in to follow", "เข้าสู่ระบบเพื่อติดตาม"));
    const { error } = following ? await supabase.from("user_follows").delete().eq("follower_id", user.id).eq("following_id", id) : await supabase.from("user_follows").insert({ follower_id: user.id, following_id: id });
    if (error) throw error;
  }, onSuccess: () => qc.invalidateQueries({ queryKey: ["community"] }), onError: (e) => toast.error(e.message) });
  if (user?.id === id) return null;
  if (!user) return <Button asChild variant="outline" size="sm"><Link to="/auth">{t("Follow", "ติดตาม")}</Link></Button>;
  return <Button variant={following ? "outline" : "default"} size="sm" disabled={mutation.isPending} aria-pressed={following} onClick={() => mutation.mutate()}>{following ? t("Unfollow", "เลิกติดตาม") : t("Follow", "ติดตาม")}</Button>;
}
export function SignInPrompt({ text }: { text: string }) { const {t}=useKhit(); return <div className="social-empty"><p>{text}</p><Button asChild><Link to="/auth">{t('Sign in','เข้าสู่ระบบ')}</Link></Button></div>; }