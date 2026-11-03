import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, LayoutGrid, Rows3, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useKhit } from "./provider";
import { StockCard } from "./shared";
import { StockBadge } from "./stock-badge";
import type { Stock } from "@/lib/khithoon/data";
import { metrics, presets, defaultAdvanced, type Advanced } from "@/lib/khithoon/screener";

type Opt = [string, string, string];
function Group({ title, children, open = false }: { title: string; children: ReactNode; open?: boolean }) {
  const [o, setO] = useState(open);
  return (
    <div className="filter-group">
      <Button variant="ghost" type="button" className="filter-group-head" onClick={() => setO(!o)} aria-expanded={o}>
        {title}
        <ChevronDown size={16} className={o ? "rotate-180" : undefined} />
      </Button>
      {o && <div className="filter-group-body">{children}</div>}
    </div>
  );
}

export function AdvancedFilters({ a, set }: { a: Advanced; set: (p: Partial<Advanced>) => void }) {
  const { t } = useKhit();
  const sel = (label: string, key: keyof Advanced, opts: Opt[]) => (
    <label>
      {label}
      <select value={String(a[key])} onChange={(e) => set({ [key]: e.target.value } as Partial<Advanced>)}>
        {opts.map(([v, en, th]) => (
          <option key={v} value={v}>{t(en, th)}</option>
        ))}
      </select>
    </label>
  );
  const num = (label: string, key: keyof Advanced, def: number, step = 1) => (
    <label>
      {label}
      <input
        type="number"
        step={step}
        placeholder={t("Any", "ทั้งหมด")}
        value={a[key] === def ? "" : String(a[key])}
        onChange={(e) => set({ [key]: e.target.value === "" ? def : Number(e.target.value) } as Partial<Advanced>)}
      />
    </label>
  );
  return (
    <>
      <Group title={t("Market & size", "ตลาดและขนาดบริษัท")} open>
        {sel(t("Market cap", "มูลค่าตลาด"), "cap", [
          ["any", "Any", "ทั้งหมด"], ["mega", "Mega (>$200B)", "Mega (>$200B)"],
          ["large", "Large ($10B–200B)", "Large ($10B–200B)"], ["mid", "Mid ($2B–10B)", "Mid ($2B–10B)"],
          ["small", "Small (<$2B)", "Small (<$2B)"],
        ])}
        {sel(t("Exchange", "ตลาดหลักทรัพย์"), "exchange", [
          ["any", "Any", "ทั้งหมด"], ["NASDAQ", "NASDAQ", "NASDAQ"], ["NYSE", "NYSE", "NYSE"], ["SET", "SET", "SET"],
        ])}
        <label className="check-row">
          <input type="checkbox" checked={a.fractional} onChange={(e) => set({ fractional: e.target.checked })} />
          {t("Fractional shares (Dime! / Webull)", "ซื้อเศษหุ้นได้ (Dime! / Webull)")}
        </label>
      </Group>
      <Group title={t("Valuation", "การประเมินมูลค่า")}>
        {num("P/E " + t("min", "ต่ำสุด"), "peMin", 0)}
        {num("P/E " + t("max", "สูงสุด"), "peMax", 1000)}
        {num("Forward P/E " + t("max", "สูงสุด"), "fpeMax", 1000)}
        {num("PEG " + t("max", "สูงสุด"), "pegMax", 100, 0.1)}
        {num("P/B " + t("max", "สูงสุด"), "pbMax", 1000, 0.1)}
        {num("P/S " + t("max", "สูงสุด"), "psMax", 1000, 0.1)}
        {num("EV/EBITDA " + t("max", "สูงสุด"), "evMax", 1000)}
      </Group>
      <Group title={t("Dividends", "เงินปันผล")}>
        {num(t("Yield min (%)", "ปันผลขั้นต่ำ (%)"), "yieldMin", 0, 0.1)}
        {num(t("Payout ratio max (%)", "อัตราจ่ายปันผลสูงสุด (%)"), "payoutMax", 100)}
      </Group>
      <Group title={t("Profitability & health", "กำไรและฐานะการเงิน")}>
        {num("ROE " + t("min (%)", "ขั้นต่ำ (%)"), "roeMin", -100)}
        {num(t("Net margin min (%)", "อัตรากำไรสุทธิขั้นต่ำ (%)"), "marginMin", -100)}
        {num(t("Revenue growth min (%)", "รายได้โตขั้นต่ำ (%)"), "growthMin", -100)}
        {num(t("Debt/Equity max", "หนี้สินต่อทุนสูงสุด"), "deMax", 100, 0.1)}
      </Group>
      <Group title={t("Technical & momentum", "เทคนิคและโมเมนตัม")}>
        {sel("RSI (14)", "rsi", [
          ["any", "Any", "ทั้งหมด"], ["oversold", "Oversold (<30)", "ขายมากเกินไป (<30)"],
          ["neutral", "Neutral (30–70)", "ปกติ (30–70)"], ["overbought", "Overbought (>70)", "ซื้อมากเกินไป (>70)"],
        ])}
        {sel(t("Moving average", "เส้นค่าเฉลี่ย"), "trend", [
          ["any", "Any", "ทั้งหมด"], ["above50", "Above SMA 50", "เหนือ SMA 50"],
          ["above200", "Above SMA 200", "เหนือ SMA 200"], ["below200", "Below SMA 200", "ต่ำกว่า SMA 200"],
        ])}
        {sel(t("52-week range", "กรอบราคา 52 สัปดาห์"), "high", [
          ["any", "Any", "ทั้งหมด"], ["near", "Within 5% of high", "ใกล้จุดสูงสุด (≤5%)"],
          ["far", "15%+ below high", "ต่ำกว่าจุดสูงสุด 15%+"],
        ])}
        {sel(t("Volatility (beta)", "ความผันผวน (Beta)"), "beta", [
          ["any", "Any", "ทั้งหมด"], ["low", "Low (<1)", "ต่ำ (<1)"],
          ["market", "Market (1–1.5)", "ปานกลาง (1–1.5)"], ["high", "High (>1.5)", "สูง (>1.5)"],
        ])}
        {num(t("Relative volume min (×)", "วอลุ่มเทียบค่าเฉลี่ยขั้นต่ำ (×)"), "volMin", 0, 0.1)}
        {sel(t("Performance", "ผลตอบแทน"), "perf", [
          ["any", "Any", "ทั้งหมด"], ["gainers", "Up today", "บวกวันนี้"], ["losers", "Down today", "ลบวันนี้"],
          ["ytdUp", "Up YTD", "บวกตั้งแต่ต้นปี"], ["ytdDown", "Down YTD", "ลบตั้งแต่ต้นปี"],
        ])}
      </Group>
    </>
  );
}

