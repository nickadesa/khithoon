import { createFileRoute } from "@tanstack/react-router";
import { StockDetail } from "@/components/khithoon/features";
import { headMeta } from "@/lib/khithoon/data";
export const Route = createFileRoute("/stocks/$symbol")({
  head: ({ params }) =>
    headMeta(
      "Stock research · " + params.symbol,
      "Explore company details, ratios and economic context with KhitHoon.",
    ),
  component: Page,
});
function Page() {
  return <StockDetail symbol={Route.useParams().symbol} />;
}
