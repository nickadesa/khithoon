import { createFileRoute } from "@tanstack/react-router";
import { Pricing } from "@/components/khithoon/features";
import { headMeta } from "@/lib/khithoon/data";
export const Route = createFileRoute("/pricing")({
  head: () => headMeta("Free and Premium", "Explore KhitHoon Free and upcoming Premium features."),
  component: Page,
});
function Page() {
  return <Pricing />;
}
