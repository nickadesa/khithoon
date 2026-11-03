import { createFileRoute } from "@tanstack/react-router";
import { Overview } from "@/components/khithoon/overview";
import { headMeta } from "@/lib/khithoon/data";
import { macroQuery } from "@/lib/khithoon/community-query";
export const Route = createFileRoute("/")({
  head: () =>
    headMeta(
      "Markets and daily economic outlook",
      "US market insights, stocks and broker comparisons for Thai investors.",
    ),
  component: Page,
  loader: ({ context }) => context.queryClient.ensureQueryData(macroQuery),
});
function Page() {
  return <Overview />;
}
