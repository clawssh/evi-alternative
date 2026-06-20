import { DashboardShell } from "@/components/dashboard/dashboard-shell.jsx";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview.jsx";
import { getCurrentUser } from "@/lib/auth.js";
import { getDashboardData } from "@/lib/db.js";
import { redirect } from "next/navigation";

export async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth");
  }

  const dashboard = getDashboardData(user.id);

  return (
    <DashboardShell user={dashboard.user}>
      <DashboardOverview dashboard={dashboard} />
    </DashboardShell>
  );
}
