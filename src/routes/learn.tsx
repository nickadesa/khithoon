import { createFileRoute, Outlet } from "@tanstack/react-router";
import { headMeta } from "@/lib/khithoon/data";
export const Route = createFileRoute("/learn")({
  head: () =>
    headMeta("Investing education", "Build confidence with KhitHoon investing education."),
  component: () => <Outlet />,
});
