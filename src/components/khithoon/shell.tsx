import { Link, useLocation } from "@tanstack/react-router";
import {
  Home,
  SlidersHorizontal,
  ArrowLeftRight,
  BookOpen,
  ChevronRight,
  Sparkles,
  Search,
  Bell,
  Globe,
  PanelLeftClose,
  Ellipsis,
  MessageCircle,
  Bot,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetClose } from "@/components/ui/sheet";
import { useKhit } from "./provider";
import logo from "@/assets/khithoon-logo.png";
import { ProfileMenu } from "./profile-menu";
import { GlassQuickToggle, LanguagePicker } from "./preferences";
import { GlassMaterial } from "./glass-material";
const navigation = [
  { to: "/", en: "Markets", th: "ตลาด", icon: Globe },
  { to: "/ai-top-picks", en: "AI Top 10", th: "AI Top 10", icon: Bot },
  { to: "/community", en: "Community", th: "คอมมูนิตี้", icon: MessageCircle },
  { to: "/screener", en: "Search", th: "ค้นหา", icon: Search },
  { to: "/brokers", en: "Compare brokers", th: "เปรียบเทียบโบรกเกอร์", icon: ArrowLeftRight },
  { to: "/learn", en: "Learn to invest", th: "เรียนรู้การลงทุน", icon: BookOpen },
] as const;
export function AppShell({ children }: { children: React.ReactNode }) {
  const { t } = useKhit();
  const path = useLocation().pathname;
  const mainNavigation = navigation.slice(0, 4);
  const activeTab = Math.max(0, mainNavigation.findIndex(n => n.to === path));
  return (
    <div className="app-shell">
      <GlassMaterial />
      <aside className="sidebar">
        <Link to="/" className="brand">
          <img src={logo} width={1100} height={215} alt="KhitHoon" />
        </Link>
        <span className="sidebar-caption">{t("Investing workspace", "เริ่มต้นการลงทุน")}</span>
        <nav>
          {navigation.map((n) => (
            <Link key={n.to} to={n.to} className={`nav-item ${path === n.to ? "active" : ""}`}>
              <n.icon size={19} />
              <span>{t(n.en, n.th)}</span>
              {path === n.to && <span className="nav-dot" />}
            </Link>
          ))}
        </nav>
        <div className="sidebar-premium">
          <span className="premium-icon">
            <Sparkles size={20} />
          </span>
          <h3>{t("Premium research", "ข้อมูลเพิ่มเติม")}</h3>
          <p>
            {t("Plans and research tools", "ข้อมูลเชิงลึก เพื่อการตัดสินใจที่ดีกว่า")}
          </p>
          <Button asChild>
            <Link to="/pricing">
              {t("View Premium", "ดู Premium")}
              <ArrowLeftRight size={15} />
            </Link>
          </Button>
        </div>
        <div className="sidebar-bottom">
          <span className="brand-small">Move Fast. Stay Ahead.</span>
          <PanelLeftClose size={17} />
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="desktop-breadcrumb">
            {t("Your workspace", "พื้นที่การลงทุน")}
            <ChevronRight size={14} />
            <span>
              {t(
                navigation.find((n) => n.to === path)?.en || "Discover",
                navigation.find((n) => n.to === path)?.th || "สำรวจ",
              )}
            </span>
          </div>
          <Link to="/" className="mobile-brand">
            <img src={logo} width={1100} height={215} alt="KhitHoon" />
          </Link>
          <div className="topbar-actions">
            <Button asChild variant="ghost" className="search-shortcut">
              <Link to="/screener">
                <Search />
                <span>{t("Search stocks", "ค้นหาหุ้น")}</span>
              </Link>
            </Button>
            <GlassQuickToggle />
            <LanguagePicker compact />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              onClick={() =>
                import("sonner").then(({ toast }) =>
                  toast(t("You’re all caught up.", "ไม่มีการแจ้งเตือนใหม่")),
                )
              }
            >
              <Bell />
            </Button>
            <ProfileMenu />
          </div>
        </header>
        <main>{children}</main>
        <footer className="app-footer">
          <span>© 2026 KhitHoon</span>
          <span>
            {t(
              "Invest thoughtfully. All investing involves risk.",
              "ลงทุนอย่างรอบคอบ ทุกการลงทุนมีความเสี่ยง",
            )}
          </span>
          <span>{t("Made for Thai investors", "เพื่อผู้ลงทุนไทย")} ↗</span>
        </footer>
      </div>
      <nav className="bottom-nav" aria-label={t("Markets", "ตลาด")} style={{ '--dock-index': activeTab } as React.CSSProperties}>
        <span className="dock-lens" aria-hidden="true"/>
        {mainNavigation
          .map((n) => (
            <Link key={n.to} to={n.to} className={path === n.to ? "active" : ""} aria-current={path === n.to ? "page" : undefined}>
              <n.icon size={21} />
              <span>
                {t(n.en, n.th)}
              </span>
            </Link>
          ))}

      </nav>
    </div>
  );
}