export function PresetChips({ a, set }: { a: Advanced; set: (p: Advanced) => void }) {
  const { t } = useKhit();
  return (
    <div className="preset-row">
      {presets.map((p) => {
        const on = (Object.keys(p.patch) as (keyof Advanced)[]).every((k) => a[k] === p.patch[k]);
        return (
          <Button variant="ghost" key={p.id} type="button" className={`preset-chip${on ? " on" : ""}`}
            onClick={() => set(on ? defaultAdvanced : { ...defaultAdvanced, ...p.patch })}>
            {t(p.en, p.th)}
          </Button>
        );
      })}
    </div>
  );
}

export function ActiveChips({ a, set }: { a: Advanced; set: (p: Partial<Advanced>) => void }) {
  const { t } = useKhit();
  const keys = (Object.keys(defaultAdvanced) as (keyof Advanced)[]).filter(
    (k) => k !== "sort" && a[k] !== defaultAdvanced[k],
  );
  if (!keys.length) return null;
  return (
    <div className="active-chips">
      {keys.map((k) => (
        <Button variant="ghost" key={k} type="button" className="active-chip" onClick={() => set({ [k]: defaultAdvanced[k] } as Partial<Advanced>)}>
          {k}: {String(a[k])} <X size={13} />
        </Button>
      ))}
      <Button variant="ghost" type="button" className="active-chip clear" onClick={() => set(defaultAdvanced)}>
        {t("Clear all", "ล้างทั้งหมด")}
      </Button>
    </div>
  );
}

export function ResultsToolbar({ a, set, view, setView }: {
  a: Advanced; set: (p: Partial<Advanced>) => void; view: string; setView: (v: string) => void;
}) {
  const { t } = useKhit();
  return (
    <div className="results-toolbar">
      <label>
        {t("Sort by", "เรียงตาม")}
        <select value={a.sort} onChange={(e) => set({ sort: e.target.value })}>
          <option value="cap">{t("Market cap", "มูลค่าตลาด")}</option>
          <option value="pe">{t("Lowest P/E", "P/E ต่ำสุด")}</option>
          <option value="yield">{t("Highest dividend", "ปันผลสูงสุด")}</option>
          <option value="roe">{t("Highest ROE", "ROE สูงสุด")}</option>
          <option value="growth">{t("Revenue growth", "รายได้โตสูงสุด")}</option>
          <option value="ytd">{t("YTD return", "ผลตอบแทนต้นปี")}</option>
          <option value="chg1d">{t("Today's change", "เปลี่ยนแปลงวันนี้")}</option>
          <option value="rsi">{t("Lowest RSI", "RSI ต่ำสุด")}</option>
        </select>
      </label>
      <div className="segment">
        <Button size="sm" variant={view === "card" ? "default" : "ghost"} onClick={() => setView("card")} aria-label="Card view">
          <LayoutGrid />
        </Button>
        <Button size="sm" variant={view === "table" ? "default" : "ghost"} onClick={() => setView("table")} aria-label="Table view">
          <Rows3 />
        </Button>
      </div>
    </div>
  );
}

export function Results({ list, view }: { list: Stock[]; view: string }) {
  if (view === "card")
    return (
      <div className="stock-grid">
        {list.map((s) => <StockCard stock={s} key={s.symbol} />)}
      </div>
    );
  const pct = (v: number) => `${v > 0 ? "+" : ""}${v}%`;
  return (
    <div className="screen-table-wrap">
      <table className="screen-table">
        <thead>
          <tr>
            {["Symbol", "P/E", "PEG", "P/B", "Yield", "ROE", "Margin", "Growth", "D/E", "RSI", "Beta", "52W", "1D", "YTD"].map((h) => <th key={h}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {list.map((s) => {
            const x = metrics[s.symbol];
            if (!x) return null;
            return (
              <tr key={s.symbol}>
                <td>
                  <Link className="table-stock-identity" to="/stocks/$symbol" params={{ symbol: s.symbol }}>
                    <StockBadge symbol={s.symbol} name={s.name} />
                    <div>
                    <strong>{s.symbol}</strong>
                    <span>{s.name}</span>
                    </div>
                  </Link>
                </td>
                <td>{s.pe}</td><td>{x.peg}</td><td>{x.pb}</td><td>{s.yield}%</td>
                <td>{x.roe}%</td><td>{x.margin}%</td><td>{pct(x.revGrowth)}</td><td>{x.de}</td>
                <td>{s.rsi}</td><td>{x.beta}</td><td>{x.offHigh}%</td>
                <td className={x.chg1d >= 0 ? "up" : "down"}>{pct(x.chg1d)}</td>
                <td className={x.ytd >= 0 ? "up" : "down"}>{pct(x.ytd)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
