import { createFileRoute } from "@tanstack/react-router";
import { Overview } from "@/components/khithoon/overview";
import { headMeta } from "@/lib/khithoon/data";
export const Route = createFileRoute("/")({
  head: () =>
    headMeta(
      "Your investing overview",
      "US market insights, stocks and broker comparisons for Thai investors.",
    ),
  component: Page,
});
function Page() {
  return <Overview />;
}
