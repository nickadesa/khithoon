import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, ArrowUpRight } from "lucide-react";
import { useKhit } from "./provider";
import { stocks, articles } from "@/lib/khithoon/data";
import { useMarket } from "@/lib/khithoon/market";
import { StockBadge } from "./stock-badge";
import { Button } from "@/components/ui/button";
import { MacroPoll } from "./macro-poll";
import { ResearchHub } from './research-hub';

// Market proxies for the economy: ETFs and FX that track rates, commodities and the dollar.
const pulse = [
  { symbol: "SPY", en: "S&P 500", th: "S&P 500", group: "equity" },
  { symbol: "QQQ", en: "Nasdaq 100", th: "Nasdaq 100", group: "equity" },
  { symbol: "DIA", en: "Dow Jones", th: "ดาวโจนส์", group: "equity" },
  { symbol: "TLT", en: "US long bonds", th: "พันธบัตรสหรัฐฯ ระยะยาว", group: "rates" },
  { symbol: "UUP", en: "US dollar", th: "ดอลลาร์สหรัฐฯ", group: "rates" },
  { symbol: "USD/THB", en: "USD / THB", th: "ดอลลาร์ / บาท", group: "rates" },
  { symbol: "GLD", en: "Gold", th: "ทองคำ", group: "commodity" },
  { symbol: "USO", en: "Crude oil", th: "น้ำมันดิบ", group: "commodity" },
] as const;

const tabs = [
  { id: "equity", en: "Stocks", th: "หุ้น" },
  { id: "rates", en: "Rates & FX", th: "ดอกเบี้ยและค่าเงิน" },
  { id: "commodity", en: "Commodities", th: "สินค้าโภคภัณฑ์" },
] as const;

const drivers = [
  { en: "Interest rates", th: "อัตราดอกเบี้ย", noteEn: "Fed policy moves bond yields and growth-stock valuations.", noteTh: "นโยบาย Fed กระทบผลตอบแทนพันธบัตรและมูลค่าหุ้นเติบโต", proxy: "TLT" },
  { en: "Inflation", th: "เงินเฟ้อ", noteEn: "CPI shapes rate expectations and consumer spending.", noteTh: "ตัวเลข CPI กำหนดทิศทางดอกเบี้ยและการใช้จ่าย", proxy: "GLD" },
  { en: "Energy", th: "พลังงาน", noteEn: "Oil prices feed into costs for airlines, retail and transport.", noteTh: "ราคาน้ำมันส่งผลต่อต้นทุนสายการบิน ค้าปลีก และขนส่ง", proxy: "USO" },
  { en: "Baht strength", th: "ค่าเงินบาท", noteEn: "A stronger baht lowers the cost of buying US shares.", noteTh: "บาทแข็งทำให้ซื้อหุ้นสหรัฐฯ ได้ถูกลง", proxy: "USD/THB" },
] as const;

function fmt(n: number) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 });
}

