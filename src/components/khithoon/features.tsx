import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { searchUsSymbols, getLiveQuote, type LiveQuote } from "@/lib/khithoon/search.functions";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Search,
  SlidersHorizontal,
  ArrowUpRight,
  Check,
  Lock,
  Star,
  Plus,
  BookOpen,
  Globe,
  ShieldCheck,
  Building2,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useKhit } from "./provider";
import { PageHeading, StockCard, SectionHeading } from "./shared";
import { LearnHub } from "./learn-hub";
import { researchUniverse } from "@/lib/khithoon/universe";
import { getCompanyResearch } from "@/lib/khithoon/research.functions";
import { StockBadge } from "./stock-badge";
import { stocks, articles, filterStocks, type Stock } from "@/lib/khithoon/data";
import { toast } from "sonner";
import { useMarket } from "@/lib/khithoon/market";
import { advancedFilter, defaultAdvanced, activeCount, metrics, type Advanced } from "@/lib/khithoon/screener";
import { AdvancedFilters, PresetChips, ActiveChips, ResultsToolbar, Results } from "./screener-advanced";
export function Screener({
  filters,
}: {
  filters: { market: string; q: string; sector: string; pe: number; yield: number };
}) {
  const { t } = useKhit();
  const navigate = useNavigate({ from: "/screener" });
  const update = (patch: Partial<typeof filters>) =>
    void navigate({ search: (prev) => ({ ...prev, ...patch }) });
  const [adv, setAdv] = useState<Advanced>(defaultAdvanced);
  const [view, setView] = useState("card");
  const [panel, setPanel] = useState(false);
  const [expandedUniverse,setExpandedUniverse]=useState(false);
  const patchAdv = (p: Partial<Advanced>) => setAdv((a) => ({ ...a, ...p }));
  const results = advancedFilter(
    filterStocks(stocks, filters.market, filters.q, filters.sector, filters.pe, filters.yield),
    adv,
  );
  const basicCount =
    (filters.sector !== "All sectors" ? 1 : 0) + (filters.pe < 100 ? 1 : 0) + (filters.yield > 0 ? 1 : 0);
  const count = activeCount(adv) + basicCount;
  const [debounced, setDebounced] = useState(filters.q);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(filters.q.trim()), 350);
    return () => clearTimeout(id);
  }, [filters.q]);
  const searchFn = useServerFn(searchUsSymbols);
  const live = useQuery({
    queryKey: ["us-symbol-search", debounced.toUpperCase()],
    queryFn: () => searchFn({ data: { q: debounced } }),
    enabled: filters.market === "US" && debounced.length >= 1,
    staleTime: 3600_000,
  });
  const localSymbols = new Set(results.map((s) => s.symbol));
  const liveHits = (live.data?.hits ?? []).filter((h) => !localSymbols.has(h.symbol));
  const reset = () => {
    update({ q: "", sector: "All sectors", pe: 100, yield: 0 });
    setAdv(defaultAdvanced);
  };
  const filterBody = (
    <>
      <label>
        {t("Sector", "กลุ่มอุตสาหกรรม")}
        <select value={filters.sector} onChange={(e) => update({ sector: e.target.value })}>
          {["All sectors", "Technology", "Communication", "Consumer", "Financials", "Energy", "Healthcare", "Defense", "Industrials", "ETFs"].map(
            (s) => (
              <option key={s} value={s}>{t(s,s)}</option>
            ),
          )}
        </select>
      </label>
      <label>
        P/E {t("maximum", "สูงสุด")}
        <input
          type="number"
          min="0"
          aria-label="Maximum P/E"
          value={filters.pe}
          onChange={(e) => update({ pe: Number(e.target.value) })}
        />
      </label>
      <label>
        {t("Dividend yield minimum (%)", "ผลตอบแทนเงินปันผลขั้นต่ำ (%)")}
        <input
          type="number"
          min="0"
          step="0.1"
          value={filters.yield}
          onChange={(e) => update({ yield: Number(e.target.value) })}
        />
      </label>
      <AdvancedFilters a={adv} set={patchAdv} />
      <p className="data-note">
        {t("Ratios are illustrative, not current market values.", "อัตราส่วนเป็นตัวอย่าง ไม่ใช่ข้อมูลปัจจุบัน")}
      </p>
      <Link to="/pricing" className="premium-filter">
        <Lock size={17} />
        {t("Saved screens & alerts", "บันทึกการค้นหาและแจ้งเตือน")}
        <span>Premium</span>
      </Link>
    </>
  );
  return (
    <div className="page-content">
      <div className="screener-top">
        <div>
          <span className="eyebrow">NYSE · NASDAQ · SET</span>
          <h1>{t("Stock screener", "ค้นหาหุ้น")}</h1>
        </div>
        <div className="segment">
          <Button variant={filters.market === "US" ? "default" : "ghost"} onClick={() => update({ market: "US" })}>
            <Globe size={16}/>{t("US", "สหรัฐฯ")}
          </Button>
          <Button variant={filters.market === "TH" ? "default" : "ghost"} onClick={() => update({ market: "TH" })}>
            <Globe size={16}/>{t("Thai", "ไทย")}
          </Button>
        </div>
      </div>
      <div className="screener-searchrow">
        <div className="search-field">
          <Search size={18} />
          <input
            aria-label="Search stocks"
            placeholder={
              filters.market === "US"
                ? t("Search any US stock or ETF", "ค้นหาหุ้น/ETF สหรัฐฯ ได้ทุกตัว")
                : t("Search company or ticker", "ค้นหาบริษัทหรือชื่อหุ้น")
            }
            value={filters.q}
            onChange={(e) => update({ q: e.target.value })}
          />
        </div>
        <Button variant={count ? "default" : "outline"} className="filter-trigger" onClick={() => setPanel(true)}>
          <SlidersHorizontal />
          {t("Filters", "ตัวกรอง")}
          {count > 0 && <span className="filter-count">{count}</span>}
        </Button>
      </div>
      <PresetChips a={adv} set={setAdv} />
      <ActiveChips a={adv} set={patchAdv} />
      <div className="screener-results">{filters.market==='US'&&<section className="universe-section"><div className="hub-section"><h2>{t('US research universe','หุ้นสหรัฐฯ สำหรับศึกษา')} <span className="text-muted-foreground">{researchUniverse.length}</span></h2><Button variant="ghost" onClick={()=>setExpandedUniverse(!expandedUniverse)}>{expandedUniverse?t('Show less','ย่อรายการ'):t('Show all','แสดงทั้งหมด')}</Button></div><div className="universe-list">{researchUniverse.filter(r=>`${r.symbol} ${r.name}`.toLowerCase().includes(filters.q.toLowerCase())&&(filters.sector==='All sectors'||r.sector===filters.sector)).slice(0,expandedUniverse?researchUniverse.length:8).map(r=><Link key={r.symbol} to="/stocks/$symbol" params={{symbol:r.symbol}}><StockBadge symbol={r.symbol} name={r.name}/><span><strong>{r.symbol}</strong><small>{r.name}</small></span><span className="text-muted-foreground text-xs">{t(r.sector,r.sector)}</span></Link>)}</div><p className="data-note">{t('Reference catalog. Numerical filters apply only to the verified or labeled sample metrics below.','รายชื่ออ้างอิง ตัวกรองตัวเลขใช้เฉพาะข้อมูลที่ยืนยันหรือค่าตัวอย่างด้านล่าง')}</p></section>}
        {filters.market === "US" && debounced.length >= 1 && (
          <section className="live-search">
            <div className="live-search-head">
              <h3>{t("All US stocks & ETFs", "หุ้นและ ETF สหรัฐฯ ทั้งหมด")}</h3>
              <span>
                {live.isFetching
                  ? t("Searching…", "กำลังค้นหา…")
                  : live.data?.status === "connected"
                    ? `${liveHits.length} ${t("more results", "ผลลัพธ์เพิ่มเติม")}`
                    : t("Search unavailable", "ค้นหาไม่ได้ในขณะนี้")}
              </span>
            </div>
            {liveHits.map((h) => (
              <Link key={h.symbol} to="/stocks/$symbol" params={{ symbol: h.symbol }} className="live-hit">
                <StockBadge symbol={h.symbol} name={h.name} />
                <span className="live-name">
                  <strong>{h.symbol}</strong>
                  <small>{h.name}</small>
                </span>
                <span className="live-tag">{h.type === "ETF" ? "ETF" : h.exchange}</span>
              </Link>
            ))}
          </section>
        )}
        <SectionHeading
          title={`${results.length} ${t("screened companies", "หุ้นที่ผ่านตัวกรอง")}`}
          sub={t("Research candidates, not buy recommendations.", "หุ้นเพื่อศึกษาข้อมูล ไม่ใช่คำแนะนำซื้อ")}
        />
        <ResultsToolbar a={adv} set={patchAdv} view={view} setView={setView} />
        <Results list={results} view={view} />
        {!results.length && (
          <div className="empty-state">
            <Search />
            <h3>{t("No matching companies", "ไม่พบบริษัทที่ตรงกัน")}</h3>
            <p>{t("Try another search or reset your filters.", "ลองค้นหาใหม่หรือล้างตัวกรอง")}</p>
          </div>
        )}
      </div>
      <Sheet open={panel} onOpenChange={setPanel}>
        <SheetContent side="right" className="filter-sheet">
          <SheetHeader>
            <SheetTitle>{t("Filters", "ตัวกรอง")}</SheetTitle>
            <SheetDescription>
              {t("Narrow the list with 25+ screening criteria.", "กรองหุ้นด้วยเกณฑ์มากกว่า 25 ข้อ")}
            </SheetDescription>
          </SheetHeader>
          <div className="filter-panel filter-sheet-body">{filterBody}</div>
          <div className="filter-sheet-actions">
            <Button variant="ghost" onClick={reset}>
              {t("Reset", "ล้างทั้งหมด")}
            </Button>
            <Button onClick={() => setPanel(false)}>
              {t("Show", "แสดง")} {results.length} {t("results", "รายการ")}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
function MetricGroups({ s, live }: { s: Stock | undefined; live: LiveQuote | null }) {
  const { t } = useKhit();
  const x = s ? metrics[s.symbol] : undefined;
  const d = (v: number | undefined, suffix = "") => (v === undefined ? "—" : `${v}${suffix}`);
  const pct = (v: number | undefined) => (v === undefined ? "—" : `${v > 0 ? "+" : ""}${v}%`);
  const yesNo = (v: boolean | undefined) =>
    v === undefined ? "—" : v ? t("Above", "อยู่เหนือ") : t("Below", "อยู่ใต้");
  const offHigh = live && live.high52 ? +((live.price / live.high52 - 1) * 100).toFixed(1) : x?.offHigh;
  const volRatio = live && live.avgVolume ? +(live.volume / live.avgVolume).toFixed(2) : x?.volRatio;
  const groups: { title: string; items: [string, string][] }[] = [
    {
      title: t("Market & size", "ตลาดและขนาด"),
      items: [
        [t("Exchange", "ตลาด"), s?.exchange ?? live?.exchange ?? "—"],
        [t("Sector", "กลุ่ม"), s?.sector ?? "—"],
        [t("Market cap", "มูลค่าตลาด"), s ? `$${s.cap}B` : "—"],
        [t("Fractional shares", "ซื้อเศษหุ้น"), x ? (x.fractional ? t("Yes", "ได้") : t("No", "ไม่ได้")) : "—"],
      ],
    },
    {
      title: t("Valuation", "การประเมินมูลค่า"),
      items: [
        ["P/E", d(s?.pe)],
        ["Forward P/E", d(x?.fpe)],
        ["PEG", d(x?.peg)],
        ["P/B", d(x?.pb)],
        ["P/S", d(x?.ps)],
        ["EV/EBITDA", d(x?.evEbitda)],
      ],
    },
    {
      title: t("Dividends", "เงินปันผล"),
      items: [
        [t("Dividend yield", "อัตราปันผล"), d(s?.yield, "%")],
        [t("Payout ratio", "อัตราจ่ายปันผล"), d(x?.payout, "%")],
      ],
    },
    {
      title: t("Profitability & health", "กำไรและสุขภาพการเงิน"),
      items: [
        ["ROE", d(x?.roe, "%")],
        [t("Net margin", "อัตรากำไรสุทธิ"), d(x?.margin, "%")],
        [t("Revenue growth", "รายได้เติบโต"), pct(x?.revGrowth)],
        ["Debt/Equity", d(x?.de)],
      ],
    },
    {
      title: t("Technical & momentum", "เทคนิคและโมเมนตัม"),
      items: [
        ["RSI (14)", d(s?.rsi)],
        ["Beta", d(x?.beta)],
        [t("From 52W high", "ห่างจุดสูงสุด 52W"), d(offHigh, "%")],
        ["SMA 50", yesNo(x?.sma50)],
        ["SMA 200", yesNo(x?.sma200)],
        [t("Relative volume", "วอลุ่มเทียบเฉลี่ย"), d(volRatio, "×")],
        ["1D", pct(live ? +live.change.toFixed(2) : x?.chg1d)],
        ["1M", pct(x?.chg1m)],
        ["YTD", pct(x?.ytd)],
      ],
    },
  ];
  return (
    <div className="metric-groups">
      {groups.map((g) => (
        <div className="metric-group" key={g.title}>
          <h4>{g.title}</h4>
          <div className="ratio-grid">
            {g.items.map(([l, v]) => (
              <div key={l}>
                <span>{l}</span>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
export function StockDetail({ symbol }: { symbol: string }) {
  const { t, toggleWatch, watchlist } = useKhit();
  const market = useMarket();
  const sym = symbol.toUpperCase();
  const s = stocks.find((s) => s.symbol === sym);
  const quoteFn = useServerFn(getLiveQuote);
  const liveQ = useQuery({
    queryKey: ["live-quote", sym],
    queryFn: () => quoteFn({ data: { symbol: sym } }),
    enabled: !s || s.market === "US",
    staleTime: 60_000,
    retry: 0,
  });
  const live = liveQ.data?.quote ?? null;
  const cached = market.quotes.find((q) => q.symbol === (s?.market === "TH" ? `${sym}:SET` : sym));
  const price = live?.price ?? cached?.price;
  const change = live?.change ?? cached?.change;
  const when = live?.datetime ?? cached?.datetime;
  const isUS = s ? s.market === "US" : true;
  const name = s?.name ?? live?.name ?? researchUniverse.find(r=>r.symbol===sym)?.name ?? sym;
  const profileFn=useServerFn(getCompanyResearch);
  const profile=useQuery({queryKey:['company-research',sym],queryFn:()=>profileFn({data:{symbol:sym}}),enabled:isUS,staleTime:3600000,retry:false});
  const ref=researchUniverse.find(r=>r.symbol===sym);
  const [showAllMetrics,setShowAllMetrics]=useState(false);
  if (!s && liveQ.isLoading)
    return <div className="page-content empty-state">{t("Loading…", "กำลังโหลด…")}</div>;
  if (!s && !live && !ref)
    return (
      <div className="page-content empty-state">
        <h1>{t("Stock not found", "ไม่พบหุ้นนี้")}</h1>
        <Button asChild>
          <Link to="/screener">{t("Find stocks", "ค้นหาหุ้น")}</Link>
        </Button>
      </div>
    );
  return (
    <div className="page-content">
      <Link to="/screener" className="back-link">
        ← {t("All stocks", "หุ้นทั้งหมด")}
      </Link>
      <div className="detail-identity">
      <StockBadge symbol={sym} name={name} />
      <PageHeading
        eyebrow={`${s?.exchange ?? live?.exchange ?? ""}${s ? ` · ${s.sector}` : ""}`}
        title={`${name} / ${sym}`}
        description={t("Know the company behind your investment.", "รู้จักบริษัทเบื้องหลังการลงทุนของคุณ")}
      >
        <Button variant="outline" onClick={() => void toggleWatch(sym)}>
          <Star />
          {watchlist.includes(sym) ? t("Watching", "ติดตามแล้ว") : t("Add to watchlist", "เพิ่มรายการเฝ้าดู")}
        </Button>
      </PageHeading>
      </div>
      <div className="detail-columns">
        <section>
          <div className="price-heading">
            <h2>
              {price !== undefined ? price.toFixed(2) : "—"} <small>{isUS ? "USD" : "THB"}</small>
            </h2>
            <span className="quote-pending">
              {price !== undefined
                ? `${when} · ${change !== undefined ? `${change > 0 ? "+" : ""}${change.toFixed(2)}%` : ""}`
                : t("Live provider not connected", "ยังไม่เชื่อมต่อข้อมูลสด")}
            </span>
          </div>
          {live && (
            <div className="quote-strip">
              {[
                [t("Open", "เปิด"), live.open],
                [t("High", "สูงสุด"), live.high],
                [t("Low", "ต่ำสุด"), live.low],
                [t("Prev close", "ปิดก่อนหน้า"), live.prevClose],
                ["52W", `${live.low52.toFixed(2)} – ${live.high52.toFixed(2)}`],
                [t("Volume", "ปริมาณ"), live.volume.toLocaleString()],
              ].map(([l, v]) => (
                <div key={String(l)}>
                  <span>{l}</span>
                  <strong>{typeof v === "number" ? v.toFixed(2) : v}</strong>
                </div>
              ))}
            </div>
          )}
          <div className="detail-status"><span><Clock size={14}/>{live?.marketOpen===true?t('Market open','ตลาดเปิด'):live?.marketOpen===false?t('Closed','ตลาดปิด'):t('Session unconfirmed','ยังไม่ยืนยันสถานะตลาด')}</span><span><ShieldCheck size={14}/>{t('Risk not assessed','ยังไม่ประเมินความเสี่ยง')}</span></div>
          <div className="detail-metric-grid">{[
            [t('Market cap','มูลค่าตลาด'),profile.data?.cap ? `$${(profile.data.cap/1e9).toFixed(2)}B`:'—'],
            ['P/E',profile.data?.pe?.toFixed(2)??'—'],
            [t('Dividend yield','อัตราปันผล'),profile.data?.dividend!==null&&profile.data?.dividend!==undefined?`${profile.data.dividend.toFixed(2)}%`:'—'],
            [t('Revenue','รายได้'),profile.data?.revenue?`$${(profile.data.revenue/1e9).toFixed(2)}B`:'—'],
          ].map(([label,value])=><article key={label}><span>{label}</span><strong>{value}</strong><small>{t('Verified provider data only','แสดงเฉพาะข้อมูลจากผู้ให้บริการ')}</small></article>)}</div>
          <section className="holders-section"><h3><Building2 size={18}/>{t('Institutional ownership','ผู้ถือหุ้นสถาบัน')}</h3>{profile.data?.holders.length?<><p>{t('Reported holdings, not a current endorsement.','การถือครองที่รายงาน ไม่ใช่การรับรองในปัจจุบัน')}</p>{profile.data.holders.map(h=><div className="holder-row" key={h.name}><strong>{h.name}</strong><span>{h.date||t('Date unavailable','ไม่มีวันที่')}</span></div>)}<a href={profile.data.source} target="_blank" rel="noreferrer">{t('Source','แหล่งข้อมูล')}</a></>:<p>{t('No verified holder disclosures available. Names and positions are not guessed.','ยังไม่มีข้อมูลการถือครองที่ยืนยันได้ เราไม่คาดเดาชื่อหรือสัดส่วน')}</p>}</section>
          {s && (
            <>
              <SectionHeading title={t("About the company", "เกี่ยวกับบริษัท")} />
              <p className="company-description">{t(s.description,s.description)}</p>
            </>
          )}
          <SectionHeading
            title={t("All screening metrics", "ข้อมูลครบทุกตัวกรอง")}
            sub={
              s
                ? t(
                    "Ratios are illustrative reference values · prices, 52W and volume are live when available",
                    "อัตราส่วนเป็นค่าตัวอย่าง · ราคา 52 สัปดาห์ และวอลุ่มเป็นข้อมูลจริงเมื่อเชื่อมต่อได้",
                  )
                : t(
                    "Live price data shown · detailed ratios not yet available for this ticker",
                    "แสดงข้อมูลราคาจริง · อัตราส่วนละเอียดของหุ้นนี้ยังไม่มีข้อมูล",
                  )
            }
          />
          <Button variant="outline" className="metric-expand" aria-expanded={showAllMetrics} onClick={()=>setShowAllMetrics(!showAllMetrics)}><SlidersHorizontal size={17}/>{t('All screening metrics','ข้อมูลครบทุกตัวกรอง')}</Button>
          {showAllMetrics&&<MetricGroups s={s} live={live} />}
        </section>
        <aside className="trade-panel">
          <span className="eyebrow">{t("Investment options", "ก้าวต่อไปของคุณ")}</span>
          <h3>{t("Research. Then invest.", "ศึกษา ก่อนลงทุน")}</h3>
          <p>
            {t(
              "Read the economy, then compare where to invest.",
              "อ่านภาวะเศรษฐกิจ แล้วเปรียบเทียบช่องทางลงทุน",
            )}
          </p>
          <Button asChild>
            <Link to="/brokers">
              {t("Compare brokers", "เปรียบเทียบโบรกเกอร์")}
              <ArrowUpRight />
            </Link>
          </Button>
        </aside>
      </div>
      <SectionHeading title={t("News & analysis", "ข่าวและบทวิเคราะห์")} />
      <div className="empty-news">
        <BookOpen size={24} />
        <p>
          {t(
            "Company news will appear when your market-data provider is connected.",
            "ข่าวบริษัทจะแสดงเมื่อเชื่อมต่อผู้ให้บริการข้อมูลตลาด",
          )}
        </p>
      </div>
    </div>
  );
}
export function Brokers() {
  const { t } = useKhit();
  const rows = [
    ["Fractional shares", "Available", "Available"],
    ["Starting investment", "50 THB / US$1.50*", "US$1*"],
    ["Regular investment / DCA", "Available", "Available"],
    ["US trading commission", "Check current schedule", "Check current schedule"],
    ["Overnight / 24h sessions", "Check eligible sessions", "Available on eligible stocks"],
    ["US market access", "NYSE · NASDAQ", "NYSE · NASDAQ"],
    ["W-8BEN & FX costs", "Check broker terms", "Check broker terms"],
  ];
  return (
    <div className="page-content">
      <PageHeading
        eyebrow={t("Broker comparison", "เลือกให้เหมาะกับคุณ")}
        title={t("Compare brokers", "เปรียบเทียบโบรกเกอร์")}
        description={t(
          "Compare popular US-stock brokers serving Thai investors.",
          "เปรียบเทียบโบรกเกอร์หุ้นสหรัฐฯ สำหรับนักลงทุนไทย",
        )}
      />
      <div className="broker-intros">
        {[
          ["Dime!", "US stocks and fractional shares", "https://dime.co.th/en/invest/stock-us"],
          ["Webull", "US stocks and trading tools", "https://www.webull.co.th/en/pricing"],
        ].map(([name, sub, url]) => (
          <article className="broker-card" key={name}>
            <div className="broker-logo">{name}</div>
            <h2>{name}</h2>
            <p>{t(sub ?? '',sub ?? '')}</p>
            <Button asChild variant="outline">
              <a href={url} target="_blank" rel="noreferrer">
                {t("Official broker details", "ดูข้อมูลทางการ")}
                <ArrowUpRight />
              </a>
            </Button>
          </article>
        ))}
      </div>
      <SectionHeading title={t("The details that matter", "รายละเอียดที่สำคัญ")} />
      <div className="comparison-table">
        <div className="comparison-row comparison-header">
          <span>{t("Feature", "คุณสมบัติ")}</span>
          <strong>Dime!</strong>
          <strong>Webull</strong>
        </div>
        {rows.map(([name, dime, webull]) => (
          <div className="comparison-row" key={name}>
            <span>{t(name??'',name??'')}</span>
            <span>{t(dime??'',dime??'')}</span>
            <span>{t(webull??'',webull??'')}</span>
          </div>
        ))}
      </div>
      <p className="data-note">
        {t(
          "*Published minimums are indicative and may change. Verify current commissions, taxes, FX costs and eligibility directly with the broker before investing. No affiliation or endorsement.",
          "*ขั้นต่ำอ้างอิงอาจเปลี่ยนแปลง ตรวจสอบค่าธรรมเนียม ภาษี ค่าแลกเงินและเงื่อนไขกับโบรกเกอร์ก่อนลงทุน ไม่มีความเกี่ยวข้องหรือการรับรอง",
        )}
      </p>
    </div>
  );
}
export function Learn({ id }: { id?: string }) { return <LearnHub id={id}/>; }
export function Pricing() {
  const { t } = useKhit();
  const [annual, setAnnual] = useState(false);
  return (
    <div className="page-content">
      <PageHeading
        eyebrow="KhitHoon Premium"
        title={t("Plans and pricing", "แพ็กเกจและราคา")}
        description={t(
          "Start with the essentials. Grow into deeper insights.",
          "เริ่มด้วยพื้นฐาน แล้วก้าวสู่ข้อมูลเชิงลึก",
        )}
      />
      <div className="segment pricing-toggle">
        <Button variant={!annual ? "default" : "ghost"} onClick={() => setAnnual(false)}>
          {t("Monthly", "รายเดือน")}
        </Button>
        <Button variant={annual ? "default" : "ghost"} onClick={() => setAnnual(true)}>
          {t("Yearly", "รายปี")}
        </Button>
      </div>
      <div className="pricing-grid">
        {[false, true].map((premium) => (
          <article className={`pricing-card ${premium ? "featured" : ""}`} key={String(premium)}>
            <span className="eyebrow">{premium ? t("Additional research","บทวิเคราะห์เพิ่มเติม") : t("Essential tools","เครื่องมือพื้นฐาน")}</span>
            <h2>{premium ? "Premium" : t("Free","ฟรี")}</h2>
            <div className="plan-price">{premium ? t("Coming soon", "เร็ว ๆ นี้") : "฿0"}</div>
            <p>
              {premium
                ? t(
                    annual ? "Yearly pricing to be announced." : "Monthly pricing to be announced.",
                    annual ? "ราคาแบบรายปีจะแจ้งให้ทราบเร็ว ๆ นี้" : "ราคาแบบรายเดือนจะแจ้งให้ทราบเร็ว ๆ นี้",
                  )
                : t("Core investing tools at no charge", "เริ่มต้นได้ง่าย ฟรีเสมอ")}
            </p>
            <ul>
              {(premium
                ? [
                    "Everything in Free",
                    "Advanced stock filters",
                    "Saved screens",
                    "Deeper analysis",
                    "Real-time alerts (planned)",
                  ]
                : [
                    "Market overview",
                    "Basic stock screening",
                    "Broker comparisons",
                    "Investing guides",
                    "Watchlist",
                  ]
              ).map((f) => (
                <li key={f}>
                  <Check size={17} />
                  {t(f,f)}
                </li>
              ))}
            </ul>
            <Button asChild variant={premium ? "default" : "outline"}>
              <Link to={premium ? "/auth" : "/screener"}>
                {premium
                  ? t("Create your account", "สร้างบัญชี")
                  : t("Start exploring", "เริ่มสำรวจ")}
                <ArrowUpRight />
              </Link>
            </Button>
          </article>
        ))}
      </div>
      <p className="data-note">
        {t(
          "Premium is not yet available for purchase. No payments are collected. Data availability depends on the connected provider.",
          "ยังไม่เปิดซื้อ Premium และไม่มีการเรียกเก็บเงิน ข้อมูลขึ้นอยู่กับผู้ให้บริการที่เชื่อมต่อ",
        )}
      </p>
    </div>
  );
}
