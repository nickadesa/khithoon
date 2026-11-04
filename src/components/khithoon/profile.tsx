import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Settings, MessageCircle, BookOpen, ArrowLeftRight, ChevronRight, List } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { CommunityData, PublicProfile } from "@/lib/khithoon/community";
import { mutualFriends } from "@/lib/khithoon/community";
import { useKhit } from "./provider";
import { PersonAvatar, FollowButton, SignInPrompt } from "./social-controls";
import { PostCard } from "./community-feed";
import { PreferenceGroups } from "./preferences";
function ProfileEditor({ profile }: { profile: PublicProfile }) {
  const { t }=useKhit(), qc=useQueryClient(); const [name,setName]=useState(profile.display_name),[bio,setBio]=useState(profile.bio);
  const save=useMutation({mutationFn:async()=>{const r=await supabase.from('profiles').update({display_name:name.trim(),bio}).eq('id',profile.id);if(r.error)throw r.error;},onSuccess:()=>{void qc.invalidateQueries({queryKey:['community']});toast.success(t('Profile saved','บันทึกโปรไฟล์แล้ว'));},onError:e=>toast.error(e.message)});
  return <form className="profile-editor" onSubmit={e=>{e.preventDefault();save.mutate();}}><label>{t('Display name','ชื่อที่แสดง')}<input aria-label="Display name" value={name} onChange={e=>setName(e.target.value)} maxLength={60} required/></label><label>{t('About you','เกี่ยวกับฉัน')}<Textarea aria-label="About you" value={bio} maxLength={160} onChange={e=>setBio(e.target.value)}/></label><Button disabled={save.isPending||!name.trim()} type="submit">{t('Save profile','บันทึกโปรไฟล์')}</Button></form>;
}
export function ProfilePage({data,id,settings=false}:{data:CommunityData;id?:string;settings?:boolean}) {
  const {user,t,lang,setLang,signOut,signingOut}=useKhit(); const [list,setList]=useState<'following'|'followers'|null>(null);
  const target=id??user?.id;
  if(settings)return <SettingsPage data={data}/>;
  if(!target)return <div className="page-content social-page profile-page"><h1>{t('My profile','โปรไฟล์ของฉัน')}</h1><PreferenceGroups/><SignInPrompt text={t('Sign in to see your profile','เข้าสู่ระบบเพื่อดูโปรไฟล์')}/></div>;
  const profile=data.profiles.find(p=>p.id===target);if(!profile)return <div className="page-content social-page"><h1>{t('Profile unavailable','ไม่พบโปรไฟล์')}</h1></div>;
  const own=target===user?.id,following=data.follows.filter(f=>f.follower_id===target),followers=data.follows.filter(f=>f.following_id===target),mutual=mutualFriends(user?.id??'',data.follows).includes(target);
  return <div className="page-content social-page profile-page"><header className="social-page-head"><h1>{settings?t('Settings','การตั้งค่า'):own?t('My profile','โปรไฟล์ของฉัน'):t('Investor profile','โปรไฟล์นักลงทุน')}</h1></header><section className="profile-identity"><PersonAvatar name={profile.display_name} large/><h2>{profile.display_name}</h2><span className="membership-badge">{t('Community member','สมาชิกชุมชน')}</span>{own&&<p className="text-muted-foreground text-sm">{user?.email}</p>}{profile.bio&&<p>{profile.bio}</p>}<div className="profile-counts"><Button variant="ghost" onClick={()=>setList(list==='following'?null:'following')}><strong>{following.length}</strong>{t('Following','กำลังติดตาม')}</Button><Button variant="ghost" onClick={()=>setList(list==='followers'?null:'followers')}><strong>{followers.length}</strong>{t('Followers','ผู้ติดตาม')}</Button></div>{!own&&<div className="flex justify-center gap-2"><FollowButton id={target} data={data}/>{mutual&&<Button asChild variant="outline"><Link to="/chat" search={{friend:target}}><MessageCircle size={17}/>{t('Message','ข้อความ')}</Link></Button>}</div>}</section>
    {list&&<div className="ios-group">{(list==='following'?following.map(f=>f.following_id):followers.map(f=>f.follower_id)).map(pid=>{const p=data.profiles.find(x=>x.id===pid);return <div key={pid} className="person-row"><Link to="/profile/$userId" params={{userId:pid}}><PersonAvatar name={p?.display_name??'Investor'}/>{p?.display_name??'Investor'}</Link><FollowButton id={pid} data={data}/></div>;})}</div>}
    {own&&<><div className="ios-group">{([{to:'/settings',en:'Settings',th:'การตั้งค่า',icon:Settings},{to:'/chat',en:'Messages',th:'ข้อความ',icon:MessageCircle},{to:'/watchlist',en:'Watchlist',th:'รายการเฝ้าดู',icon:List},{to:'/learn',en:'Learn',th:'เรียนรู้',icon:BookOpen},{to:'/brokers',en:'Compare brokers',th:'เปรียบเทียบโบรกเกอร์',icon:ArrowLeftRight}] as const).map(item=><Link className="ios-row" key={item.to} to={item.to}><item.icon size={19}/>{t(item.en,item.th)}<ChevronRight size={17}/></Link>)}</div>{settings&&<><ProfileEditor key={profile.id} profile={profile}/><div className="ios-group"><div className="ios-row"><span>{t('Language','ภาษา')}</span><div className="social-segment"><Button variant="ghost" aria-pressed={lang==='th'} onClick={()=>setLang('th')}>ไทย</Button><Button variant="ghost" aria-pressed={lang==='en'} onClick={()=>setLang('en')}>English</Button></div></div></div></>}<Button variant="outline" className="w-full" disabled={signingOut} onClick={()=>void signOut()}>{t('Sign out','ออกจากระบบ')}</Button></>}
    {!settings&&<section><h2 className="social-subhead">{t('Posts','โพสต์')}</h2>{data.posts.filter(p=>p.user_id===target).map(p=><PostCard key={p.id} post={p} data={data}/>)}{!data.posts.some(p=>p.user_id===target)&&<p className="social-empty">{t('No posts yet','ยังไม่มีโพสต์')}</p>}</section>}
  </div>;
}

function SettingsPage({data}:{data:CommunityData}) {
  const {user,t}=useKhit();
  const profile=data.profiles.find(p=>p.id===user?.id);
  return <div className="page-content profile-page settings-page"><header className="social-page-head"><h1>{t('Settings','การตั้งค่า')}</h1></header><PreferenceGroups/><section><h2 className="preference-section-label">{t('Account','บัญชี')}</h2>{profile ? <><div className="settings-account"><PersonAvatar name={profile.display_name}/><div><strong>{profile.display_name}</strong><p>{user?.email}</p></div></div><ProfileEditor profile={profile}/></> : <SignInPrompt text={t('Sign in to see your profile','เข้าสู่ระบบเพื่อดูโปรไฟล์')}/>}</section></div>;
}