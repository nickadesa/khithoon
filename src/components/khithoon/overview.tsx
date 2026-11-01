import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ArrowRight, ArrowLeftRight, ChevronRight, BookOpen, SlidersHorizontal, ListOrdered } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useKhit } from "./provider";
import { SectionHeading, StockCard } from "./shared";
import { stocks, articles } from "@/lib/khithoon/data";
import { useMarket } from "@/lib/khithoon/market";

export function Overview() {
  const { t, user, orders } = useKhit();
  const market = useMarket();
  // Purchase capital only: do not imply a current valuation or invent P&L.
  const usdCapital = orders.filter(o => o.currency === "USD").reduce((sum, o) => sum + o.quantity * o.price, 0);
  const thbCapital = orders.filter(o => o.currency === "THB").reduce((sum, o) => sum + o.quantity * o.price, 0);
  return (
    <div className="overview page-content">
      <header className="overview-header">
        <div><span className="eyebrow">KhitHoon</span><h1>{t("Investment overview", "ภาพรวมการลงทุน")}</h1><p>{t("US markets, your watchlist and paper investments", "ตลาดสหรัฐฯ รายการเฝ้าดู และการลงทุนจำลอง")}</p></div>
        <span className="overview-status">{market.status === "connected" ? t("Latest available quotes", "ราคาล่าสุดที่มีข้อมูล") : t("Market data unavailable", "ยังไม่มีข้อมูลตลาด")}</span>
      </header>
      <section className="balance-overview" aria-label={t("Paper invested capital", "เงินลงทุนจำลอง")}>
        <div className="balance-heading"><span>{t("Paper invested capital", "เงินลงทุนจำลอง")}</span><span className="paper-pill">{t("Paper account", "บัญชีจำลอง")}</span></div>
        <h2>${usdCapital.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</h2>
        <p>฿{thbCapital.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})} · {t("Thai paper investments", "เงินลงทุนจำลองหุ้นไทย")}</p>
        <div className="balance-meta"><span className="balance-count">{orders.length} {t("paper orders", "รายการจำลอง")}</span><span>{t("At simulated purchase prices · not current portfolio value", "ตามราคาซื้อจำลอง · ไม่ใช่มูลค่าพอร์ตปัจจุบัน")}</span></div>
        <div className="balance-actions"><Button asChild><Link to={user ? "/portfolio" : "/auth"}>{user ? t("View portfolio", "ดูพอร์ต") : t("Sign in", "เข้าสู่ระบบ")}<ArrowUpRight /></Link></Button><Button asChild variant="outline" className="balance-secondary"><Link to="/screener">{t("Explore stocks", "สำรวจหุ้น")}<ArrowRight /></Link></Button></div>
      </section>
      <div className="market-grid">
        {[["S&P 500", "SPX"], ["Nasdaq", "IXIC"], ["Dow Jones", "DJI"]].map(([name, symbol]) => {
          const quote = market.quotes.find(q => q.symbol === symbol);
          return <article className="market-card" key={symbol}><span className="font-medium text-sm">{name}</span><div className="index-value">{quote?.price.toLocaleString(undefined, {maximumFractionDigits:2}) ?? "—"}<span>{quote ? quote.datetime : t("No quote available", "ยังไม่มีราคา")}</span></div></article>;
        })}
      </div>
      <div className="ai-overview-link"><div><ListOrdered size={20}/><span><strong>{t("AI stock rankings", "อันดับหุ้น AI")}</strong><small>{t("Dated research · Daily, weekly and monthly", "บทวิเคราะห์ระบุวันที่ · รายวัน สัปดาห์ และเดือน")}</small></span></div><Button asChild variant="link"><Link to="/ai-top-picks">{t("View rankings", "ดูอันดับ")}<ArrowUpRight /></Link></Button></div>
      <div className="overview-columns">
        <section className="overview-primary">
          <SectionHeading title={t("Stocks to research", "หุ้นสำหรับศึกษา")}><Button asChild variant="link"><Link to="/screener">{t("All stocks", "หุ้นทั้งหมด")}<ArrowRight /></Link></Button></SectionHeading>
          <div className="stock-grid">{stocks.slice(0,4).map(stock => <StockCard key={stock.symbol} stock={stock}/>)}</div>
          <p className="data-note">{t("Illustrative trends, not price history. Quotes appear when available. Not investment advice.", "กราฟเป็นตัวอย่าง ไม่ใช่ประวัติราคา แสดงราคาเมื่อมีข้อมูล ไม่ใช่คำแนะนำการลงทุน")}</p>
        </section>
        <aside className="overview-secondary">
          <SectionHeading title={t("Broker comparison", "เปรียบเทียบโบรกเกอร์")}/>
          <article className="broker-mini"><h3>Dime! / Webull</h3><p>{t("US-stock brokers serving Thai investors", "โบรกเกอร์หุ้นสหรัฐฯ สำหรับนักลงทุนไทย")}</p><dl><div><dt>{t("Fractional shares", "ซื้อเศษหุ้น")}</dt><dd>{t("Both brokers", "ทั้งสองราย")}</dd></div><div><dt>{t("Regular investing", "ลงทุนสม่ำเสมอ")}</dt><dd>DCA</dd></div><div><dt>{t("Fees and minimums", "ค่าธรรมเนียมและขั้นต่ำ")}</dt><dd>{t("Check current terms", "ตรวจสอบเงื่อนไขล่าสุด")}</dd></div></dl><Button asChild variant="outline"><Link to="/brokers">{t("Compare details", "เปรียบเทียบรายละเอียด")}<ArrowLeftRight /></Link></Button></article>
        </aside>
      </div>
      <SectionHeading title={t("Investment tools", "เครื่องมือการลงทุน")}/>
      <div className="inset-list"><Link to="/screener"><span className="quick-icon"><SlidersHorizontal/></span><span><strong>{t("Stock screener", "ค้นหาหุ้น")}</strong><small>{t("Valuation, dividends and technical criteria", "มูลค่า เงินปันผล และเกณฑ์ทางเทคนิค")}</small></span><ChevronRight size={18}/></Link><Link to="/brokers"><span className="quick-icon"><ArrowLeftRight/></span><span><strong>{t("Compare brokers", "เปรียบเทียบโบรกเกอร์")}</strong><small>Dime! / Webull</small></span><ChevronRight size={18}/></Link></div>
      <div className="mt-8"><SectionHeading title={t("Investing guides", "คู่มือการลงทุน")}><Button asChild variant="link"><Link to="/learn">{t("All guides", "คู่มือทั้งหมด")}<ArrowRight/></Link></Button></SectionHeading></div>
      <div className="learn-grid">{articles.map(a => <Link to="/learn/$id" params={{id:a.id}} className="article-card" key={a.id}><div className="article-art"><BookOpen/><span className="art-tag">K / Learn</span></div><div className="article-info"><span className="eyebrow">{a.category}</span><h3>{t(a.title,a.thai)}</h3><div><span>{a.minutes} {t("min read", "นาที")}</span><ArrowUpRight size={18}/></div></div></Link>)}</div>
    </div>
  );
}
