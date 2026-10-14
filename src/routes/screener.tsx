import {createFileRoute} from '@tanstack/react-router';
import {Screener} from '@/components/khithoon/features';
import {headMeta} from '@/lib/khithoon/data';
export const Route=createFileRoute('/screener')({validateSearch: (search: Record<string, unknown>) => ({market: search.market==='TH'?'TH':'US', q: typeof search.q==='string'?search.q:'', sector: typeof search.sector==='string'?search.sector:'All sectors', pe: Number(search.pe)||100, yield: Number(search.yield)||0}), head:()=>headMeta('Discover US and Thai stocks','Screen US and Thai stocks with KhitHoon.'),component:Page});
function Page(){return <Screener filters={Route.useSearch()}/>;}
