import { createFileRoute } from "@tanstack/react-router";
import { Portfolio } from "@/components/khithoon/features";
import { headMeta } from "@/lib/khithoon/data";
export const Route = createFileRoute("/portfolio")({
  head: () =>
    headMeta(
      "Your portfolio and watchlist",
      "Track paper investments and your personal stock watchlist.",
    ),
  component: Page,
});
function Page() {
  return <Portfolio />;
}
