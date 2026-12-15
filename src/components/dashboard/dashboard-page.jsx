import { DashboardWorkspace } from "@/components/dashboard/dashboard-workspace.jsx";
import { getCurrentUser } from "@/lib/auth.js";
import { getDashboardData } from "@/lib/db.js";
import { isComposioConfigured, syncComposioConnections } from "@/lib/composio.js";
import { redirect } from "next/navigation";

export async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth");
  }

  await syncComposioConnections(user.id).catch(() => []);
  const dashboard = {
    ...getDashboardData(user.id),
    composioConfigured: isComposioConfigured(),
  };

  return <DashboardWorkspace dashboard={dashboard} />;
}
