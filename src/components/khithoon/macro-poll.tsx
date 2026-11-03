import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BarChart3, Check } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { macroQuery } from "@/lib/khithoon/community-query";
import { pollPercent } from "@/lib/khithoon/community";
import { Button } from "@/components/ui/button";
import { useKhit } from "./provider";
export function MacroPoll() {
  const { t, user } = useKhit(), qc = useQueryClient();
  const { data } = useSuspenseQuery(macroQuery);
  const [submitted, setSubmitted] = useState<string | null>(null);
  const { data: own } = useQuery({ queryKey: ["macro-own",user?.id,data.day], enabled: !!user, queryFn: async () => {
    if (!user) return null;
    const r = await supabase.from("macro_votes").select("choice").eq("user_id",user.id).eq("poll_day",data.day).maybeSingle(); if (r.error) throw r.error; return r.data?.choice ?? null;
  } });
  const choice = own ?? submitted;
  const vote = useMutation({ mutationFn: async (value: string) => {
    if (!user) throw new Error("Sign in to vote");
    const r = await supabase.from("macro_votes").insert({ user_id: user.id, poll_day: data.day, choice: value }); if (r.error) throw r.error; return value;
  }, onSuccess: async (value) => { setSubmitted(value); await Promise.all([qc.invalidateQueries({ queryKey: ["macro-poll"] }),qc.invalidateQueries({queryKey:["macro-own"]})]); }, onError: (e) => toast.error(e.message) });
  const total = data.results.reduce((n,r) => n+Number(r.votes),0);
  return <section className="macro-poll"><div className="social-section-label"><BarChart3 size={17}/><span>{t("Daily macro poll", "มุมมองเศรษฐกิจวันนี้")}</span><time>{data.day}</time></div><h2>{t("How will the economic outlook affect US stocks today?", "แนวโน้มเศรษฐกิจวันนี้จะส่งผลต่อหุ้นสหรัฐฯ อย่างไร?")}</h2><div className="poll-choices">
    {([['bullish','Support growth','หนุนการเติบโต'],['bearish','Pressure markets','กดดันตลาด'],['neutral','Little change','ไม่เปลี่ยนแปลงมาก']] as const).map(([value,en,th]) => { const count = Number(data.results.find((r) => r.choice===value)?.votes ?? 0); return <div className="poll-choice" key={value}><Button variant="outline" disabled={!user || !!choice || vote.isPending} aria-pressed={choice===value} onClick={() => vote.mutate(value)}><span>{t(en,th)}</span>{choice===value && <Check size={15}/>}<strong className="ml-auto tabular-nums">{choice ? `${pollPercent(count,total)}%` : ''}</strong></Button>{choice && <progress value={count} max={Math.max(1,total)} aria-label={t(en,th)}/>}</div>; })}
  </div><div className="poll-footer"><span>{t(`${total} votes · Community opinion`, `${total} โหวต · ความคิดเห็นของชุมชน`)}</span>{!user && <Link to="/auth" className="text-primary">{t("Sign in to vote", "เข้าสู่ระบบเพื่อโหวต")}</Link>}</div></section>;
}