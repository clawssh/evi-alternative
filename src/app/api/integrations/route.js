import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth.js";
import { getIntegrationCatalog, getWorkspaceData, setIntegrationStatus } from "@/lib/db.js";
import { createComposioConnectLink, disconnectComposioAccount, isComposioConfigured, syncComposioConnections } from "@/lib/composio.js";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await syncComposioConnections(user.id).catch(() => []);
  return NextResponse.json({ integrations: getWorkspaceData(user.id).integrations, composioConfigured: isComposioConfigured() });
}

export async function POST(request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const providerKey = String(body.providerKey ?? "");
  const action = String(body.action ?? "connect");

  if (!providerKey) {
    return NextResponse.json({ error: "Integration is required." }, { status: 400 });
  }

  try {
    const provider = getIntegrationCatalog().find((item) => item.key === providerKey);

    if (provider?.isLocal) {
      return NextResponse.json(
        {
          error: `${provider.name} is a local tool. Open it from the dashboard instead of connecting through OAuth.`,
          localTool: true,
        },
        { status: 400 },
      );
    }

    if (action === "sync") {
      await syncComposioConnections(user.id);
      return NextResponse.json({ integrations: getWorkspaceData(user.id).integrations, composioConfigured: isComposioConfigured() });
    }

    if (action === "disconnect") {
      await disconnectComposioAccount(user.id, providerKey);
      const integration = setIntegrationStatus(user.id, providerKey, "disconnected");
      return NextResponse.json({ integration, composioConfigured: isComposioConfigured() });
    }

    if (isComposioConfigured()) {
      const callbackUrl = new URL("/dashboard", request.url).toString();
      const connection = await createComposioConnectLink({ userId: user.id, providerKey, callbackUrl });
      return NextResponse.json({ connection, redirectUrl: connection.redirectUrl, composioConfigured: true });
    }

    return NextResponse.json(
      {
        error: "App connections are not set up on this server yet.",
        composioConfigured: false,
        mode: "configuration-required",
      },
      { status: 400 },
    );
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
