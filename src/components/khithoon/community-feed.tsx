import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, X, ArrowUpRight, ArrowDownRight, Lightbulb, Heart, Share2, Trash2, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { type CommunityData, type CommunityPost, postSchema, validPostImage, cashtags, mutualFriends } from "@/lib/khithoon/community";
import { useKhit } from "./provider";
import { PersonAvatar, FollowButton, SignInPrompt } from "./social-controls";
import { StockBadge } from "./stock-badge";

export function PostCard({ post, data, compact = false }: { post: CommunityPost; data: CommunityData; compact?: boolean }) {
  const { user, t, locale } = useKhit(), qc = useQueryClient();
  const [sharing, setSharing] = useState(false);
  const name = data.profiles.find((p) => p.id === post.user_id)?.display_name ?? "Investor";
  const friends = mutualFriends(user?.id ?? "",data.follows);
  const reaction = useMutation({ mutationFn: async (kind: string) => {
    if (!user) throw new Error(t("Sign in to react", "เข้าสู่ระบบเพื่อแสดงความเห็น"));
    const active = data.reactions.some((r) => r.user_id===user.id && r.post_id===post.id && r.kind===kind);
    const result = active ? await supabase.from("post_reactions").delete().eq("user_id",user.id).eq("post_id",post.id).eq("kind",kind) : await supabase.from("post_reactions").insert({user_id:user.id,post_id:post.id,kind}); if (result.error) throw result.error;
  }, onSuccess: () => qc.invalidateQueries({queryKey:["community"]}), onError: (e) => toast.error(e.message) });
  const share = useMutation({ mutationFn: async (recipient: string) => {
    if (!user) throw new Error("Sign in to share");
    const r = await supabase.from("direct_messages").insert({ sender_id: user.id, recipient_id: recipient, post_id: post.id }); if(r.error) throw r.error;
  }, onSuccess: () => { setSharing(false); toast.success(t("Post sent", "ส่งโพสต์แล้ว")); void qc.invalidateQueries({queryKey:["messages"]}); }, onError: (e) => toast.error(e.message) });
  const remove = useMutation({ mutationFn: async () => { if(!user) return; const r=await supabase.from("community_posts").delete().eq("id",post.id).eq("user_id",user.id); if(r.error) throw r.error; if(post.image_path) await supabase.storage.from("community-images").remove([post.image_path]); }, onSuccess:()=>qc.invalidateQueries({queryKey:["community"]}), onError:(e)=>toast.error(e.message) });
  return <article className={`community-post ${compact ? "compact-post" : ""}`}>
    <header className="post-header"><Link to="/profile/$userId" params={{userId:post.user_id}} className="post-author"><PersonAvatar name={name}/><span><strong>{name}</strong><time>{new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short'}).format(new Date(post.created_at))}</time></span></Link>{!compact && <FollowButton id={post.user_id} data={data}/>}</header>
    <span className={`sentiment-badge ${post.sentiment}`}><i/>{post.sentiment==='bullish'?t('Bullish','มุมมองบวก'):t('Bearish','มุมมองลบ')}</span>
    <p className="post-body">{post.body}</p>
    <div className="post-cashtags">{cashtags(post.body).map((symbol)=><Link key={symbol} to="/stocks/$symbol" params={{symbol}}><StockBadge symbol={symbol}/><span>${symbol}</span></Link>)}</div>
    {post.image_url && <img className="post-image" src={post.image_url} alt={t("Image attached to post", "รูปประกอบโพสต์")} loading="lazy"/>}
    {post.image_path && !post.image_url && <p className="text-muted-foreground text-sm">{t("Image temporarily unavailable", "รูปยังไม่พร้อมแสดง")}</p>}
    {!compact && <footer className="post-reactions">{([{kind:'bullish',label:'Bullish',icon:ArrowUpRight},{kind:'bearish',label:'Bearish',icon:ArrowDownRight},{kind:'insightful',label:'Insightful',icon:Lightbulb},{kind:'like',label:'Like',icon:Heart}] as const).map(({kind,label,icon:Icon}) => <Button key={kind} variant="ghost" size="sm" title={label} aria-label={label} aria-pressed={data.reactions.some(r=>r.user_id===user?.id&&r.post_id===post.id&&r.kind===kind)} disabled={reaction.isPending} onClick={()=>reaction.mutate(kind)}><Icon size={17}/><span>{data.reactions.filter(r=>r.post_id===post.id&&r.kind===kind).length}</span></Button>)}<Button variant="ghost" size="icon" aria-label="Share with friends" title="Share with friends" onClick={()=>setSharing(true)}><Share2 size={17}/></Button>{post.user_id===user?.id && <Button variant="ghost" size="icon" aria-label="Delete post" title="Delete post" disabled={remove.isPending} onClick={()=>{ if(window.confirm(t("Delete this post?", "ลบโพสต์นี้?"))) remove.mutate(); }}><Trash2 size={16}/></Button>}</footer>}
    <Dialog open={sharing} onOpenChange={setSharing}><DialogContent><DialogTitle>{t("Share with Friends", "แชร์ให้เพื่อน")}</DialogTitle><DialogDescription>{t("Mutual followers", "เพื่อนที่ติดตามกันและกัน")}</DialogDescription>{!user ? <SignInPrompt text={t("Sign in to share", "เข้าสู่ระบบเพื่อแชร์")}/> : friends.length ? <div className="friend-list">{friends.map(id=>{ const friend=data.profiles.find(p=>p.id===id); return <Button key={id} variant="ghost" className="justify-start" disabled={share.isPending} onClick={()=>share.mutate(id)}><PersonAvatar name={friend?.display_name??'Investor'}/>{friend?.display_name??'Investor'}<Share2 className="ml-auto" size={16}/></Button>; })}</div> : <p className="social-empty">{t("No mutual followers yet", "ยังไม่มีเพื่อนที่ติดตามกันและกัน")}</p>}</DialogContent></Dialog>
  </article>;
}

export function CommunityFeed({ data }: { data: CommunityData }) {
  const { user,t }=useKhit(),qc=useQueryClient(); const input=useRef<HTMLInputElement>(null);
  const [body,setBody]=useState(''),[sentiment,setSentiment]=useState<'bullish'|'bearish'>('bullish'),[file,setFile]=useState<File|null>(null),[mode,setMode]=useState<'latest'|'following'>('latest');
  const count=[...body].length;
  const create=useMutation({ mutationFn: async()=>{
    if(!user) throw new Error('Sign in to post'); const validated=postSchema.parse({body,sentiment});
    let path:string|null=null;
    if(file){ if(!validPostImage([file])) throw new Error('One JPG, PNG or WebP image, up to 5 MB'); const ext=file.type==='image/jpeg'?'jpg':file.type==='image/png'?'png':'webp'; path=`${user.id}/${crypto.randomUUID()}.${ext}`; const r=await supabase.storage.from('community-images').upload(path,file,{contentType:file.type}); if(r.error) throw r.error; }
    const r=await supabase.from('community_posts').insert({user_id:user.id,...validated,image_path:path}); if(r.error){ if(path) await supabase.storage.from('community-images').remove([path]); throw r.error; }
  },onSuccess:()=>{setBody('');setFile(null); if(input.current) input.current.value=''; void qc.invalidateQueries({queryKey:['community']}); toast.success(t('Posted','เผยแพร่แล้ว'));},onError:e=>toast.error(e.message)});
  const following=new Set(data.follows.filter(f=>f.follower_id===user?.id).map(f=>f.following_id));
  const posts=data.posts.filter(p=>mode==='latest'||following.has(p.user_id));
  return <div className="page-content social-page"><header className="social-page-head"><div><span className="eyebrow">KhitHoon</span><h1>{t('Community','คอมมูนิตี้')}</h1></div><Button asChild variant="outline" size="icon"><Link to="/chat" aria-label="Messages"><MessageCircle size={20}/></Link></Button></header>
    {user ? <form className="post-composer" onSubmit={e=>{e.preventDefault();create.mutate();}}><Textarea aria-label="Post text" placeholder={t('Your view on the market… $NVDA','มุมมองหุ้นวันนี้… $NVDA')} value={body} onChange={e=>setBody(e.target.value)} rows={3}/><div className="composer-toolbar"><div className="sentiment-control">{(['bullish','bearish'] as const).map(s=><Button type="button" variant="ghost" key={s} aria-pressed={sentiment===s} onClick={()=>setSentiment(s)} className={sentiment===s?s:''}><i/>{s==='bullish'?'Bullish':'Bearish'}</Button>)}</div><Button type="button" variant="ghost" size="icon" aria-label="Attach image" title="Attach image" onClick={()=>input.current?.click()}><ImagePlus size={19}/></Button><input ref={input} hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0];if(f&&!validPostImage([f])){toast.error(t('One image up to 5 MB','แนบรูปได้ 1 รูป ไม่เกิน 5 MB'));e.target.value='';return;}setFile(f??null);}}/><span className={`character-count ${count>280?'text-negative':''}`}>{count}/280</span><Button type="submit" disabled={create.isPending||count===0||count>280}>{create.isPending?t('Posting…','กำลังโพสต์…'):t('Post','โพสต์')}</Button></div>{file && <div className="attachment-name"><ImagePlus size={15}/><span>{file.name}</span><Button type="button" size="icon" variant="ghost" aria-label="Remove image" onClick={()=>{setFile(null);if(input.current)input.current.value='';}}><X size={16}/></Button></div>}</form> : <SignInPrompt text={t('Sign in to join the discussion','เข้าสู่ระบบเพื่อแลกเปลี่ยนมุมมอง')}/>}
    <div className="social-feed-layout"><section><div className="social-segment">{(['latest','following'] as const).map(m=><Button key={m} variant="ghost" aria-pressed={mode===m} onClick={()=>setMode(m)}>{m==='latest'?t('Latest','ล่าสุด'):t('Following','กำลังติดตาม')}</Button>)}</div><div className="community-posts">{posts.length?posts.map(p=><PostCard key={p.id} post={p} data={data}/>):<div className="social-empty">{t('No posts yet','ยังไม่มีโพสต์')}</div>}</div>{posts.length===100&&<p className="text-muted-foreground text-xs">{t('Latest 100 posts','100 โพสต์ล่าสุด')}</p>}</section><aside className="community-people"><h2>{t('Investors','นักลงทุน')}</h2>{data.profiles.filter(p=>p.id!==user?.id).slice(0,12).map(p=><div className="person-row" key={p.id}><Link to="/profile/$userId" params={{userId:p.id}}><PersonAvatar name={p.display_name}/><strong>{p.display_name}</strong></Link><FollowButton id={p.id} data={data}/></div>)}</aside></div>
  </div>;
}