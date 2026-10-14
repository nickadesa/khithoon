import { createFileRoute } from "@tanstack/react-router";
import { Learn } from "@/components/khithoon/features";
import { headMeta } from "@/lib/khithoon/data";
export const Route = createFileRoute("/learn/")({
  head: () =>
    headMeta("Learn to invest", "Practical US stock investing education for Thai investors."),
  component: () => <Learn />,
});
