import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useKhit } from "@/components/khithoon/provider";
import { StockBadge } from "@/components/khithoon/stock-badge";
import { headMeta } from "@/lib/khithoon/data";
export const Route = createFileRoute("/watchlist")({head:()=>headMeta("My stock watchlist", "Saved US and Thai stocks for your ongoing investment research."),component:Page});
function Page(){const {user,t,watchlist,toggleWatch}=useKhit();return <div className="page-content social-page"><h1 className="text-3xl mb-8">{t('Watchlist','รายการเฝ้าดู')}</h1>{!user?<Button asChild><Link to="/auth">{t('Sign in','เข้าสู่ระบบ')}</Link></Button>:<div className="ios-group">{watchlist.map(symbol=><div key={symbol} className="ios-row"><StockBadge symbol={symbol}/><Link to="/stocks/$symbol" params={{symbol}} className="flex-1">{symbol}</Link><Button variant="ghost" onClick={()=>void toggleWatch(symbol)}>{t('Remove','นำออก')}</Button></div>)}{!watchlist.length&&<p className="social-empty">{t('No saved stocks yet','ยังไม่มีหุ้นที่บันทึก')}</p>}</div>}</div>;}