export type Stock = {
  symbol: string;
  name: string;
  sector: string;
  market: "US" | "TH";
  exchange: string;
  monogram: string;
  pe: number;
  yield: number;
  cap: number;
  rsi: number;
  description: string;
};
export const stocks: Stock[] = [
  {
    symbol: "NVDA",
    name: "NVIDIA",
    sector: "Technology",
    market: "US",
    exchange: "NASDAQ",
    monogram: "N",
    pe: 48,
    yield: 0.03,
    cap: 3200,
    rsi: 61,
    description:
      "NVIDIA designs accelerated computing platforms and graphics processors for artificial intelligence, data centers, gaming and autonomous systems.",
  },
  {
    symbol: "AAPL",
    name: "Apple",
    sector: "Technology",
    market: "US",
    exchange: "NASDAQ",
    monogram: "a",
    pe: 32,
    yield: 0.42,
    cap: 3400,
    rsi: 54,
    description:
      "Apple designs iPhone, Mac, iPad and wearables, alongside a global ecosystem of software and subscription services.",
  },
  {
    symbol: "MSFT",
    name: "Microsoft",
    sector: "Technology",
    market: "US",
    exchange: "NASDAQ",
    monogram: "⊞",
    pe: 35,
    yield: 0.72,
    cap: 3100,
    rsi: 58,
    description:
      "Microsoft builds productivity software, Azure cloud infrastructure, enterprise services and gaming platforms.",
  },
  {
    symbol: "GOOGL",
    name: "Alphabet",
    sector: "Communication",
    market: "US",
    exchange: "NASDAQ",
    monogram: "G",
    pe: 23,
    yield: 0.45,
    cap: 2100,
    rsi: 49,
    description:
      "Alphabet operates Google Search, YouTube, Google Cloud and a portfolio of technology businesses.",
  },
  {
    symbol: "AMZN",
    name: "Amazon",
    sector: "Consumer",
    market: "US",
    exchange: "NASDAQ",
    monogram: "a",
    pe: 42,
    yield: 0,
    cap: 2200,
    rsi: 56,
    description:
      "Amazon operates global e-commerce, logistics, advertising and Amazon Web Services cloud computing.",
  },
  {
    symbol: "JPM",
    name: "JPMorgan Chase",
    sector: "Financials",
    market: "US",
    exchange: "NYSE",
    monogram: "J",
    pe: 13,
    yield: 2.1,
    cap: 650,
    rsi: 47,
    description:
      "JPMorgan Chase provides consumer banking, commercial banking, investment banking and asset management.",
  },
  {
    symbol: "PTT",
    name: "PTT Public Company",
    sector: "Energy",
    market: "TH",
    exchange: "SET",
    monogram: "P",
    pe: 9,
    yield: 5.8,
    cap: 25,
    rsi: 44,
    description:
      "PTT is a Thai integrated energy company with natural gas, petroleum and international energy investments.",
  },
  {
    symbol: "ADVANC",
    name: "Advanced Info Service",
    sector: "Communication",
    market: "TH",
    exchange: "SET",
    monogram: "A",
    pe: 22,
    yield: 3.1,
    cap: 24,
    rsi: 52,
    description:
      "Advanced Info Service provides mobile telecommunications, broadband and digital services in Thailand.",
  },
  {
    symbol: "META",
    name: "Meta Platforms",
    sector: "Communication",
    market: "US",
    exchange: "NASDAQ",
    monogram: "M",
    pe: 27,
    yield: 0.35,
    cap: 1500,
    rsi: 63,
    description: "Meta operates Facebook, Instagram, WhatsApp and invests in AI and mixed reality.",
  },
  {
    symbol: "TSLA",
    name: "Tesla",
    sector: "Consumer",
    market: "US",
    exchange: "NASDAQ",
    monogram: "T",
    pe: 85,
    yield: 0,
    cap: 900,
    rsi: 72,
    description: "Tesla makes electric vehicles, energy storage and solar products.",
  },
  {
    symbol: "JNJ",
    name: "Johnson & Johnson",
    sector: "Healthcare",
    market: "US",
    exchange: "NYSE",
    monogram: "J",
    pe: 16,
    yield: 3.1,
    cap: 380,
    rsi: 41,
    description: "Johnson & Johnson develops pharmaceuticals and medical technology.",
  },
  {
    symbol: "KO",
    name: "Coca-Cola",
    sector: "Consumer",
    market: "US",
    exchange: "NYSE",
    monogram: "K",
    pe: 24,
    yield: 2.9,
    cap: 270,
    rsi: 38,
    description: "Coca-Cola markets non-alcoholic beverages in more than 200 countries.",
  },
  {
    symbol: "XOM",
    name: "Exxon Mobil",
    sector: "Energy",
    market: "US",
    exchange: "NYSE",
    monogram: "X",
    pe: 14,
    yield: 3.4,
    cap: 480,
    rsi: 28,
    description: "Exxon Mobil explores, produces and refines oil, gas and chemicals.",
  },
  {
    symbol: "PLTR",
    name: "Palantir",
    sector: "Technology",
    market: "US",
    exchange: "NASDAQ",
    monogram: "P",
    pe: 160,
    yield: 0,
    cap: 180,
    rsi: 76,
    description: "Palantir builds data analytics and AI software for governments and enterprises.",
  },
  {
    symbol: "KBANK",
    name: "Kasikornbank",
    sector: "Financials",
    market: "TH",
    exchange: "SET",
    monogram: "K",
    pe: 8,
    yield: 6.2,
    cap: 10,
    rsi: 55,
    description: "Kasikornbank is a leading Thai commercial bank focused on digital banking.",
  },
  {
    symbol: "CPALL",
    name: "CP ALL",
    sector: "Consumer",
    market: "TH",
    exchange: "SET",
    monogram: "C",
    pe: 25,
    yield: 2.2,
    cap: 16,
    rsi: 33,
    description: "CP ALL operates 7-Eleven convenience stores in Thailand.",
  },
];
export const articles = [
  {
    id: "first-us-stock",
    category: "GETTING STARTED",
    title: "Your first US stock. A world of possibilities.",
    thai: "เริ่มต้นหุ้นสหรัฐฯ ตัวแรก เปิดโลกการลงทุน",
    minutes: 5,
    art: "globe",
    body: [
      "US stocks give you access to companies listed on the NYSE and Nasdaq. Start by deciding your goals, time horizon and how much risk you can afford.",
      "Choose a licensed broker serving Thailand, complete identity verification and W-8BEN documentation, and check trading fees and currency conversion costs. Dime! and Webull offer access to US markets; confirm current terms directly with the broker.",
      "A fractional share lets you invest less than the price of a full share. Start small, diversify and avoid investing money needed for near-term expenses. Currency movements can change your return in baht.",
    ],
  },
  {
    id: "dca",
    category: "SMART STRATEGIES",
    title: "Small steps. Long-term growth.",
    thai: "ลงทุนทีละนิด เติบโตในระยะยาว",
    minutes: 4,
    art: "steps",
    body: [
      "Dollar-cost averaging means investing a fixed amount at regular intervals rather than trying to predict the perfect entry point.",
      "For a US stock DCA plan, check eligible stocks, minimum amounts, exchange fees and scheduling rules in your broker’s app. Review your allocation periodically.",
      "DCA does not guarantee profit or prevent losses. Diversification and a realistic investment horizon remain important.",
    ],
  },
  {
    id: "risk",
    category: "INVESTING ESSENTIALS",
    title: "Build a portfolio that can weather the market.",
    thai: "สร้างพอร์ตให้พร้อมรับความผันผวน",
    minutes: 6,
    art: "shield",
    body: [
      "Risk management starts with diversification across companies, sectors and asset classes. A single popular stock should not define your entire financial future.",
      "P/E compares price to earnings; dividend yield compares annual dividends to share price. Neither metric alone identifies a good investment. Consider cash flow, debt and the business outlook.",
      "Technical indicators such as RSI summarize recent price behavior, not future certainty. Establish a plan before you buy and review it when your goals change.",
    ],
  },
];
export const chartPoints = [
  38, 42, 40, 48, 43, 52, 47, 56, 51, 62, 58, 66, 60, 65, 72, 69, 78, 74, 83, 78, 90, 85, 96, 91,
  103, 99, 109, 104, 115, 111,
];
export function filterStocks(
  list: Stock[],
  market: string,
  search: string,
  sector: string,
  maxPe: number,
  minYield: number,
) {
  return list.filter(
    (s) =>
      s.market === market &&
      `${s.symbol} ${s.name}`.toLowerCase().includes(search.toLowerCase()) &&
      (sector === "All sectors" || s.sector === sector) &&
      s.pe <= maxPe &&
      s.yield >= minYield,
  );
}
export function headMeta(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | KhitHoon` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | KhitHoon` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
