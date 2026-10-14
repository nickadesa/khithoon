import { createFileRoute } from "@tanstack/react-router";
import { Auth } from "@/components/khithoon/auth";
import { headMeta } from "@/lib/khithoon/data";
export const Route = createFileRoute("/reset-password")({
  head: () => headMeta("Reset your password", "Securely reset your KhitHoon account password."),
  component: Page,
});
function Page() {
  return <Auth reset />;
}
