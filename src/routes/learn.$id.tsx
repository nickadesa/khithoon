import { createFileRoute } from "@tanstack/react-router";
import { Learn } from "@/components/khithoon/features";
import { headMeta } from "@/lib/khithoon/data";
export const Route = createFileRoute("/learn/$id")({
  head: ({ params }) =>
    headMeta(
      "Investing guide · " + params.id,
      "Clear practical guides to US stocks, DCA and risk management.",
    ),
  component: Page,
});
function Page() {
  return <Learn id={Route.useParams().id} />;
}
