import { createFileRoute } from "@tanstack/react-router";
import { Brokers } from "@/components/khithoon/features";
import { headMeta } from "@/lib/khithoon/data";
export const Route = createFileRoute("/brokers")({
  head: () => headMeta("Compare US stock brokers", "Compare Dime! and Webull for Thai investors."),
  component: Page,
});
function Page() {
  return <Brokers />;
}