export function Overview() {
  const { t, locale } = useKhit();
  const market = useMarket();
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("equity");
  const q = (s: string) => market.quotes.find((x) => x.symbol === s);
  const lead = q("SPY");
  const today = new Date().toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="hub page-content">
      <header className="hub-head rise">
        <span className="hub-date">{today}</span>
        <h1>{t("Today in markets", "ตลาดวันนี้")}</h1>
      </header>

      <section className="hub-hero rise" style={{ animationDelay: "60ms" }}>
        <span className="hub-hero-label">S&P 500 · SPY</span>
        <div className="hub-hero-value">{lead ? fmt(lead.price) : "—"}</div>
        <span className={`hub-chip ${lead ? (lead.change >= 0 ? "up" : "down") : ""}`}>
          {lead ? `${lead.change > 0 ? "+" : ""}${lead.change.toFixed(2)}%` : t("Quote unavailable", "ยังไม่มีราคา")}
        </span>
        <p>{lead?.datetime ? `${t("Latest available", "ข้อมูลล่าสุด")} · ${lead.datetime}` : t("Prices appear when the data provider responds.", "ราคาจะแสดงเมื่อผู้ให้บริการข้อมูลตอบกลับ")}</p>
      </section>

      <section className="rise" style={{ animationDelay: "120ms" }}>
        <div className="hub-tabs" role="tablist">
          {tabs.map((x) => (
            <Button variant="ghost" key={x.id} role="tab" aria-selected={tab === x.id} className={tab === x.id ? "on" : ""} onClick={() => setTab(x.id)}>
              {t(x.en, x.th)}
            </Button>
          ))}
        </div>
        <div className="hub-list" key={tab}>
          {pulse.filter((p) => p.group === tab).map((p, i) => {
            const v = q(p.symbol);
            return (
              <div className="hub-row fade-row" style={{ animationDelay: `${i * 50}ms` }} key={p.symbol}>
                <StockBadge symbol={p.symbol} name={t(p.en, p.th)} />
                <span className="hub-name"><strong>{t(p.en, p.th)}</strong><small>{p.symbol}</small></span>
                <span className="hub-num"><strong>{v ? fmt(v.price) : "—"}</strong><small className={v ? (v.change >= 0 ? "up" : "down") : ""}>{v ? `${v.change > 0 ? "+" : ""}${v.change.toFixed(2)}%` : t("No data", "ไม่มีข้อมูล")}</small></span>
              </div>
            );
          })}
        </div>
      </section>

      <ResearchHub />
      <MacroPoll />
      <section className="rise" style={{ animationDelay: "180ms" }}>
        <div className="hub-section"><h2>{t("What moves markets", "ปัจจัยที่ขับเคลื่อนตลาด")}</h2></div>
        <div className="hub-rail">
          {drivers.map((d) => {
            const v = q(d.proxy);
            return (
              <article className="hub-tile" key={d.en}>
                <span className="hub-tile-k">{t(d.en, d.th)}</span>
                <p>{t(d.noteEn, d.noteTh)}</p>
                <span className="hub-tile-v">{d.proxy} {v ? <b className={v.change >= 0 ? "up" : "down"}>{`${v.change > 0 ? "+" : ""}${v.change.toFixed(2)}%`}</b> : "—"}</span>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rise" style={{ animationDelay: "240ms" }}>
        <div className="hub-section"><h2>{t("Companies to follow", "บริษัทที่น่าติดตาม")}</h2><Link to="/screener">{t("See all", "ดูทั้งหมด")}<ChevronRight size={16} /></Link></div>
        <div className="hub-circles">
          {stocks.filter((s) => s.market === "US").slice(0, 8).map((s) => (
            <Link key={s.symbol} to="/stocks/$symbol" params={{ symbol: s.symbol }} className="hub-circle">
              <StockBadge symbol={s.symbol} name={s.name} />
              <small>{s.symbol}</small>
            </Link>
          ))}
        </div>
      </section>

      <Link to="/ai-top-picks" className="hub-cta rise" style={{ animationDelay: "300ms" }}>
        <span><strong>{t("AI stock rankings", "อันดับหุ้นโดย AI")}</strong><small>{t("Dated daily, weekly and monthly research", "บทวิเคราะห์รายวัน สัปดาห์ และเดือน")}</small></span>
        <ArrowUpRight size={18} />
      </Link>

      <section className="rise" style={{ animationDelay: "360ms" }}>
        <div className="hub-section"><h2>{t("Read the economy", "อ่านเศรษฐกิจ")}</h2><Link to="/learn">{t("All guides", "ทั้งหมด")}<ChevronRight size={16} /></Link></div>
        <div className="hub-list">
          {articles.slice(0, 3).map((a, i) => (
            <Link to="/learn/$id" params={{ id: a.id }} className="hub-row" key={a.id}>
              <span className="hub-rank">{i + 1}</span>
              <span className="hub-name"><strong>{t(a.title, a.thai)}</strong><small>{t(a.category,a.category)} · {a.minutes} {t("min", "นาที")}</small></span>
              <ChevronRight size={16} className="hub-chev" />
            </Link>
          ))}
        </div>
      </section>

      <p className="data-note">{t("ETF and FX quotes are used as market proxies for the economy. Not investment advice.", "ใช้ราคา ETF และค่าเงินเป็นตัวแทนสะท้อนภาวะเศรษฐกิจ ไม่ใช่คำแนะนำการลงทุน")}</p>
    </div>
  );
}
