import { useEffect, useState, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Send, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { type CommunityData, mutualFriends, messageSchema } from "@/lib/khithoon/community";
import { PersonAvatar, SignInPrompt } from "./social-controls";
import { PostCard } from "./community-feed";
import { useKhit } from "./provider";
export function ChatPage({data,friend}:{data:CommunityData;friend?:string | undefined}) {
  const {user,t}=useKhit(),qc=useQueryClient(); const [selected,setSelected]=useState(friend??''),[body,setBody]=useState('');const bottom=useRef<HTMLDivElement>(null);
  const friends=mutualFriends(user?.id??'',data.follows);const active=friends.includes(selected)?selected:null;
  const messages=useQuery({queryKey:['messages',user?.id,active],enabled:!!user&&!!active,refetchInterval:4000,queryFn:async()=>{
    if(!user||!active)return [];const r=await supabase.from('direct_messages').select('id,sender_id,recipient_id,body,post_id,created_at').or(`and(sender_id.eq.${user.id},recipient_id.eq.${active}),and(sender_id.eq.${active},recipient_id.eq.${user.id})`).order('created_at',{ascending:false}).limit(100);if(r.error)throw r.error;return (r.data??[]).reverse();
  }});
  useEffect(()=>{bottom.current?.scrollIntoView({block:'nearest'});},[messages.data?.length,active]);
  const send=useMutation({mutationFn:async()=>{if(!user||!active)throw new Error('Mutual follow required');const text=messageSchema.parse(body);const r=await supabase.from('direct_messages').insert({sender_id:user.id,recipient_id:active,body:text});if(r.error)throw r.error;},onSuccess:()=>{setBody('');void qc.invalidateQueries({queryKey:['messages']});},onError:e=>toast.error(e.message)});
  if(!user)return <div className="page-content social-page"><h1>{t('Messages','ข้อความ')}</h1><SignInPrompt text={t('Sign in to message friends','เข้าสู่ระบบเพื่อคุยกับเพื่อน')}/></div>;
  const person=data.profiles.find(p=>p.id===active);
  return <div className="page-content chat-page"><header className="social-page-head"><h1>{t('Messages','ข้อความ')}</h1></header><div className={`chat-layout ${active?'chat-active':''}`}><aside className="chat-friends"><h2>{t('Mutual followers','เพื่อนที่ติดตามกัน')}</h2>{friends.map(id=>{const p=data.profiles.find(x=>x.id===id);return <Button key={id} variant="ghost" className="justify-start" aria-pressed={active===id} onClick={()=>setSelected(id)}><PersonAvatar name={p?.display_name??'Investor'}/><span className="truncate">{p?.display_name??'Investor'}</span></Button>;})}{!friends.length&&<p className="social-empty">{t('No mutual followers yet','ยังไม่มีเพื่อนที่ติดตามกันและกัน')}</p>}</aside><section className="chat-thread">{active ? <><header><Button variant="ghost" size="icon" aria-label="Back to friends" onClick={()=>setSelected('')}><ChevronLeft size={18}/></Button><PersonAvatar name={person?.display_name??'Investor'}/><Link to="/profile/$userId" params={{userId:active}}>{person?.display_name??'Investor'}</Link></header><div className="chat-messages" aria-live="polite">{messages.isPending&&<p>{t('Loading…','กำลังโหลด…')}</p>}{messages.error&&<p role="alert">{t('Unable to load messages','โหลดข้อความไม่ได้')}</p>}{messages.data?.map(m=><div className={`chat-message ${m.sender_id===user.id?'own':''}`} key={m.id}>{m.body&&<p>{m.body}</p>}{m.post_id&&(()=>{const p=data.posts.find(x=>x.id===m.post_id);return p?<PostCard compact post={p} data={data}/>:<Link to="/community">{t('Shared post','โพสต์ที่แชร์')}</Link>;})()}<time>{new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit'}).format(new Date(m.created_at))}</time></div>)}{messages.data?.length===0&&<p className="social-empty">{t('No messages yet','ยังไม่มีข้อความ')}</p>}<div ref={bottom}/></div><form className="chat-composer" onSubmit={e=>{e.preventDefault();send.mutate();}}><Textarea rows={1} aria-label="Message text" placeholder={t('Message…','ข้อความ…')} maxLength={1000} value={body} onChange={e=>setBody(e.target.value)}/><Button type="submit" size="icon" aria-label="Send message" disabled={send.isPending||!body.trim()}><Send size={18}/></Button></form></> : <div className="social-empty">{t('Select a friend','เลือกเพื่อนเพื่อเริ่มสนทนา')}</div>}</section></div></div>;
}