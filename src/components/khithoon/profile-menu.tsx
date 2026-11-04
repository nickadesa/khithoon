import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { LogOut, Settings, UserRound, BookOpen, ArrowLeftRight, List, MessageCircle } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { communityQuery } from "@/lib/khithoon/community-query";
import { useKhit } from "./provider";
import { PersonAvatar } from "./social-controls";
import { GlassQuickToggle, LanguagePicker } from "./preferences";
export function ProfileMenu() {
  const { user, t, signOut, signingOut } = useKhit();
  const { data } = useQuery({ ...communityQuery, enabled: !!user });
  const name = data?.profiles.find((p) => p.id === user?.id)?.display_name ?? "Investor";
  return <Popover><PopoverTrigger asChild><Button variant="ghost" size="icon" className="rounded-full" aria-label={t("Profile menu", "เมนูโปรไฟล์")}>{user ? <PersonAvatar name={name}/> : <UserRound size={19}/>}</Button></PopoverTrigger><PopoverContent align="end" className="profile-popover">
    {user ? <div className="profile-menu-identity"><PersonAvatar name={name}/><div className="min-w-0"><strong className="block truncate">{name}</strong><p className="truncate text-xs text-muted-foreground">{user.email}</p><span className="online-status"><i/>{t("Signed in", "ออนไลน์")}</span></div></div> : <Button asChild variant="outline" className="w-full"><Link to="/auth">{t("Sign in", "เข้าสู่ระบบ")}</Link></Button>}
    <div className="profile-preferences"><LanguagePicker/><GlassQuickToggle/></div>
    <nav className="profile-menu-links">
      {([{ to: "/profile", en: "My profile", th: "โปรไฟล์ของฉัน", icon: UserRound }, { to: "/settings", en: "Settings", th: "การตั้งค่า", icon: Settings }, { to: "/chat", en: "Messages", th: "ข้อความ", icon: MessageCircle }, { to: "/watchlist", en: "Watchlist", th: "รายการเฝ้าดู", icon: List }, { to: "/learn", en: "Learn", th: "เรียนรู้", icon: BookOpen }, { to: "/brokers", en: "Compare brokers", th: "เปรียบเทียบโบรกเกอร์", icon: ArrowLeftRight }] as const).map((item) => <Button key={item.to} asChild variant="ghost" className="justify-start"><Link to={item.to}><item.icon size={17}/>{t(item.en,item.th)}</Link></Button>)}
      {user && <Button variant="ghost" className="justify-start text-negative" disabled={signingOut} onClick={() => void signOut()}><LogOut size={17}/>{t("Sign out", "ออกจากระบบ")}</Button>}
    </nav>
  </PopoverContent></Popover>;
}