import { createFileRoute } from "@tanstack/react-router";
import { Wallet } from "@/components/khithoon/features";
import { headMeta } from "@/lib/khithoon/data";
export const Route = createFileRoute("/wallet")({
  head: () => headMeta("Wallet and account", "View your paper investing activity and account."),
  component: Page,
});
function Page() {
  return <Wallet />;
}
