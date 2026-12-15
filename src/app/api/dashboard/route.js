import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth.js";
import { getDashboardData } from "@/lib/db.js";
import { isComposioConfigured, syncComposioConnections } from "@/lib/composio.js";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await syncComposioConnections(user.id).catch(() => []);
  return NextResponse.json({
    ...getDashboardData(user.id),
    composioConfigured: isComposioConfigured(),
  });
}
