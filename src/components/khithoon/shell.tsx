import { Link, useLocation } from "@tanstack/react-router";
import {
  Home,
  SlidersHorizontal,
  ArrowLeftRight,
  BookOpen,
  BriefcaseBusiness,
  Wallet,
  ChevronRight,
  Sparkles,
  Search,
  Bell,
  Globe,
  PanelLeftClose,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useKhit } from "./provider";
import logo from "@/assets/khithoon-logo.png";
const navigation = [
  { to: "/", en: "Overview", th: "ภาพรวม", icon: Home },
  { to: "/screener", en: "Stock screener", th: "ค้นหาหุ้น", icon: SlidersHorizontal },
  { to: "/brokers", en: "Compare brokers", th: "เปรียบเทียบโบรกเกอร์", icon: ArrowLeftRight },
  { to: "/learn", en: "Learn to invest", th: "เรียนรู้การลงทุน", icon: BookOpen },
  { to: "/portfolio", en: "My portfolio", th: "พอร์ตของฉัน", icon: BriefcaseBusiness },
  { to: "/wallet", en: "Wallet & account", th: "กระเป๋าเงิน", icon: Wallet },
] as const;
export function AppShell({ children }: { children: React.ReactNode }) {
  const { t, lang, setLang, user } = useKhit();
  const path = useLocation().pathname;
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand">
          <img src={logo} width={1100} height={215} alt="KhitHoon" />
        </Link>
        <span className="sidebar-caption">{t("YOUR INVESTING EDGE", "เริ่มต้นการลงทุน")}</span>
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
          <h3>{t("A little more edge.", "ก้าวนำอีกขั้น")}</h3>
          <p>
            {t("Bigger insights. Better decisions.", "ข้อมูลเชิงลึก เพื่อการตัดสินใจที่ดีกว่า")}
          </p>
          <Button asChild>
            <Link to="/pricing">
              {t("Explore Premium", "ดู Premium")}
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
            <Button
              variant="ghost"
              className="language-button"
              onClick={() => setLang(lang === "en" ? "th" : "en")}
              aria-label="Switch language"
            >
              <Globe />
              <span>{lang === "en" ? "EN" : "TH"}</span>
            </Button>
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
            <Link to="/auth" className="user-avatar" aria-label="Account">
              {user ? user.email?.slice(0, 1).toUpperCase() : "K"}
            </Link>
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
      <nav className="bottom-nav">
        {navigation
          .filter((n) => n.to !== "/brokers")
          .map((n) => (
            <Link key={n.to} to={n.to} className={path === n.to ? "active" : ""}>
              <n.icon size={21} />
              <span>
                {t(
                  n.en === "Stock screener"
                    ? "Discover"
                    : n.en === "Wallet & account"
                      ? "Wallet"
                      : n.en === "Learn to invest"
                        ? "Learn"
                        : n.en === "My portfolio"
                          ? "Portfolio"
                          : n.en,
                  n.th,
                )}
              </span>
            </Link>
          ))}
      </nav>
    </div>
  );
}
