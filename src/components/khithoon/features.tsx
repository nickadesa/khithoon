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
  ShieldCheck,
  ArrowDownLeft,
  ArrowUpRight as Up,
  Wallet as WalletIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useKhit } from "./provider";
import { PageHeading, StockCard, Sparkline, SectionHeading } from "./shared";
import { stocks, articles, filterStocks, type Stock } from "@/lib/khithoon/data";
import { supabase } from "@/integrations/supabase/client";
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
          {["All sectors", "Technology", "Communication", "Consumer", "Financials", "Energy", "Healthcare"].map(
            (s) => (
              <option key={s}>{s}</option>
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
          <h1>{t("Find your next investment.", "ค้นหาการลงทุนครั้งต่อไป")}</h1>
        </div>
        <div className="segment">
          <Button variant={filters.market === "US" ? "default" : "ghost"} onClick={() => update({ market: "US" })}>
            🇺🇸 {t("US", "สหรัฐฯ")}
          </Button>
          <Button variant={filters.market === "TH" ? "default" : "ghost"} onClick={() => update({ market: "TH" })}>
            🇹🇭 {t("Thai", "ไทย")}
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
      <div className="screener-results">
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
                <span className="live-mark">{h.symbol.slice(0, 1)}</span>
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
  const { t, user, toggleWatch, watchlist, reload } = useKhit();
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
  const name = s?.name ?? live?.name ?? sym;
  const [range, setRange] = useState("1M");
  const [open, setOpen] = useState(false);
  const [quantity, setQuantity] = useState("1");
  const [priceIn, setPriceIn] = useState("");
  const [busy, setBusy] = useState(false);
  if (!s && liveQ.isLoading)
    return <div className="page-content empty-state">{t("Loading…", "กำลังโหลด…")}</div>;
  if (!s && !live)
    return (
      <div className="page-content empty-state">
        <h1>{t("Stock not found", "ไม่พบหุ้นนี้")}</h1>
        <Button asChild>
          <Link to="/screener">{t("Find stocks", "ค้นหาหุ้น")}</Link>
        </Button>
      </div>
    );
  async function order() {
    if (!user) return;
    const q = Number(quantity),
      p = Number(priceIn);
    if (q <= 0 || p <= 0 || !Number.isFinite(q * p)) {
      toast.error("Enter a valid quantity and simulated price.");
      return;
    }
    setBusy(true);
    const { error } = await supabase
      .from("paper_orders")
      .insert({ user_id: user.id, symbol: sym, quantity: q, price: p, currency: isUS ? "USD" : "THB" });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    await reload();
    setOpen(false);
    toast.success("Paper investment added to your portfolio.");
  }
  return (
    <div className="page-content">
      <Link to="/screener" className="back-link">
        ← {t("All stocks", "หุ้นทั้งหมด")}
      </Link>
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
          <div className="chart-section">
            <Sparkline large variant={range.length} />
            <div className="chart-labels">
              <span>09:30</span>
              <span>11:00</span>
              <span>13:00</span>
              <span>16:00</span>
            </div>
          </div>
          <div className="range-controls">
            {["1D", "1W", "1M", "3M", "1Y", "ALL"].map((r) => (
              <Button key={r} variant={range === r ? "default" : "ghost"} onClick={() => setRange(r)}>
                {r}
              </Button>
            ))}
          </div>
          <p className="data-note">
            {t(
              "Illustrative chart. Historical prices become available after a market-data connection.",
              "กราฟตัวอย่าง ข้อมูลราคาย้อนหลังต้องเชื่อมต่อผู้ให้บริการ",
            )}
          </p>
          {s && (
            <>
              <SectionHeading title={t("About the company", "เกี่ยวกับบริษัท")} />
              <p className="company-description">{s.description}</p>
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
          <MetricGroups s={s} live={live} />
        </section>
        <aside className="trade-panel">
          <span className="eyebrow">{t("YOUR NEXT MOVE", "ก้าวต่อไปของคุณ")}</span>
          <h3>{t("Research. Then invest.", "ศึกษา ก่อนลงทุน")}</h3>
          <p>
            {t(
              "Compare your broker options or try a simulated investment first.",
              "เปรียบเทียบโบรกเกอร์ หรือลองลงทุนจำลองก่อน",
            )}
          </p>
          <Button asChild>
            <Link to="/brokers">
              {t("Compare brokers", "เปรียบเทียบโบรกเกอร์")}
              <ArrowUpRight />
            </Link>
          </Button>
          <Button variant="outline" onClick={() => (user ? setOpen(true) : toast("Sign in to paper invest."))}>
            {t("Paper invest", "ลงทุนจำลอง")}
          </Button>
          {!user && (
            <Link to="/auth" className="text-primary text-sm">
              {t("Sign in to start", "เข้าสู่ระบบเพื่อเริ่มต้น")}
            </Link>
          )}
          <p className="data-note">
            {t("No real money or brokerage orders.", "ไม่มีการใช้เงินจริงหรือส่งคำสั่งซื้อขาย")}
          </p>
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
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>
            {t("Paper investment", "การลงทุนจำลอง")} · {sym}
          </DialogTitle>
          <DialogDescription>
            {t(
              "Enter a simulated execution price. This does not use real money.",
              "ระบุราคาจำลอง ไม่มีการใช้เงินจริง",
            )}
          </DialogDescription>
          <label className="form-label">
            Quantity
            <input
              type="number"
              min="0.001"
              step="0.001"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </label>
          <label className="form-label">
            Simulated price ({isUS ? "USD" : "THB"})
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={priceIn}
              onChange={(e) => setPriceIn(e.target.value)}
            />
          </label>
          <Button disabled={busy} onClick={() => void order()}>
            {busy ? "Saving…" : "Add paper investment"}
          </Button>
        </DialogContent>
      </Dialog>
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
        eyebrow={t("A BETTER FIT FOR YOU", "เลือกให้เหมาะกับคุณ")}
        title={t("Your broker. Your way.", "โบรกเกอร์ของคุณ ในแบบคุณ")}
        description={t(
          "Compare popular US-stock brokers serving Thai investors.",
          "เปรียบเทียบโบรกเกอร์หุ้นสหรัฐฯ สำหรับนักลงทุนไทย",
        )}
      />
      <div className="broker-intros">
        {[
          ["Dime!", "A straightforward place to start.", "https://dime.co.th/en/invest/stock-us"],
          ["Webull", "More tools for your next move.", "https://www.webull.co.th/en/pricing"],
        ].map(([name, sub, url]) => (
          <article className="broker-card" key={name}>
            <div className="broker-logo">{name}</div>
            <h2>{name}</h2>
            <p>{sub}</p>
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
            <span>{name}</span>
            <span>{dime}</span>
            <span>{webull}</span>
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
export function Learn({ id }: { id?: string }) {
  const { t } = useKhit();
  const a = articles.find((a) => a.id === id);
  if (id)
    return (
      <div className="page-content reading-page">
        <Link to="/learn" className="back-link">
          ← {t("All guides", "คู่มือทั้งหมด")}
        </Link>
        {a ? (
          <>
            <PageHeading
              eyebrow={`${a.category} · ${a.minutes} MIN`}
              title={t(a.title, a.thai)}
              description={t(
                "KhitHoon knowledge · Investing essentials",
                "ความรู้ KhitHoon · พื้นฐานการลงทุน",
              )}
            />
            {a.body.map((p, i) => (
              <section key={p}>
                <h2>
                  {t(
                    ["Start with a plan", "Know your options", "Keep the long view"][i] ||
                      "Keep learning",
                    ["เริ่มต้นด้วยแผน", "รู้จักทางเลือก", "มองระยะยาว"][i] || "เรียนรู้ต่อไป",
                  )}
                </h2>
                <p>{p}</p>
              </section>
            ))}
            <p className="data-note">Educational content, not personal financial advice.</p>
          </>
        ) : (
          <h1>Guide not found</h1>
        )}
      </div>
    );
  return (
    <div className="page-content">
      <PageHeading
        eyebrow="KHITHOON / KNOWLEDGE"
        title={t("Knowledge is your edge.", "ความรู้คือความได้เปรียบ")}
        description={t(
          "Practical investing guides. No jargon, no noise.",
          "คู่มือการลงทุนที่ใช้ได้จริง ชัดเจน ไม่ซับซ้อน",
        )}
      />
      <div className="learn-grid">
        {articles.map((a) => (
          <Link to="/learn/$id" params={{ id: a.id }} className="article-card" key={a.id}>
            <div className={`article-art art-${a.art}`}>
              <BookOpen />
              <span className="art-tag">K / KNOWLEDGE</span>
            </div>
            <div className="article-info">
              <span className="eyebrow">{a.category}</span>
              <h3>{t(a.title, a.thai)}</h3>
              <div>
                {a.minutes} {t("min read", "นาที")}
                <ArrowUpRight size={18} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
export function Portfolio() {
  const { t, user, orders, watchlist } = useKhit();
  const [tab, setTab] = useState("holdings");
  const totals = orders.reduce(
    (acc, o) => ({ ...acc, [o.currency]: (acc[o.currency] || 0) + o.quantity * o.price }),
    {} as Record<string, number>,
  );
  return (
    <div className="page-content">
      <PageHeading
        eyebrow={t("ONE STEP AT A TIME", "ทีละก้าว")}
        title={t("Your future, in focus.", "มองอนาคตของคุณให้ชัดเจน")}
        description={t(
          "Your paper investments and the companies you’re watching.",
          "การลงทุนจำลองและบริษัทที่คุณติดตาม",
        )}
      >
        <Button asChild>
          <Link to="/screener">
            <Plus />
            {t("Explore stocks", "สำรวจหุ้น")}
          </Link>
        </Button>
      </PageHeading>
      <div className="portfolio-summary">
        <div>
          <span className="eyebrow">{t("PAPER INVESTED CAPITAL", "เงินลงทุนจำลอง")}</span>
          <h2>${(totals["USD"] || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</h2>
          <p>
            ฿{(totals["THB"] || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} ·{" "}
            {t("Thai holdings", "หุ้นไทย")}
          </p>
        </div>
        <span className="paper-pill">
          {t("Paper trading · no real money", "ลงทุนจำลอง · ไม่ใช้เงินจริง")}
        </span>
      </div>
      <div className="range-controls">
        <Button
          variant={tab === "holdings" ? "default" : "ghost"}
          onClick={() => setTab("holdings")}
        >
          {t("Holdings", "หุ้นในพอร์ต")}
        </Button>
        <Button
          variant={tab === "watchlist" ? "default" : "ghost"}
          onClick={() => setTab("watchlist")}
        >
          {t("Watchlist", "รายการเฝ้าดู")} ({watchlist.length})
        </Button>
      </div>
      {!user ? (
        <div className="empty-state">
          <WalletIcon />
          <h3>{t("Make it yours.", "สร้างพอร์ตของคุณ")}</h3>
          <p>
            {t(
              "Sign in to save your portfolio and watchlist.",
              "เข้าสู่ระบบเพื่อบันทึกพอร์ตและรายการเฝ้าดู",
            )}
          </p>
          <Button asChild>
            <Link to="/auth">{t("Sign in", "เข้าสู่ระบบ")}</Link>
          </Button>
        </div>
      ) : tab === "watchlist" ? (
        <div className="stock-grid">
          {stocks
            .filter((s) => watchlist.includes(s.symbol))
            .map((s) => (
              <StockCard key={s.symbol} stock={s} />
            ))}
          {!watchlist.length && (
            <p className="empty-state">
              {t("Your watchlist is waiting for its first company.", "เพิ่มหุ้นแรกในรายการเฝ้าดู")}
            </p>
          )}
        </div>
      ) : (
        <div className="holdings-list">
          {orders.map((o) => (
            <Link
              to="/stocks/$symbol"
              params={{ symbol: o.symbol }}
              className="holding-row"
              key={o.id}
            >
              <span className="stock-logo">{o.symbol.slice(0, 1)}</span>
              <div>
                <strong>{o.symbol}</strong>
                <small>
                  {o.quantity} {t("shares", "หุ้น")} · {t("Paper buy", "ซื้อจำลอง")}
                </small>
              </div>
              <div>
                <strong>
                  {o.currency === "USD" ? "$" : "฿"}
                  {(o.price * o.quantity).toFixed(2)}
                </strong>
                <small>@ {o.price.toFixed(2)}</small>
              </div>
              <ArrowUpRight size={18} />
            </Link>
          ))}
          {!orders.length && (
            <div className="empty-state">
              <ShieldCheck />
              <h3>{t("Start small. Think long-term.", "เริ่มทีละนิด คิดระยะยาว")}</h3>
              <p>
                {t(
                  "Open a stock and choose Paper invest to add your first position.",
                  "เปิดหน้าหุ้นแล้วเลือกลงทุนจำลองเพื่อเริ่มพอร์ต",
                )}
              </p>
            </div>
          )}
        </div>
      )}
      <p className="data-note">
        {t(
          "Capital shown at your simulated purchase prices. Live performance is unavailable until market data is connected.",
          "แสดงเงินทุนตามราคาซื้อจำลอง ผลตอบแทนสดต้องเชื่อมต่อข้อมูลตลาด",
        )}
      </p>
    </div>
  );
}
export function Pricing() {
  const { t } = useKhit();
  const [annual, setAnnual] = useState(false);
  return (
    <div className="page-content">
      <PageHeading
        eyebrow="KHITHOON PREMIUM"
        title={t("A little more edge.", "ก้าวนำอีกขั้น")}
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
            <span className="eyebrow">{premium ? "YOUR INVESTING EDGE" : "THE ESSENTIALS"}</span>
            <h2>{premium ? "Premium" : "Free"}</h2>
            <div className="plan-price">{premium ? t("Coming soon", "เร็ว ๆ นี้") : "฿0"}</div>
            <p>
              {premium
                ? t(
                    `${annual ? "Yearly" : "Monthly"} pricing to be announced.`,
                    `${annual ? "ราคาแบบรายปี" : "ราคาแบบรายเดือน"} จะแจ้งให้ทราบเร็ว ๆ นี้`,
                  )
                : t("A great place to begin. Always free.", "เริ่มต้นได้ง่าย ฟรีเสมอ")}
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
                    "Watchlist & paper portfolio",
                  ]
              ).map((f) => (
                <li key={f}>
                  <Check size={17} />
                  {f}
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
export function Wallet() {
  const { t, user, orders } = useKhit();
  return (
    <div className="page-content">
      <PageHeading
        title={t("Wallet & account", "กระเป๋าเงินและบัญชี")}
        description={t(
          "A clear view of your paper activity.",
          "ดูรายการลงทุนจำลองของคุณอย่างชัดเจน",
        )}
      />
      <section className="wallet-balance">
        <span className="eyebrow">{t("REAL MONEY BALANCE", "ยอดเงินจริง")}</span>
        <h2>
          $0<span>.00</span>
        </h2>
        <p>
          {t("KhitHoon does not hold or transfer your money.", "KhitHoon ไม่รับฝากหรือโอนเงินจริง")}
        </p>
        <div className="wallet-actions">
          <Button
            variant="secondary"
            onClick={() =>
              toast(
                t(
                  "Top-ups are not available. Invest through your licensed broker.",
                  "ยังไม่รองรับการเติมเงิน กรุณาลงทุนผ่านโบรกเกอร์ที่ได้รับอนุญาต",
                ),
              )
            }
          >
            <Plus />
            {t("Top up", "เติมเงิน")}
          </Button>
          <Button asChild variant="outline">
            <Link to="/brokers">
              {t("Find a broker", "ค้นหาโบรกเกอร์")}
              <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </section>
      <SectionHeading title={t("Paper activity", "รายการจำลอง")} />
      {orders.length ? (
        orders.map((o) => (
          <div className="holding-row" key={o.id}>
            <span className="quick-icon">
              <ArrowDownLeft />
            </span>
            <div>
              <strong>
                {o.symbol} · {t("Paper buy", "ซื้อจำลอง")}
              </strong>
              <small>{new Date(o.created_at).toLocaleDateString()}</small>
            </div>
            <strong>
              {o.currency === "USD" ? "$" : "฿"}
              {(o.quantity * o.price).toFixed(2)}
            </strong>
          </div>
        ))
      ) : (
        <div className="empty-state">
          <WalletIcon />
          <h3>{t("A clean slate.", "เริ่มต้นใหม่")}</h3>
          <p>
            {t("Your paper investment activity will appear here.", "รายการลงทุนจำลองจะแสดงที่นี่")}
          </p>
        </div>
      )}
      <SectionHeading title={t("Your account", "บัญชีของคุณ")} />
      <div className="account-row">
        <div>
          <strong>
            {user ? t("Signed in", "เข้าสู่ระบบแล้ว") : t("Not signed in", "ยังไม่ได้เข้าสู่ระบบ")}
          </strong>
          <p>{user?.email || t("Save your investing journey.", "บันทึกเส้นทางการลงทุนของคุณ")}</p>
        </div>
        <Button asChild variant="outline">
          <Link to="/auth">
            {user ? t("Manage account", "จัดการบัญชี") : t("Sign in", "เข้าสู่ระบบ")}
            <Up />
          </Link>
        </Button>
      </div>
    </div>
  );
}
