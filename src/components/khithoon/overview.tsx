import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Globe,
  ArrowLeftRight,
  SlidersHorizontal,
  ChevronRight,
  ShieldCheck,
  MoveUpRight,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useKhit } from "./provider";
import { SectionHeading, StockCard, Sparkline } from "./shared";
import { stocks, articles } from "@/lib/khithoon/data";
import bull from "@/assets/market-bull.jpg";
import { useMarket } from "@/lib/khithoon/market";
export function Overview() {
  const { t, user, orders } = useKhit();
  const market = useMarket();
  return (
    <div className="overview page-content">
      <div className="welcome-row">
        <div>
          <div className="eyebrow">{t("A WORLD OF OPPORTUNITY", "เปิดโลกแห่งโอกาส")}</div>
          <h1>{t("Your next move starts here.", "เริ่มต้นก้าวต่อไปของคุณ")}</h1>
          <p>
            {t(
              "A clearer view of the markets. A smarter way to invest.",
              "มองตลาดให้ชัดเจน ลงทุนอย่างชาญฉลาด",
            )}
          </p>
        </div>
        <span className="market-state">
          <span />
          {t("US MARKETS", "ตลาดสหรัฐฯ")}
          <span className="market-state-note">
            {market.status === "connected"
              ? t("Latest quotes", "ราคาล่าสุด")
              : t("Data pending", "รอข้อมูล")}
          </span>
        </span>
      </div>
      <div className="ai-overview-link"><div><Sparkles size={19} /><span><strong>AI Top Picks</strong><small>{t("US stocks & ETFs · Daily / Weekly / Monthly", "หุ้นและ ETF สหรัฐฯ · รายวัน / สัปดาห์ / เดือน")}</small></span></div><Button asChild variant="ghost"><Link to="/ai-top-picks">{t("View rankings", "ดูอันดับ")}<ArrowUpRight size={17} /></Link></Button></div>
      <section className="market-hero">
        <img
          src={bull}
          width={1536}
          height={768}
          alt="Ivory bull and rising lime line on a royal blue background"
        />
        <div className="hero-content">
          <span className="hero-eyebrow">
            <Globe size={14} />
            {t("THINK GLOBAL. INVEST SMARTER.", "มองไกล ลงทุนอย่างฉลาด")}
          </span>
          <h2>
            {t("Big opportunities.", "โอกาสที่ยิ่งใหญ่")}
            <br />
            {t("Your next chapter.", "บทใหม่ของคุณ")}
          </h2>
          <p>
            {t("Discover the world’s leading companies.", "ค้นพบบริษัทชั้นนำระดับโลก")}
            <br />
            {t("Build your future, one investment at a time.", "สร้างอนาคต ทีละการลงทุน")}
          </p>
          <Button asChild className="hero-button">
            <Link to="/screener">
              {t("Explore US stocks", "สำรวจหุ้นสหรัฐฯ")}
              <ArrowUpRight />
            </Link>
          </Button>
          <span className="hero-footnote">NYSE · NASDAQ · {t("Built for you", "เพื่อคุณ")}</span>
        </div>
      </section>
      <div className="market-grid">
        {[
          ["S&P 500", "SPX", "Large-cap US stocks"],
          ["Nasdaq Composite", "IXIC", "Technology & innovation"],
          ["Dow Jones", "DJI", "30 industry leaders"],
        ].map(([name, symbol, sub], i) => (
          <article className="market-card" key={name}>
            <div className="flex items-center justify-between">
              <span className="font-medium text-sm">{name}</span>
              <span className="market-symbol">
                {symbol}
                <ArrowUpRight size={13} />
              </span>
            </div>
            <div className="index-value">
              {market.quotes.find((q) => q.symbol === symbol)?.price.toLocaleString() || "—"}
              <span>
                {market.quotes.find((q) => q.symbol === symbol)?.datetime ||
                  t("Awaiting live feed", "รอข้อมูลสด")}
              </span>
            </div>
            <div className="market-card-bottom">
              <span>{sub}</span>
              <Sparkline variant={i + 1} />
            </div>
          </article>
        ))}
      </div>
      <div className="overview-columns">
        <div className="overview-primary">
          <SectionHeading
            title={t("On your radar", "หุ้นที่น่าจับตา")}
            sub={t(
              "A starting point for your next great investment.",
              "จุดเริ่มต้นเพื่อการลงทุนครั้งต่อไป",
            )}
          >
            <Button asChild variant="link">
              <Link to="/screener">
                {t("View all stocks", "ดูหุ้นทั้งหมด")}
                <ArrowRight />
              </Link>
            </Button>
          </SectionHeading>
          <div className="stock-grid">
            {stocks.slice(0, 3).map((s) => (
              <StockCard key={s.symbol} stock={s} />
            ))}
          </div>
          <p className="data-note">
            {t(
              "Illustrative trends only. Quotes and ratios require a connected market-data provider. Not investment advice.",
              "กราฟตัวอย่างเท่านั้น ราคาและอัตราส่วนต้องเชื่อมต่อข้อมูลตลาด ไม่ใช่คำแนะนำการลงทุน",
            )}
          </p>
          <SectionHeading title={t("Make your next move", "ก้าวต่อไปของคุณ")} />
          <div className="quick-grid">
            <Link to="/screener" className="quick-item">
              <span className="quick-icon">
                <SlidersHorizontal />
              </span>
              <div>
                <h3>{t("Find your fit", "ค้นหาหุ้นที่ใช่")}</h3>
                <p>{t("Screen stocks your way", "คัดกรองหุ้นในแบบคุณ")}</p>
              </div>
              <ChevronRight size={17} />
            </Link>
            <Link to="/brokers" className="quick-item">
              <span className="quick-icon lime">
                <ArrowLeftRight />
              </span>
              <div>
                <h3>{t("The right broker", "โบรกเกอร์ที่เหมาะกับคุณ")}</h3>
                <p>{t("Dime!, Webull & more", "Dime!, Webull และอีกมากมาย")}</p>
              </div>
              <ChevronRight size={17} />
            </Link>
          </div>
        </div>
        <aside className="overview-secondary">
          <section className="portfolio-preview">
            <div className="flex items-center justify-between">
              <span className="eyebrow">{t("YOUR PORTFOLIO", "พอร์ตของคุณ")}</span>
              <span className="paper-pill">{t("Paper", "จำลอง")}</span>
            </div>
            <h3>
              {user
                ? t("Keep your future moving.", "เดินหน้าสู่อนาคต")
                : t("A future worth building.", "สร้างอนาคตที่คุ้มค่า")}
            </h3>
            <p>
              {user
                ? `${orders.length} ${t("paper investments", "รายการลงทุนจำลอง")}`
                : t(
                    "Great journeys start with a single investment. Make yours today.",
                    "ทุกเส้นทางเริ่มด้วยการลงทุนครั้งแรก เริ่มต้นวันนี้",
                  )}
            </p>
            <div className="portfolio-illustration">
              <span />
              <span />
              <span />
              <MoveUpRight size={60} />
            </div>
            <Button asChild variant="outline">
              <Link to={user ? "/portfolio" : "/auth"}>
                {user
                  ? t("View portfolio", "ดูพอร์ต")
                  : t("Start your portfolio", "เริ่มสร้างพอร์ต")}
                <ArrowUpRight />
              </Link>
            </Button>
          </section>
          <div className="trust-note">
            <ShieldCheck size={21} />
            <span>
              {t("Your decisions. Your money.", "การตัดสินใจและเงินของคุณ")}
              <small>{t("Independent insights. No noise.", "ข้อมูลอิสระ ไม่มีสิ่งรบกวน")}</small>
            </span>
          </div>
        </aside>
      </div>
      <SectionHeading
        title={t(
          "A little knowledge. A lot of confidence.",
          "ความรู้เล็กน้อย ความมั่นใจที่ยิ่งใหญ่",
        )}
        sub={t(
          "Clear, practical guides for wherever you are in your journey.",
          "คู่มือที่ชัดเจนและใช้ได้จริงสำหรับทุกช่วงการลงทุน",
        )}
      >
        <Button asChild variant="link">
          <Link to="/learn">
            {t("Keep learning", "เรียนรู้เพิ่มเติม")}
            <ArrowRight />
          </Link>
        </Button>
      </SectionHeading>
      <div className="learn-grid">
        {articles.map((a) => (
          <Link to="/learn/$id" params={{ id: a.id }} className="article-card" key={a.id}>
            <div className={`article-art art-${a.art}`}>
              {a.art === "globe" ? (
                <Globe />
              ) : a.art === "steps" ? (
                <MoveUpRight />
              ) : (
                <ShieldCheck />
              )}
              <span className="art-tag">K / KNOWLEDGE</span>
            </div>
            <div className="article-info">
              <span className="eyebrow">{a.category}</span>
              <h3>{t(a.title, a.thai)}</h3>
              <div>
                <span>
                  {a.minutes} {t("min read", "นาที")}
                </span>
                <ArrowUpRight size={18} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
