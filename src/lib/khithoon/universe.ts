export type ResearchAsset = { symbol: string; name: string; sector: string; kind: 'Stock' | 'ETF' };
const groups: [string, string][] = [
  ['Technology','NVDA:NVIDIA|AAPL:Apple|MSFT:Microsoft|GOOGL:Alphabet|AMZN:Amazon|META:Meta Platforms|TSLA:Tesla|PLTR:Palantir|AMD:Advanced Micro Devices|AVGO:Broadcom|ORCL:Oracle|CRM:Salesforce|ADBE:Adobe|NOW:ServiceNow|INTC:Intel|QCOM:Qualcomm|MU:Micron|AMAT:Applied Materials|LRCX:Lam Research|KLAC:KLA|PANW:Palo Alto Networks|CRWD:CrowdStrike|NET:Cloudflare|SNOW:Snowflake|DDOG:Datadog|SHOP:Shopify|UBER:Uber|ABNB:Airbnb|NFLX:Netflix|CSCO:Cisco'],
  ['Healthcare','JNJ:Johnson & Johnson|UNH:UnitedHealth|LLY:Eli Lilly|ABBV:AbbVie|MRK:Merck|PFE:Pfizer|ABT:Abbott|TMO:Thermo Fisher|DHR:Danaher|AMGN:Amgen|GILD:Gilead|ISRG:Intuitive Surgical'],
  ['Financials','JPM:JPMorgan Chase|BAC:Bank of America|WFC:Wells Fargo|C:Citigroup|GS:Goldman Sachs|MS:Morgan Stanley|BLK:BlackRock|SCHW:Charles Schwab|V:Visa|MA:Mastercard|AXP:American Express|BRK.B:Berkshire Hathaway'],
  ['Consumer','KO:Coca-Cola|PEP:PepsiCo|PG:Procter & Gamble|WMT:Walmart|COST:Costco|HD:Home Depot|LOW:Lowes|MCD:McDonalds|SBUX:Starbucks|NKE:Nike|TGT:Target|DIS:Walt Disney|BKNG:Booking Holdings|CL:Colgate-Palmolive|KMB:Kimberly-Clark'],
  ['Energy','XOM:Exxon Mobil|CVX:Chevron|COP:ConocoPhillips|SLB:SLB|EOG:EOG Resources|OXY:Occidental|MPC:Marathon Petroleum|VLO:Valero'],
  ['Defense','LMT:Lockheed Martin|RTX:RTX|NOC:Northrop Grumman|GD:General Dynamics|LHX:L3Harris|HII:Huntington Ingalls'],
  ['Industrials','CAT:Caterpillar|DE:Deere|GE:GE Aerospace|HON:Honeywell|UNP:Union Pacific|UPS:UPS|NEE:NextEra Energy|DUK:Duke Energy'],
  ['ETFs','SPY:SPDR S&P 500|QQQ:Invesco QQQ|DIA:SPDR Dow Jones|IWM:iShares Russell 2000|VTI:Vanguard Total Market|VOO:Vanguard S&P 500|SCHD:Schwab US Dividend Equity|VIG:Vanguard Dividend Appreciation|NOBL:ProShares Dividend Aristocrats|XLK:Technology Select Sector|XLV:Health Care Select Sector|XLF:Financial Select Sector|XLE:Energy Select Sector|ITA:iShares Aerospace & Defense|TLT:iShares 20+ Year Treasury|GLD:SPDR Gold Shares'],
];
export const researchUniverse: ResearchAsset[] = groups.flatMap(([sector, entries]) => entries.split('|').map(entry => {
  const [symbol = '', name = ''] = entry.split(':');
  return { symbol, name, sector, kind: sector === 'ETFs' ? 'ETF' as const : 'Stock' as const };
}));
export const investmentThemes = [
  { name: 'Artificial intelligence', thai: 'ปัญญาประดิษฐ์', symbols: ['NVDA','MSFT','GOOGL'], note: 'Compute, enterprise software and data infrastructure.', th: 'ชิปประมวลผล ซอฟต์แวร์องค์กร และโครงสร้างข้อมูล' },
  { name: 'Cloud infrastructure', thai: 'โครงสร้างคลาวด์', symbols: ['AMZN','MSFT','ORCL'], note: 'Cloud platforms and enterprise workloads.', th: 'แพลตฟอร์มคลาวด์และระบบงานองค์กร' },
  { name: 'Dividend Aristocrats', thai: 'หุ้นปันผลต่อเนื่อง', symbols: ['KO','PG','JNJ'], note: 'Research candidates with long dividend histories; verify current index membership.', th: 'บริษัทที่มีประวัติปันผลยาวนาน ตรวจสอบสมาชิกดัชนีปัจจุบันอีกครั้ง' },
  { name: 'Defense & aerospace', thai: 'กลาโหมและอากาศยาน', symbols: ['LMT','RTX','NOC'], note: 'Government contracts and aerospace supply chains.', th: 'สัญญาภาครัฐและห่วงโซ่อุตสาหกรรมอากาศยาน' },
];