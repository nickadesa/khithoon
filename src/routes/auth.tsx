import { createFileRoute } from "@tanstack/react-router";
import { Auth } from "@/components/khithoon/auth";
import { headMeta } from "@/lib/khithoon/data";
export const Route = createFileRoute("/auth")({
  head: () =>
    headMeta("Your investing account", "Sign in to KhitHoon and save your investing journey."),
  component: Page,
});
function Page() {
  return <Auth />;
}
